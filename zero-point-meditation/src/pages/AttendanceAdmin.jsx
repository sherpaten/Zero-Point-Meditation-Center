import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { programmeLabels } from '../lib/programmeAnalytics.js';

const panel='rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7';
const button='rounded-lg bg-buddhist-burgundy px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50';
const secondary='rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold disabled:opacity-50';
const input='w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm';
const labelDate=value=>new Date(value).toLocaleString();
const emptyDraft=()=>({id:crypto.randomUUID(),title:'',programme:'public_meditation',startsAt:''});

async function api(token, params, body, signal) {
  const url='/api/admin-participants?'+new URLSearchParams({section:'attendance',...params});
  const response=await fetch(url,{method:body?'POST':'GET',cache:'no-store',signal,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
  const result=await response.json().catch(()=>({}));
  if(!response.ok) throw Error(result.error || 'Attendance management unavailable');
  return result;
}

export default function AttendanceAdmin() {
  const [auth,setAuth]=useState({checking:true,token:null});
  const [selection,setSelection]=useState('');
  const [page,setPage]=useState(0);
  const [refresh,setRefresh]=useState(0);
  const [state,setState]=useState(null);
  const [mutation,setMutation]=useState(null);
  const [draft,setDraft]=useState(emptyDraft);
  const [reminderTime,setReminderTime]=useState('');
  const [showCreate,setShowCreate]=useState(false);

  useEffect(()=>{
    if(!supabase)return;
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,session)=>{
      setAuth({checking:false,token:session?.access_token||null});
      if(!session){setState(null);setMutation(null);setSelection('');setPage(0);setReminderTime('');setShowCreate(false);setDraft(emptyDraft());}
    });
    return ()=>subscription.unsubscribe();
  },[]);
  useEffect(()=>{
    if(!auth.token)return;
    const controller=new AbortController(),token=auth.token;
    const key=selection+'|'+page;
    setState({token,key,loading:true,error:'',data:null});
    api(token,{page:String(page),...(selection?{sessionId:selection}:{})},null,controller.signal)
      .then(data=>{if(!controller.signal.aborted)setState({token,key,loading:false,error:'',data});})
      .catch(e=>{if(!controller.signal.aborted)setState({token,key,loading:false,error:e.message,data:null});});
    return ()=>controller.abort();
  },[auth.token,selection,page,refresh]);

  const current=auth.token && state?.token===auth.token && state.key===selection+'|'+page ? state : null;
  const active=auth.token && mutation?.token===auth.token ? mutation : null;
  const data=current?.data;
  const pending=Boolean(active?.pending);

  async function action(body, success, onSuccess) {
    const token=auth.token;
    if(!token||pending)return;
    setMutation({token,pending:true,error:'',success:''});
    try {
      await api(token,{},body);
      setMutation(old=>old?.token===token?{token,pending:false,error:'',success}:old);
      setRefresh(x=>x+1);
      if(onSuccess)onSuccess();
    } catch(e) {
      setMutation(old=>old?.token===token?{token,pending:false,error:e.message,success:''}:old);
      setRefresh(x=>x+1);
    }
  }
  const selectSession=id=>{setSelection(id);setPage(0);setReminderTime('');setMutation(null);};
  const create=e=>{
    e.preventDefault();
    const time=new Date(draft.startsAt);
    if(!Number.isFinite(time.getTime()))return;
    action({action:'create_session',sessionId:draft.id,title:draft.title,programme:draft.programme,startsAt:time.toISOString()},'Session saved.',()=>{setDraft(emptyDraft());setShowCreate(false);setSelection('');setPage(0);});
  };
  const queue=participantId=>{
    const time=new Date(reminderTime);
    if(!Number.isFinite(time.getTime()))return;
    action({action:'queue_reminder',sessionId:selection,participantId,scheduledAt:time.toISOString()},'Reminder queued. Delivery is disabled.');
  };

  return <section className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div><p className="text-sm font-medium text-buddhist-burgundy">ZPMC · Administrator</p><h1 className="mt-1 font-serif text-4xl font-semibold text-buddhist-burgundy">Sessions &amp; Attendance</h1><p className="mt-2 text-sm text-stone-600">Manage programme sessions, record attendance and prepare consent-based reminders.</p></div>
      <div className="flex flex-wrap gap-2"><Link className={secondary} to="/participant-admin">Participants</Link><Link className={secondary} to="/analytics-admin">Analytics</Link></div>
    </header>
    {!supabase ? <p role="alert">Administrator sign-in is unavailable.</p> :
    auth.checking ? <p role="status">Checking administrator session…</p> :
    !auth.token ? <div className={panel}>Administrator access required. <Link to="/admin-login" className="underline">Sign in</Link></div> :
    <>
      <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-stone-800"><strong>Reminder delivery is disabled.</strong> Queued messages will not be sent until the delivery workflow is reviewed and activated.</p>
      {active?.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">{active.error}</p>}
      {active?.success && <p role="status" className="rounded-lg bg-green-50 p-3 text-green-800">{active.success}</p>}
      {(!current || current.loading) && <p role="status">Loading…</p>}
      {current?.error && <p role="alert">{current.error}</p>}
      {data && !selection && <section className={panel}>
        <div className="flex flex-wrap justify-between gap-3"><h2 className="font-serif text-2xl text-buddhist-burgundy">Programme sessions</h2><button className={button} disabled={pending} onClick={()=>setShowCreate(v=>!v)}>{showCreate?'Close form':'Create session'}</button></div>
        {showCreate && <form onSubmit={create} className="my-5 space-y-4 rounded-xl bg-stone-50 p-4">
          <label className="block text-sm font-medium">Session title<input className={input} maxLength={160} required value={draft.title} onChange={e=>setDraft(d=>({...d,title:e.target.value}))}/></label>
          <label className="block text-sm font-medium">Programme<select className={input} value={draft.programme} onChange={e=>setDraft(d=>({...d,programme:e.target.value}))}>{Object.entries(programmeLabels).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
          <label className="block text-sm font-medium">Session date/time (your local timezone)<input className={input} required type="datetime-local" value={draft.startsAt} onChange={e=>setDraft(d=>({...d,startsAt:e.target.value}))}/></label>
          <button disabled={pending} className={button}>Save session</button>
        </form>}
        {!data.sessions.length && <p className="mt-5 text-stone-600">No sessions created yet.</p>}
        <div className="mt-5 divide-y divide-stone-100">{data.sessions.map(s=><div key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="font-semibold">{s.title}</p><p className="text-sm text-stone-600">{programmeLabels[s.programme]} · {labelDate(s.starts_at)}{s.cancelled_at?' · Cancelled':''}</p></div><button className={secondary} onClick={()=>selectSession(s.id)}>Open roster</button></div>)}</div>
        <div className="mt-4 flex gap-3"><button className={secondary} disabled={page===0||pending} onClick={()=>setPage(p=>p-1)}>Previous</button><span className="self-center text-sm">Page {page+1}</span><button className={secondary} disabled={(page+1)*30>=data.count||pending} onClick={()=>setPage(p=>p+1)}>Next</button></div>
      </section>}
      {data && selection && <section className={panel}>
        <button className="mb-4 text-sm underline" onClick={()=>selectSession('')}>Back to sessions</button>
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-serif text-2xl text-buddhist-burgundy">{data.session.title}</h2><p className="text-sm text-stone-600">{programmeLabels[data.session.programme]} · {labelDate(data.session.starts_at)}{data.session.cancelled_at?' · Cancelled':''}</p></div>
        <button className={secondary} disabled={pending} onClick={()=>{if(window.confirm('Cancel this session and its pending reminders?'))action({action:'cancel_session',sessionId:selection},'Session cancelled.')}}>{data.session.cancelled_at?'Retry pending reminder cancellation':'Cancel session'}</button></div>
        <p className="mt-4 text-sm">{data.count} confirmed registrations for this programme</p>
        {!data.session.cancelled_at && <label className="mt-4 block max-w-xs text-sm font-medium">Reminder time (your local timezone)<input className={input} type="datetime-local" value={reminderTime} onChange={e=>setReminderTime(e.target.value)}/></label>}
        <div className="mt-5 overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-stone-100"><tr>{['Participant','Attendance','Consent','Reminder'].map(x=><th key={x} className="p-3">{x}</th>)}</tr></thead><tbody>{data.roster.map(r=><tr key={r.id} className="border-b border-stone-100"><th className="p-3 font-medium" scope="row">{r.full_name}</th><td className="p-3"><select aria-label={'Attendance for '+r.full_name} className="rounded border p-2" disabled={pending||Boolean(data.session.cancelled_at)||new Date(data.session.starts_at)>new Date()} value={r.attendance?.status||''} onChange={e=>{if(e.target.value)action({action:'record_attendance',sessionId:selection,participantId:r.id,status:e.target.value},'Attendance recorded.')}}><option value="" disabled>Not recorded</option><option value="attended">Attended</option><option value="absent">Absent</option><option value="excused">Excused</option></select></td><td className="p-3">{r.reminder_consent?'Yes':'No'}{r.reminder_consent && <button className="ml-2 text-xs underline" disabled={pending} onClick={()=>{if(window.confirm('Withdraw reminder consent and cancel pending reminders for this participant?'))action({action:'withdraw_consent',participantId:r.id},'Consent withdrawn.')}}>Withdraw</button>}</td><td className="p-3">{r.reminder ? <><p>{r.reminder.status} · {labelDate(r.reminder.scheduled_at)}</p>{r.reminder.status==='pending' && <button className="text-xs underline" disabled={pending} onClick={()=>action({action:'cancel_reminder',sessionId:selection,participantId:r.id},'Pending reminder cancelled.')}>Cancel</button>}</> : <button className={secondary} disabled={pending||!r.reminder_consent||!reminderTime||Boolean(data.session.cancelled_at)} onClick={()=>queue(r.id)}>Queue reminder</button>}</td></tr>)}</tbody></table></div>
        {!data.roster.length && <p className="mt-5 text-stone-600">No confirmed participants. Confirm registrations in Participant Management first.</p>}
        <div className="mt-4 flex gap-3"><button className={secondary} disabled={page===0||pending} onClick={()=>setPage(p=>p-1)}>Previous</button><span className="self-center text-sm">Page {page+1}</span><button className={secondary} disabled={(page+1)*50>=data.count||pending} onClick={()=>setPage(p=>p+1)}>Next</button></div>
      </section>}
    </>}
  </section>;
}
