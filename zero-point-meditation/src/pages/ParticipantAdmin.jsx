import React,{useState,useEffect,useCallback} from 'react';
import {supabase} from '../lib/supabase';
export default function ParticipantAdmin(){
 const [records,setRecords]=useState([]),[error,setError]=useState(''),[query,setQuery]=useState(''),[filter,setFilter]=useState('all'),[page,setPage]=useState(0),[count,setCount]=useState(0),[loading,setLoading]=useState(true);
 const request=useCallback(async(method='GET',body)=>{
 const {data}=await supabase.auth.getSession();
 if(!data?.session) throw Error('Administrator sign-in required');
 const response=await fetch('/api/admin-participants?page='+page,{method,headers:{Authorization:'Bearer '+data.session.access_token,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
 const result=await response.json();if(!response.ok)throw Error(result.error);return result;
 },[page]);
 const load=useCallback(async()=>{setLoading(true);setRecords([]);setError('');try{const r=await request();setRecords(r.records);setCount(r.count);}catch(e){setError(e.message);}finally{setLoading(false);}},[request]);
 useEffect(()=>{load();},[load]);
 useEffect(()=>{if(!supabase)return;const {data:{subscription}}=supabase.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT'){setRecords([]);setCount(0);setError('Administrator sign-in required');}});return()=>subscription.unsubscribe();},[]);
 const visible=records.filter(r=>(filter==='all'||r.programme===filter)&&(r.full_name+' '+r.email).toLowerCase().includes(query.toLowerCase()));
 async function update(id,status){try{await request('POST',{id,status});await load();}catch(e){setError(e.message);}}
 return <section className="mx-auto max-w-6xl p-6 space-y-5"><h1 className="font-serif text-3xl text-buddhist-burgundy">Participant Management</h1><a href="/admin-login" className="underline">Administrator login</a> <a href="/analytics-admin" className="underline">Marketing &amp; Analytics</a>{error&&<p role="alert">{error}</p>}{loading?<p>Loading…</p>:!error&&<><p>{count} registrations · Search current page</p><div className="flex flex-wrap gap-3"><input aria-label="Search current page" placeholder="Name or email" value={query} onChange={e=>setQuery(e.target.value)} className="border rounded p-2"/><select aria-label="Programme" value={filter} onChange={e=>setFilter(e.target.value)} className="border rounded p-2">{['all','member_meditation','public_meditation','live_teaching'].map(x=><option key={x}>{x}</option>)}</select></div><div className="overflow-x-auto"><table className="w-full text-left"><thead><tr>{['Name','Email','Programme','Status','Reminder consent'].map(x=><th key={x} className="p-2">{x}</th>)}</tr></thead><tbody>{visible.map(r=><tr key={r.id} className="border-t"><td className="p-2">{r.full_name}</td><td>{r.email}</td><td>{r.programme}</td><td><select aria-label={'Status for '+r.full_name} value={r.status} onChange={e=>update(r.id,e.target.value)}>{['interest','confirmed','cancelled'].map(x=><option key={x}>{x}</option>)}</select></td><td>{r.reminder_consent?'Yes':'No'}</td></tr>)}</tbody></table></div><div className="flex gap-4"><button disabled={!page} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {page+1}</span><button disabled={(page+1)*50>=count} onClick={()=>setPage(p=>p+1)}>Next</button></div></>}</section>;
}

