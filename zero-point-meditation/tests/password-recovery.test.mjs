import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
import { createRecoveryLatch, recoveryTokenFromHash, passwordRecoveryRedirect } from '../src/lib/passwordRecovery.js';
const html=await readFile(new URL('../index.html', import.meta.url),'utf8');
const inline=id=>html.match(new RegExp('<script id="'+id+'">([\\s\\S]+?)</script>'))[1];

test('recovery redirect uses fixed trusted production origin',()=>{
  assert.equal(passwordRecoveryRedirect,'https://www.zeropointmeditationcenter.org/password-recovery');
});
test('legacy site URL fallback routes recovery fragment before auth startup',()=>{
  const location={pathname:'/',search:'',hash:'#type=recovery&access_token=fixture&refresh_token=fixture'};
  let target;
  vm.runInNewContext(inline('recovery-route'),{location,URLSearchParams,history:{replaceState(_a,_b,value){target=value}}});
  assert.equal(target,'/password-recovery'+location.hash);
});
test('ordinary sign-in or email confirmation link is not moved to recovery',()=>{
  for(const hash of ['','#type=signup&access_token=fixture','#type=magiclink&access_token=fixture']){
    vm.runInNewContext(inline('recovery-route'),{location:{pathname:'/',search:'',hash},URLSearchParams,history:{replaceState(){assert.fail('unexpected redirect')}}});
  }
});
test('initial admin and recovery landings do not initialize Google analytics',()=>{
  for(const pathname of ['/password-recovery','/admin-login','/attendance-admin','/analytics-admin','/membership','/checkout','/payment-receipts-admin']){
    vm.runInNewContext(inline('public-analytics'),{location:{pathname,search:'',hash:'',hostname:'www.zeropointmeditationcenter.org'},window:{get dataLayer(){assert.fail('Private telemetry initialized')}}});
  }
});
test('unrelated existing session cannot unlock reset',()=>{
  const latch=createRecoveryLatch(recoveryTokenFromHash('#type=recovery&access_token=fixture&refresh_token=test'));
  assert.equal(latch.matches({access_token:'unrelated'}),false);
  assert.equal(latch.matches({access_token:'fixture'}),true);
  latch.clear();assert.equal(latch.matches({access_token:'fixture'}),false);
});
test('only genuine recovery events or matching recovery link tokens unlock recovery',()=>{
  const latch=createRecoveryLatch(null);const session={access_token:'fixture'};
  latch.observe('SIGNED_IN',session);assert.equal(latch.matches(session),false);
  latch.observe('PASSWORD_RECOVERY',session);assert.equal(latch.matches(session),true);
  latch.observe('SIGNED_OUT',null);assert.equal(latch.matches(session),false);
});
