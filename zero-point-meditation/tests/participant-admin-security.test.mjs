import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const code = (await readFile(new URL('../server/participant-admin.js', import.meta.url), 'utf8'))
  .replace("import { createClient } from '@supabase/supabase-js';", 'const createClient = (...args) => globalThis.__testAdminDb(...args);')
  .replace("'./programme-report.js'", JSON.stringify(new URL('../server/programme-report.js', import.meta.url).href))
  .replace("'./attendance-admin.js'", JSON.stringify(new URL('../server/attendance-admin.js', import.meta.url).href));
const { default: handler } = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
const id='00000000-0000-0000-0000-000000000001';
const token='aaa.bbb.ccc';

test('participant admin endpoint rejects unsafe requests before reading participant data', async t => {
  const envNames=['SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY'];
  const previous=Object.fromEntries(envNames.map(k=>[k,process.env[k]]));
  for (const key of envNames) process.env[key]='fixture-only';
  let authorized=true, validToken=true, calls=[];
  globalThis.__testAdminDb=()=>({
    auth:{getUser:async supplied=>({data:validToken && supplied===token?{user:{id}}:{user:null},error:validToken?null:{message:'Fixture invalid token'}})},
    from(table) {
      calls.push(table);
      if(table==='admin_users') return {select(){return this},eq(){return this},maybeSingle:async()=>({data:authorized?{user_id:id}:null,error:null})};
      assert.equal(table,'participant_registrations');
      return {select(){return this},eq(){return this},order(){return this},range(){return Promise.resolve({data:[],count:0,error:null})},update(){return this},maybeSingle:async()=>({data:{id},error:null})};
    }
  });
  function response() {return {headers:{},statusCode:0,body:null,setHeader(k,v){this.headers[k]=v},status(n){this.statusCode=n;return this},json(data){this.body=data;return this}};}
  async function run(req, expected, allowedRead=false) {
    calls=[];
    const res=response();
    await handler(req,res);
    assert.equal(res.statusCode,expected);
    assert.equal(res.headers['Cache-Control'],'no-store');
    if(!allowedRead) assert.ok(!calls.includes('participant_registrations'),'Participant data accessed unexpectedly');
    return res;
  }
  const headers={authorization:'Bearer '+token};
  try {
    await t.test('unsupported method returns 405', async()=>{const r=await run({method:'DELETE',headers},405);assert.equal(r.headers.Allow,'GET, POST')});
    await t.test('no token returns 401',async()=>run({method:'GET',headers:{}},401));
    await t.test('malformed authorization returns 401',async()=>run({method:'GET',headers:{authorization:['Bearer '+token]}},401));
    await t.test('invalid JWT returns 401',async()=>{validToken=false;await run({method:'GET',headers},401);validToken=true;});
    await t.test('signed-in non-admin denied for report and mutation',async()=>{authorized=false;await run({method:'GET',headers,query:{report:'programme'}},403);await run({method:'POST',headers,body:{id,status:'confirmed'}},403);await run({method:'GET',headers,query:{section:'attendance'}},403);authorized=true;});
    await t.test('unknown report does not fall through to participant names',async()=>run({method:'GET',headers,query:{report:'unknown'}},400));
    await t.test('invalid date returns 400',async()=>run({method:'GET',headers,query:{report:'programme',from:'2027-02-30'}},400));
    await t.test('malformed or oversized page returns 400',async()=>{for(const page of [['1'],'-1','1.2','10001']) await run({method:'GET',headers,query:{page}},400)});
    await t.test('invalid mutation cannot modify data',async()=>{for(const body of ['not-json',[],{id:'invalid',status:'confirmed'},{id,status:'administrator'}]) await run({method:'POST',headers,body},400)});
    await t.test('valid administrator can list records and change allowed status',async()=>{await run({method:'GET',headers,query:{page:'0'}},200,true);await run({method:'POST',headers,body:JSON.stringify({id,status:'confirmed'})},200,true)});
  } finally {
    delete globalThis.__testAdminDb;
    for(const key of envNames) {if(previous[key]===undefined) delete process.env[key];else process.env[key]=previous[key];}
  }
});

