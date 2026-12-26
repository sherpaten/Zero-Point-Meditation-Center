import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// Inject a test-only Supabase client into the handler; do not contact live services.
const original = await readFile(new URL('../api/booking.js', import.meta.url), 'utf8');
const code = original.replace("import { createClient } from '@supabase/supabase-js';", "const createClient = (...args) => globalThis.__mockProgrammeDb(...args);");
const { default: booking } = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));

test('programme registration is interest only, with explicit reminder consent', async () => {
  const inserts=[], emails=[];
  let duplicate=false;
  const previousFetch=globalThis.fetch;
  const keys=['RESEND_API_KEY','BOOKING_FROM_EMAIL','SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY'];
  const prior=Object.fromEntries(keys.map(k=>[k,process.env[k]]));
  const body={type:'event',intent:'standard',service:'2027 Monthly Live Teaching Interest',name:'Test participant',email:'fixture@example.invalid',phone:'123456789',place:'Test place',profession:'Test',paymentPreference:'not_applicable',reminderConsent:true};
  function response() { return {statusCode:0,body:null,setHeader(){},status(n){this.statusCode=n;return this},json(data){this.body=data;return this}}; }
  try {
    for(const k of keys) process.env[k]='fixture-only';
    globalThis.__mockProgrammeDb=()=>({from(table){assert.equal(table,'participant_registrations');return {insert(record){inserts.push(record);return Promise.resolve({error:duplicate?{code:"23505"}:null})}}}});
    globalThis.fetch=async (url, options)=>{assert.equal(url,'https://api.resend.com/emails');emails.push(JSON.parse(options.body));return {ok:true}};
    let res=response();
    await booking({method:'POST',body},res);
    assert.equal(res.statusCode,200);
    assert.equal(res.body.confirmed,false);
    const normalResponse=res.body;
    assert.equal(inserts[0].programme,'live_teaching');
    assert.equal(inserts[0].status,'interest');
    assert.equal(inserts[0].reminder_consent,true);
    assert.ok(inserts[0].reminder_consent_at);
    assert.equal(emails.length,2);
    assert.ok(emails.every(e=>!e.text.includes('/api/booking-approve?token=')));
    assert.match(emails[1].text,/No payment has been collected/);
    for (const invalid of [{date:'2027-01-01'},{paymentPreference:'zelle'},{intent:'booking'}]) {
      res=response();
      await booking({method:'POST',body:{...body,...invalid}},res);
      assert.equal(res.statusCode,400);
    }
    assert.equal(inserts.length,1);
    res=response();
    await booking({method:'POST',body:{...body,service:'Free Monthly Community Meditation',reminderConsent:false}},res);
    assert.equal(res.statusCode,200);
    assert.equal(inserts[1].programme,'public_meditation');
    assert.equal(inserts[1].reminder_consent,false);
    assert.equal(inserts[1].reminder_consent_at,null);
    assert.ok(emails.every(e=>!e.text.includes('/api/booking-approve?token=')));
    const emailCount=emails.length;
    duplicate=true;
    res=response();
    await booking({method:'POST',body:{...body,reminderConsent:false}},res);
    assert.equal(res.statusCode,200);
    assert.deepEqual(res.body,normalResponse);
    assert.equal(emails.length,emailCount);
  } finally {
    globalThis.fetch=previousFetch;
    delete globalThis.__mockProgrammeDb;
    for(const k of keys) { if(prior[k]===undefined)delete process.env[k];else process.env[k]=prior[k]; }
  }
});

