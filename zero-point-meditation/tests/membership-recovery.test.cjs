const assert = require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {test}=require('node:test');
const {randomUUID}=require('node:crypto');
const api=readFileSync(__dirname+'/../api/membership-proof-upload-url.js','utf8').replace(/^import .*;$/gm,'').replace('export default async function handler','async function handler');
function mockApi(){
 const records=new Map(), adminUsers=new Set(['admin-user']);
 const db={from:table=>{
   let filters={},update;
   const matches=(row)=>Object.entries(filters).every(([k,v])=>row[k]===v);
   const query={
     upsert:async row=>{if(!records.has(row.id))records.set(row.id,{...row,completed_at:null,proof_path:null});return{error:null}},
     update:row=>{update=row;return query},
     eq:(key,value)=>{filters[key]=value;return query},
     is:(key,value)=>{filters[key]=value;return query},
     select:()=>query,
     maybeSingle:async()=>{if(table==='admin_users')return{data:adminUsers.has(filters.user_id)?{user_id:filters.user_id}:null,error:null};let row=[...records.values()].find(matches);if(row&&update)Object.assign(row,update);return{data:row||null,error:null}}
   };return query;
 },auth:{getUser:async token=>({data:{user:{id:token}}})},storage:{from:()=>({createSignedUploadUrl:async()=>({data:{token:'mock'},error:null}),createSignedUrl:async()=>({data:{signedUrl:'https://example.invalid/private'},error:null})})}};
 const handler=new Function('createClient','randomUUID','process',api+';return handler')(()=>db,randomUUID,{env:{SUPABASE_URL:'mock',SUPABASE_SERVICE_ROLE_KEY:'mock'}});
 const post=async (body,headers={})=>{const response={code:0,body:null,setHeader(){},status(code){this.code=code;return this},json(body){this.body=body;return this}};await handler({method:'POST',headers:{origin:'https://www.zeropointmeditationcenter.org',...headers},body},response);return response};
 return{records,post};
}
const input=()=>({action:'start',attemptId:randomUUID(),name:'Test Applicant',email:'test@example.invalid',phone:'12345',country:'Nepal',plan:'yearly',method:'Zelle'});
test('start is durable, idempotent, and rejects changed details',async()=>{const api=mockApi(),i=input();let r=await api.post(i);assert.equal(r.code,200);assert.equal(api.records.size,1);r=await api.post(i);assert.equal(r.code,200);assert.equal(api.records.size,1);r=await api.post({...i,email:'other@example.invalid'});assert.equal(r.code,409)});
test('invalid start cannot create record',async()=>{const api=mockApi();assert.equal((await api.post({...input(),email:'invalid'})).code,400);assert.equal(api.records.size,0)});
test('receipt slot persists even before upload and wrong email is rejected',async()=>{const api=mockApi(),i=input();await api.post(i);const body={action:'upload',attemptId:i.attemptId,email:i.email,contentType:'image/jpeg',size:100};assert.equal((await api.post({...body,email:'wrong@example.invalid'})).code,409);let r=await api.post(body);assert.equal(r.code,200);assert.equal(api.records.get(i.attemptId).proof_path,r.body.path);assert.equal(api.records.get(i.attemptId).completed_at,null)});
test('private receipt only accessible to authenticated admins',async()=>{const api=mockApi(),i=input();await api.post(i);await api.post({action:'upload',attemptId:i.attemptId,email:i.email,contentType:'image/jpeg',size:100});let b={action:'admin-receipt',attemptId:i.attemptId};assert.equal((await api.post(b)).code,401);assert.equal((await api.post(b,{authorization:'Bearer ordinary-user'})).code,403);assert.equal((await api.post(b,{authorization:'Bearer admin-user'})).code,200)});
test('legacy upload and invalid business origins handled',async()=>{const api=mockApi();assert.equal((await api.post({contentType:'image/jpeg',size:100})).code,200);assert.equal((await api.post(input(),{origin:'https://wrong.example'})).code,403)});
const member=readFileSync(__dirname+'/../src/pages/Membership.jsx','utf8');
const handlers=member.slice(member.indexOf('  const saveApplication ='),member.indexOf('  // ========================================\n  // MEMBER LOGIN'));
function mockClient({file=new File(['fake'],'receipt.jpeg',{type:'image/jpeg'}),uploadFailure=false,startFailure=false,signupFailure=false,notificationFailure=false}={}){
 const calls=[],state={},attemptRef={current:null},uploadedAttemptRef={current:null},signupInFlight={current:false},receiptInputRef={current:{value:'receipt'}};
 const form={full_name:'Test Applicant',email:'test@example.invalid',phone:'12345',country:'Nepal',password:'Password123',confirmPassword:'Password123'};
 const supabase={storage:{from:()=>({uploadToSignedUrl:async()=>{calls.push('storage');return{error:uploadFailure?new Error('storage failed'):null}}})},auth:{signUp:async payload=>{calls.push(['signup',payload.options.data]);return{data:{user:{id:'test',identities:[{}]}},error:signupFailure?new Error('auth failed'):null}}}};
 const fetch=async (path,args)=>{const body=JSON.parse(args.body);calls.push(body.action||'notification');if(body.action==='start')return{ok:!startFailure,json:async()=>startFailure?{error:'could not save'}:{attemptId:body.attemptId}};if(body.action==='upload')return{ok:true,json:async()=>({path:'applications/mock.jpg',token:'mock'})};return{ok:!notificationFailure,json:async()=>notificationFailure?{error:'mail failed'}:{}}};
 const bindings={form,membershipPlan:'yearly',paymentMethod:'Zelle',paymentProof:file,paymentProofPath:'',isSupabaseConfigured:true,attemptRef,uploadedAttemptRef,signupInFlight,receiptInputRef,supabase,fetch,crypto:{randomUUID},window:{location:{origin:'https://example.invalid'}},setApplicationReference:v=>state.reference=v,setPaymentStartError:v=>state.startError=v,setLoading:v=>state.loading=v,setZelleQrOpen:v=>state.qr=v,setProofUploading:v=>state.uploading=v,setPaymentProofPath:v=>state.proof=v,setError:v=>state.error=v,setMessage:v=>state.message=v,setPaymentProof:()=>{},setForm:()=>{}};
 const fn=new Function(...Object.keys(bindings),handlers+';return {handleSignup,openPayment}');const h=fn(...Object.values(bindings));return{calls,state,open:h.openPayment,submit:()=>h.handleSignup({preventDefault(){}})};
}
test('QR is not displayed until durable application exists',async()=>{let c=mockClient();await c.open();assert.equal(c.calls[0],'start');assert.equal(c.state.qr,true);c=mockClient({startFailure:true});await c.open();assert.equal(c.state.qr,undefined);assert.match(c.state.startError,/could not save/)});
test('successful submission has attempt reference and receipt path',async()=>{const c=mockClient();await c.submit();assert.deepEqual(c.calls.slice(0,3),['start','upload','storage']);assert.equal(c.calls[3][1].membership_attempt_id,c.state.reference);assert.equal(c.calls[3][1].payment_proof_path,'applications/mock.jpg');assert.match(c.state.message,/pending payment verification/)});
test('upload failure and missing receipt leave recovery reference, never sign up',async()=>{for (const opts of [{uploadFailure:true},{file:null}]){const c=mockClient(opts);await c.submit();assert.equal(c.calls[0],'start');assert.ok(c.state.reference);assert.ok(c.state.error);assert.equal(c.calls.some(Array.isArray),false)}});
test('signup failure retains receipt; mail failure does not claim payment approval',async()=>{let c=mockClient({signupFailure:true});await c.submit();assert.equal(c.state.proof,'applications/mock.jpg');assert.match(c.state.error,/auth failed/);c=mockClient({notificationFailure:true});await c.submit();assert.match(c.state.message,/application was saved/);assert.match(c.state.message,/do not register or pay again/)});
