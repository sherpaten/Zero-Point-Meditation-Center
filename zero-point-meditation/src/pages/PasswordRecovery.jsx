import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase, recoveryLatch } from '../lib/supabase';

export default function PasswordRecovery() {
  const [state, setState] = useState('checking');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) { setState('invalid'); return; }
    let active = true;
    const check = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        const session = data?.session;
        if (error || !recoveryLatch.matches(session)) {
          if (active) setState('invalid');
          return;
        }
        const { data: verified, error: verifyError } = await supabase.auth.getUser(session.access_token);
        if (active) setState(!verifyError && verified?.user?.id === session.user.id ? 'ready' : 'invalid');
      } catch { if (active) setState('invalid'); }
    };
    // Never invoke Auth APIs from inside the synchronous auth change callback.
    const { data: { subscription } } = supabase.auth.onAuthStateChange(event => {
      if (event === 'PASSWORD_RECOVERY') setTimeout(() => { if (active) check(); }, 0);
      if (event === 'SIGNED_OUT' && active) setState(previous => previous === 'done' ? previous : 'invalid');
    });
    check();
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  async function submit(event) {
    event.preventDefault();
    setNotice('');
    if (state !== 'ready' || busy) return;
    if (password.length < 12 || password !== confirm) {
      setNotice('Use at least 12 characters and enter the same password twice.');
      return;
    }
    setBusy(true);
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error || !recoveryLatch.matches(data?.session)) {
        setState('invalid'); return;
      }
      const { data: verified, error: verificationError } = await supabase.auth.getUser(data.session.access_token);
      if (verificationError || verified?.user?.id !== data.session.user.id) { setState('invalid'); return; }
      const result = await supabase.auth.updateUser({ password });
      if (result.error) { setNotice('Password could not be updated. Choose a different password or request a new reset link.'); return; }
      recoveryLatch.clear();
      setPassword(''); setConfirm('');
      setState('done');
      // Default global sign-out revokes refresh tokens; does not erase the account.
      const signOut = await supabase.auth.signOut();
      if (signOut.error) setNotice('Password changed. Sign out manually on any devices still signed in.');
    } catch { setNotice('Unable to complete the recovery request. Please try again.'); }
    finally { setBusy(false); }
  }

  const controls = 'w-full rounded-lg border border-stone-300 px-4 py-3 focus:border-amber-700 focus:ring-2 focus:ring-amber-100';
  return <section className="mx-auto my-12 w-full max-w-md rounded-2xl border border-stone-200 bg-white p-7 shadow-sm sm:p-9">
    <h1 className="font-serif text-3xl font-bold text-buddhist-burgundy">Reset your password</h1>
    {state === 'checking' ? <p role="status" className="mt-4">Verifying your recovery link…</p> :
    state === 'invalid' ? <p role="alert" className="mt-4 text-stone-700">This recovery link is invalid, expired, or already used. Request a new link from the sign-in page.</p> :
    state === 'done' ? <p role="status" className="mt-4 text-green-800">Your password has been updated. Sign in again using the new password.</p> :
    <form onSubmit={submit} className="mt-5 space-y-4">
      <label className="block text-sm font-medium">New password<input type="password" autoComplete="new-password" minLength={12} required className={controls} value={password} onChange={e=>setPassword(e.target.value)}/></label>
      <label className="block text-sm font-medium">Confirm new password<input type="password" autoComplete="new-password" minLength={12} required className={controls} value={confirm} onChange={e=>setConfirm(e.target.value)}/></label>
      <button disabled={busy} className="w-full rounded-lg bg-buddhist-burgundy px-5 py-3 font-semibold text-white disabled:opacity-50">{busy ? 'Updating…' : 'Update password'}</button>
    </form>}
    {notice && <p role="status" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm">{notice}</p>}
    <div className="mt-6 flex flex-wrap gap-4 text-sm underline text-buddhist-burgundy"><Link to="/admin-login">Administrator sign-in</Link><Link to="/membership">Member sign-in</Link></div>
  </section>;
}
