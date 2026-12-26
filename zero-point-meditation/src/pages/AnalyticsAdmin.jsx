import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { programmeLabels, reportCsv } from '../lib/programmeAnalytics';

const panel = 'rounded-2xl border border-stone-200 bg-white p-5 sm:p-7 shadow-sm';
const button = 'rounded-lg bg-buddhist-burgundy px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50';
const field = 'w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-amber-300';
const columns = 'px-3 py-3 text-right whitespace-nowrap';
const total = (rows, key) => rows.reduce((sum, row) => sum + row[key], 0);
const fmt = n => n.toLocaleString('en-US');

function Stat({ label, value }) {
  return <div className="rounded-xl border border-stone-200 bg-stone-50 p-4"><p className="text-sm text-stone-600">{label}</p><p className="mt-2 text-3xl font-semibold text-buddhist-burgundy tabular-nums">{value == null ? '—' : fmt(value)}</p></div>;
}

function Missing({ children }) {
  return <p className="rounded-lg bg-amber-50 p-4 text-sm text-stone-700" role="status">{children}</p>;
}

export default function AnalyticsAdmin() {
  const [auth, setAuth] = useState({ checking: true, token: null });
  const [dates, setDates] = useState({ from: '', to: '' });
  const [request, setRequest] = useState({ from: '', to: '', revision: 0 });
  const [state, setState] = useState({ loading: false, result: null, error: '', token: null });
  const [dateError, setDateError] = useState('');

  useEffect(() => {
    if (!supabase) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuth({ checking: false, token: session?.access_token || null });
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!auth.token) return;
    const controller = new AbortController();
    const token = auth.token;
    setState({ loading: true, result: null, error: '', token });
    const params = new URLSearchParams({ report: 'programme' });
    if (request.from) params.set('from', request.from);
    if (request.to) params.set('to', request.to);
    (async () => {
      try {
        const response = await fetch('/api/admin-participants?' + params, {
          headers: { Authorization: 'Bearer ' + token },
          cache: 'no-store', signal: controller.signal,
        });
        const result = await response.json().catch(() => null);
        if (!response.ok || !result?.range) throw new Error(result?.error || 'Could not load analytics. Please try again.');
        if (!controller.signal.aborted) setState({ loading: false, result, error: '', token });
      } catch (error) {
        if (!controller.signal.aborted) setState({ loading: false, result: null, error: error.message || 'Could not load analytics.', token });
      }
    })();
    return () => controller.abort();
  }, [auth.token, request]);

  const result = auth.token && state.token === auth.token ? state.result : null;
  const error = auth.token && state.token === auth.token ? state.error : '';
  const busy = auth.checking || (auth.token && (state.loading || state.token !== auth.token));
  const apply = event => {
    event.preventDefault();
    if (dates.from && dates.to && dates.from > dates.to) {
      setDateError('Start date must be on or before the end date.');
      return;
    }
    setDateError('');
    setState({ loading: true, result: null, error: '', token: auth.token });
    setRequest(old => ({ ...dates, revision: old.revision + 1 }));
  };
  const exportCsv = () => {
    if (!result) return;
    const url = URL.createObjectURL(new Blob(['\uFEFF', reportCsv(result)], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zpmc-analytics-' + result.generatedAt.slice(0, 10) + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return <section className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div><p className="text-sm font-medium text-buddhist-burgundy">ZPMC · Administrator</p><h1 className="mt-1 font-serif text-4xl font-semibold text-buddhist-burgundy">Marketing &amp; Analytics</h1><p className="mt-2 text-sm text-stone-600">Programme performance, membership and attendance, without personal participant information.</p></div>
      <Link to="/attendance-admin" className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium hover:bg-stone-100">Sessions &amp; Attendance</Link>
      <Link to="/membership-admin" className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium hover:bg-stone-100">Membership admin</Link>
    </header>
    {!supabase ? <Missing>Administrator sign-in is not configured in this environment.</Missing> :
      auth.checking ? <p role="status">Checking administrator session…</p> :
      !auth.token ? <div className={panel}><p>Administrator sign-in is required to view analytics.</p><Link className="mt-3 inline-block underline text-buddhist-burgundy" to="/admin-login">Sign in</Link></div> :
      <>
        <form onSubmit={apply} className={panel}>
          <div className="flex flex-wrap items-end gap-4">
            <label className="min-w-36 flex-1 text-sm font-medium">From (UTC)<input className={'mt-1 ' + field} type="date" value={dates.from} onChange={e => setDates(d => ({ ...d, from: e.target.value }))} /></label>
            <label className="min-w-36 flex-1 text-sm font-medium">To (UTC, inclusive)<input className={'mt-1 ' + field} type="date" value={dates.to} onChange={e => setDates(d => ({ ...d, to: e.target.value }))} /></label>
            <button type="submit" className={button} disabled={busy}>Apply dates</button>
            <button type="button" className="rounded-lg border border-stone-300 px-4 py-2.5 text-sm" onClick={() => { setDates({ from: '', to: '' }); setDateError(''); setState({ loading: true, result: null, error: '', token: auth.token }); setRequest(old => ({ from: '', to: '', revision: old.revision + 1 })); }}>All time</button>
            <button type="button" className={button} disabled={!result || busy} onClick={exportCsv}>Export CSV</button>
          </div>
          {dateError && <p role="alert" className="mt-3 text-sm text-red-800">{dateError}</p>}
          <p className="mt-3 text-xs text-stone-600">Dates filter registration and membership creation, and attendance by session date. Statuses are current, not historical snapshots.</p>
        </form>
        {busy && <p role="status">Loading report…</p>}
        {error && <div className={panel} role="alert"><p className="text-red-800">{error}</p><Link to="/admin-login" className="mt-3 inline-block underline">Administrator login</Link></div>}
        {result && <>
          <p className="text-sm text-stone-600">Report: {result.range.from || 'Beginning'} to {result.range.to || 'Present'} · Updated {new Date(result.generatedAt).toLocaleString()}</p>
          <section className={panel}>
            <h2 className="mb-4 font-serif text-2xl text-buddhist-burgundy">Programme registrations</h2>
            {result.metrics ? <>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Stat label="Registration records" value={total(result.metrics, 'registrations')} />
                <Stat label="Confirmed" value={total(result.metrics, 'confirmed')} />
                <Stat label="Interest" value={total(result.metrics, 'interest')} />
                <Stat label="Reminder consent recorded" value={total(result.metrics, 'consented')} />
              </div>
              <div className="mt-5 overflow-x-auto"><table className="w-full text-sm"><thead className="bg-stone-100"><tr><th className="px-3 py-3 text-left">Programme</th>{['Registrations','Interest','Confirmed','Cancelled','Consent'].map(c => <th key={c} className={columns}>{c}</th>)}</tr></thead><tbody>{result.metrics.map(r => <tr key={r.programme} className="border-b border-stone-100"><th scope="row" className="px-3 py-3 text-left font-medium">{programmeLabels[r.programme]}</th>{['registrations','interest','confirmed','cancelled','consented'].map(k => <td key={k} className={columns}>{fmt(r[k])}</td>)}</tr>)}</tbody></table></div>
              <p className="mt-3 text-xs text-stone-600">Counts are registration records, not unique people. Reminder consent is not a send-eligibility count.</p>
            </> : <Missing>Programme registration data is unavailable.</Missing>}
          </section>
          <section className={panel}>
            <h2 className="mb-4 font-serif text-2xl text-buddhist-burgundy">Membership overview</h2>
            {result.membership ? <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">{[['total','Total profiles'],['active','Active'],['pending','Pending'],['suspended','Suspended'],['expired','Expired']].map(([key,label]) => <Stat key={key} label={label} value={result.membership[key]} />)}</div> : <Missing>Membership data is unavailable. No zero values have been substituted.</Missing>}
            <p className="mt-3 text-xs text-stone-600">Administrator profiles excluded. Counts refer to profiles created within the selected dates.</p>
          </section>
          <section className={panel}>
            <h2 className="mb-4 font-serif text-2xl text-buddhist-burgundy">Programme attendance</h2>
            {result.attendance ? <>
              <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-stone-100"><tr><th className="px-3 py-3 text-left">Programme</th>{['Sessions','Attended','Absent','Excused','Recorded rate'].map(c => <th key={c} className={columns}>{c}</th>)}</tr></thead><tbody>{result.attendance.map(r => <tr key={r.programme} className="border-b border-stone-100"><th scope="row" className="px-3 py-3 text-left font-medium">{programmeLabels[r.programme]}</th>{['scheduledSessions','attended','absent','excused'].map(k => <td key={k} className={columns}>{fmt(r[k])}</td>)}<td className={columns}>{r.attendanceRate === null ? 'Not recorded' : (r.attendanceRate * 100).toFixed(1) + '%'}</td></tr>)}</tbody></table></div>
              <p className="mt-3 text-xs text-stone-600">Non-cancelled sessions only. Attendance rate = attended ÷ (attended + absent); excused and unrecorded attendance excluded. Sessions may include future scheduled dates.</p>
            </> : <Missing>Attendance data is unavailable.</Missing>}
          </section>
          <section className={panel}>
            <h2 className="font-serif text-2xl text-buddhist-burgundy">Website &amp; social performance</h2>
            <p className="mt-2 text-sm text-stone-600">External marketing metrics are not connected to this dashboard. Open the existing reporting platforms to review channel performance.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[
              ['Website','Google Analytics','https://analytics.google.com/analytics/web/'],
              ['Facebook & Instagram','Meta Business Suite','https://business.facebook.com/'],
              ['LinkedIn','LinkedIn','https://www.linkedin.com/'],
              ['TikTok','TikTok Studio','https://www.tiktok.com/tiktokstudio'],
            ].map(([label,provider,url]) => <div key={label} className="rounded-xl border border-stone-200 p-4"><p className="font-medium">{label}</p><p className="mt-1 text-xs text-stone-600">Not connected</p><a className="mt-4 inline-block text-sm font-semibold text-buddhist-burgundy underline" href={url} target="_blank" rel="noopener noreferrer">{provider}</a></div>)}</div>
          </section>
        </>}
      </>}
  </section>;
}

