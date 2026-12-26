import test from 'node:test';
import assert from 'node:assert/strict';
import { attendanceAdmin } from '../server/attendance-admin.js';

const sessionId='00000000-0000-0000-0000-000000000001';
const participantId='00000000-0000-0000-0000-000000000002';
const adminId='00000000-0000-0000-0000-000000000003';
const now=new Date('2027-02-02T12:00:00.000Z');
const future='2027-02-03T12:00:00.000Z',past='2027-02-01T12:00:00.000Z',scheduled='2027-02-03T10:00:00.000Z';

function dbMock({startsAt=future,cancelledAt=null,consent=true,status='confirmed',programme='live_teaching',duplicate=false}={}) {
  const writes=[];
  const session={id:sessionId,programme:'live_teaching',title:'Example',starts_at:startsAt,cancelled_at:cancelledAt};
  const participant={id:participantId,programme,status,reminder_consent:consent};
  const db={from(table){
    let write, method, filters=[];
    const q={select(){return q},eq(k,v){filters.push([k,v]);return q},is(){return q},in(){return q},order(){return q},range(){return q},
      insert(value){method='insert';write=value;writes.push({table,method,value});return q},
      update(value){method='update';write=value;writes.push({table,method,value});return q},
      upsert(value,opts){method='upsert';write=value;writes.push({table,method,value,opts});return q},
      maybeSingle:async()=>({data:write?{id:sessionId}:table==='programme_sessions'?session:participant,error:null}),
      then(resolve){const error=duplicate&&method==='insert'&&table==='programme_reminders'?{code:'23505'}:null;const data=table==='programme_sessions'?[session]:table==='participant_registrations'?[{...participant,full_name:'Example participant'}]:[];return Promise.resolve({data,error,count:data.length}).then(resolve)}
    };return q;
  }};
  return {db,writes};
}
function response(){return {statusCode:0,body:null,status(n){this.statusCode=n;return this},json(data){this.body=data;return this}}}
async function invoke(body, options={}, method='POST', query={}) {
  const {db,writes}=dbMock(options);const res=response();
  await attendanceAdmin({method,body,query},res,db,adminId,now);return {res,writes};
}

test('list and roster reads do not write',async()=>{
  let r=await invoke(null,{},'GET',{});assert.equal(r.res.statusCode,200);assert.equal(r.res.body.sessions.length,1);assert.equal(r.writes.length,0);
  r=await invoke(null,{},'GET',{sessionId});assert.equal(r.res.statusCode,200);assert.equal(r.res.body.roster.length,1);assert.equal(r.writes.length,0);
});
test('create session validates UUID and exact UTC timestamp',async()=>{
  let r=await invoke({action:'create_session',sessionId,programme:'live_teaching',title:'Example',startsAt:future});assert.equal(r.res.statusCode,201);assert.equal(r.writes[0].table,'programme_sessions');
  r=await invoke({action:'create_session',sessionId,programme:'live_teaching',title:'Example',startsAt:'2027-02-30T12:00:00.000Z'});assert.equal(r.res.statusCode,400);assert.equal(r.writes.length,0);
});
test('attendance records only after session starts, and actor identity is server-controlled',async()=>{
  const body={action:'record_attendance',sessionId,participantId,status:'attended',recorded_by:'untrusted'};
  let r=await invoke(body,{startsAt:past});assert.equal(r.res.statusCode,200);assert.equal(r.writes[0].value.recorded_by,adminId);assert.equal(r.writes[0].opts.onConflict,'session_id,participant_id');
  r=await invoke(body);assert.equal(r.res.statusCode,409);assert.equal(r.writes.length,0);
});
test('cancelled, unconfirmed and mismatched participant cannot record attendance',async()=>{
  for(const options of [{cancelledAt:past},{status:'interest'},{programme:'public_meditation'}]){
    const r=await invoke({action:'record_attendance',sessionId,participantId,status:'attended'},{...options,startsAt:past});assert.ok([404,409].includes(r.res.statusCode));assert.equal(r.writes.length,0);
  }
});
test('reminder requires current consent, confirmed matching participant and future time before session',async()=>{
  const body={action:'queue_reminder',sessionId,participantId,scheduledAt:scheduled};
  let r=await invoke(body);assert.equal(r.res.statusCode,201);assert.equal(r.res.body.deliveryEnabled,false);assert.equal(r.writes[0].value.status,'pending');
  for(const options of [{consent:false},{status:'interest'},{cancelledAt:past},{programme:'public_meditation'}]){
    r=await invoke(body,options);assert.ok([404,409].includes(r.res.statusCode));assert.equal(r.writes.length,0);
  }
  for(const scheduledAt of [past,future,'invalid']){r=await invoke({...body,scheduledAt});assert.equal(r.res.statusCode,400);assert.equal(r.writes.length,0)}
});
test('duplicate reminder conflicts without upsert or resetting status',async()=>{
  const r=await invoke({action:'queue_reminder',sessionId,participantId,scheduledAt:scheduled},{duplicate:true});
  assert.equal(r.res.statusCode,409);assert.equal(r.writes[0].method,'insert');
});
test('consent withdrawal revokes consent and cancels pending jobs',async()=>{
  const r=await invoke({action:'withdraw_consent',participantId});assert.equal(r.res.statusCode,200);assert.deepEqual(r.writes.map(w=>[w.table,w.value]),[['participant_registrations',{reminder_consent:false}],['programme_reminders',{status:'cancelled'}]]);
});
test('cancelling session cancels pending reminders, repeat is safe',async()=>{
  const r=await invoke({action:'cancel_session',sessionId});assert.equal(r.res.statusCode,200);assert.equal(r.writes.length,2);
  const repeat=await invoke({action:'cancel_session',sessionId},{cancelledAt:past});assert.equal(repeat.writes.length,1);assert.equal(repeat.writes[0].table,'programme_reminders');
});
