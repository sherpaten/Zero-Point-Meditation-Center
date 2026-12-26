import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
const statuses = ['interest', 'confirmed', 'cancelled'];
const programmes = { all: 'All programmes', member_meditation: 'Member meditation', public_meditation: 'Public meditation', live_teaching: 'Live teaching' };

async function request(token, page, method = 'GET', body, signal) {
  const response = await fetch('/api/admin-participants?page=' + page, {
    method, cache: 'no-store', signal,
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {})
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw Error(result.error || 'Participant management unavailable');
  return result;
}

export default function ParticipantAdmin() {
  const [auth, setAuth] = useState({ checking: true, token: null });
  const [data, setData] = useState({ token: null, page: 0, records: [], count: 0, error: '', loading: false });
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [revision, setRevision] = useState(0);
  const [mutation, setMutation] = useState(null);

  useEffect(() => {
    if (!supabase) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuth({ checking: false, token: session?.access_token || null });
      if (!session) {
        setData({ token: null, page: 0, records: [], count: 0, error: '', loading: false });
        setQuery(''); setFilter('all'); setPage(0); setMutation(null);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!auth.token) return;
    const controller = new AbortController();
    const token = auth.token;
    setData({ token, page, records: [], count: 0, error: '', loading: true });
    request(token, page, 'GET', undefined, controller.signal).then(result => {
      if (!controller.signal.aborted) setData({ token, page, records: result.records, count: result.count, error: '', loading: false });
    }).catch(error => {
      if (!controller.signal.aborted) setData({ token, page, records: [], count: 0, error: error.message, loading: false });
    });
    return () => controller.abort();
  }, [auth.token, page, revision]);

  const current = auth.token && data.token === auth.token && data.page === page ? data : null;
  const visible = (current?.records || []).filter(r => (filter === 'all' || r.programme === filter) &&
    (r.full_name + ' ' + r.email).toLowerCase().includes(query.toLowerCase()));
  const activeMutation = mutation?.token === auth.token ? mutation : null;

  async function update(id, status) {
    const token = auth.token;
    if (!token || !current || activeMutation?.pending) return;
    setMutation({ token, pending: true, error: '' });
    try {
      await request(token, page, 'POST', { id, status });
      setRevision(n => n + 1);
      setMutation(old => old?.token === token ? null : old);
    } catch (error) {
      setMutation(old => old?.token === token ? { token, pending: false, error: error.message } : old);
    }
  }

  return <section className="mx-auto max-w-6xl space-y-5 p-6">
    <h1 className="font-serif text-3xl text-buddhist-burgundy">Participant Management</h1>
    <div className="flex flex-wrap gap-4"><Link to="/admin-login" className="underline">Administrator login</Link><Link to="/analytics-admin" className="underline">Marketing &amp; Analytics</Link><Link to="/attendance-admin" className="underline">Sessions &amp; Attendance</Link></div>
    {!supabase ? <p role="alert">Administrator sign-in is unavailable.</p> :
      auth.checking ? <p role="status">Checking administrator session…</p> :
      !auth.token ? <p>Administrator sign-in required.</p> :
      !current || current.loading ? <p role="status">Loading…</p> :
      current.error ? <p role="alert">{current.error}</p> : <>
        {activeMutation?.error && <p role="alert">{activeMutation.error}</p>}
        <p>{current.count} registration records · Search current page</p>
        <div className="flex flex-wrap gap-3">
          <input aria-label="Search current page" placeholder="Name or email" value={query} onChange={e => setQuery(e.target.value)} className="rounded border p-2"/>
          <select aria-label="Programme" value={filter} onChange={e => setFilter(e.target.value)} className="rounded border p-2">
            {Object.entries(programmes).map(([value,label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div className="overflow-x-auto"><table className="w-full text-left">
          <thead><tr>{['Name','Email','Programme','Status','Reminder consent'].map(x => <th key={x} className="p-2">{x}</th>)}</tr></thead>
          <tbody>{visible.map(r => <tr key={r.id} className="border-t">
            <td className="p-2">{r.full_name}</td><td>{r.email}</td><td>{programmes[r.programme]}</td>
            <td><select disabled={activeMutation?.pending} aria-label={'Status for ' + r.full_name} value={r.status} onChange={e => update(r.id,e.target.value)}>{statuses.map(x => <option key={x}>{x}</option>)}</select></td>
            <td>{r.reminder_consent ? 'Yes' : 'No'}</td>
          </tr>)}</tbody>
        </table></div>
        {!visible.length && <p className="text-sm text-stone-600">No matching registration records.</p>}
        <div className="flex gap-4"><button disabled={!page || activeMutation?.pending} onClick={() => setPage(p => p-1)}>Previous</button><span>Page {page+1}</span><button disabled={(page+1)*50 >= current.count || activeMutation?.pending} onClick={() => setPage(p => p+1)}>Next</button></div>
      </>}
  </section>;
}

