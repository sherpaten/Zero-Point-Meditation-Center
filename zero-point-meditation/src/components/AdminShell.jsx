import React, { useEffect, useState } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import logo from '../assets/LOGO.svg';

export const adminRoutes = ['/admin-dashboard','/membership-admin','/payment-receipts-admin','/donation-admin','/merchandise-admin','/merchandise-payment-receipts','/participant-admin','/attendance-admin','/analytics-admin','/membership-checkin'];
const groups = [
  {label:'Workspace',items:[['/admin-dashboard','Overview']]},
  {label:'Community',items:[['/membership-admin','Members'],['/participant-admin','Event registrations'],['/attendance-admin','Attendance'],['/membership-checkin','Member check-in']]},
  {label:'Finance',items:[['/donation-admin','Donations'],['/payment-receipts-admin','Membership payments'],['/merchandise-admin','Merchandise orders'],['/merchandise-payment-receipts','Merchandise payments']]},
  {label:'Insights',items:[['/analytics-admin','Marketing & analytics']]},
];

export function AdminOverview() {
  const [access,setAccess]=useState('checking');
  useEffect(()=>{
    if(!supabase){setAccess('denied');return}
    let active=true;
    (async()=>{
      try {
        const {data}=await supabase.auth.getSession();
        const user=data?.session?.user;
        if(!user){if(active)setAccess('denied');return}
        const {data:admin,error}=await supabase.from('admin_users').select('user_id').eq('user_id',user.id).maybeSingle();
        if(active)setAccess(!error&&admin?'allowed':'denied');
      }catch{if(active)setAccess('denied')}
    })();
    return()=>{active=false};
  },[]);
  if(access!=='allowed')return <section className="mx-auto max-w-xl p-8 text-center">{access==='checking'?<p role="status">Checking administrator access…</p>:<><h1 className="text-2xl font-bold text-buddhist-burgundy">Administrator sign-in required</h1><Link to="/admin-login" className="mt-5 inline-block rounded-lg bg-buddhist-burgundy px-4 py-3 font-semibold text-white">Sign in</Link></>}</section>;
  return <section className="mx-auto max-w-6xl p-5 sm:p-8">
    <p className="text-sm font-semibold text-amber-800">ZPMC Administration</p>
    <h1 className="mt-2 font-serif text-3xl font-bold text-buddhist-burgundy sm:text-4xl">Admin overview</h1>
    <p className="mt-2 text-sm text-stone-600">Manage your community, contributions, and programmes from one place.</p>
    <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[
      ['/donation-admin','Donations','View donors, verify contributions and issue receipts.'],
      ['/membership-admin','Members','Review registrations, incomplete applications and member status.'],
      ['/payment-receipts-admin','Membership payments','Review payment proof and membership receipts.'],
      ['/merchandise-admin','Merchandise orders','Manage orders and fulfillment.'],
      ['/participant-admin','Event registrations','Review event and service participants.'],
      ['/attendance-admin','Attendance','Manage class participation and attendance history.'],
      ['/membership-checkin','Member check-in','Verify membership when participants arrive.'],
      ['/merchandise-payment-receipts','Merchandise payments','Review merchandise payments and receipts.'],
      ['/analytics-admin','Marketing & analytics','Review programme and marketing performance.'],
    ].map(([to,title,description])=><Link key={to} to={to} className="group rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-amber-600 hover:shadow-md focus-visible:outline-2 focus-visible:outline-amber-700"><h2 className="font-semibold text-buddhist-burgundy">{title}</h2><p className="mt-2 text-sm leading-6 text-stone-600">{description}</p><span className="mt-4 inline-block text-sm font-semibold text-amber-800 group-hover:underline">Open section →</span></Link>)}</div>
  </section>;
}

export default function AdminShell({children}) {
  const {pathname}=useLocation();
  const navigate=useNavigate();
  const [open,setOpen]=useState(false);
  const [session,setSession]=useState(null);
  const [error,setError]=useState('');
  useEffect(()=>{setOpen(false);},[pathname]);
  useEffect(()=>{
    if(!supabase) return;
    let live=true;
    supabase.auth.getSession().then(({data})=>{if(live)setSession(data?.session||null)});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>{if(live)setSession(next||null)});
    return ()=>{live=false;subscription.unsubscribe()};
  },[]);
  const signOut=async()=>{
    if(!supabase)return;
    setError('');
    const {error:err}=await supabase.auth.signOut();
    if(err){setError('Could not sign out. Please try again.');return}
    navigate('/admin-login',{replace:true});
  };
  return <div className="min-h-screen bg-stone-50 lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
    <aside className="no-print border-b border-stone-200 bg-white lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-b-0 lg:border-r">
      <div className="flex items-center justify-between gap-3 px-5 py-4 lg:py-6">
        <Link to="/admin-dashboard" className="flex min-w-0 items-center gap-3"><img src={logo} alt="ZPMC" className="h-10 w-10 shrink-0 object-contain"/><div><p className="text-sm font-bold text-buddhist-burgundy">Zero Point</p><p className="text-xs text-stone-600">Admin workspace</p></div></Link>
        <button type="button" aria-expanded={open} aria-controls="admin-navigation" onClick={()=>setOpen(!open)} className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-700 lg:hidden">{open?'Close menu':'Menu'}</button>
      </div>
      <nav id="admin-navigation" aria-label="Administrator navigation" className={(open?'block':'hidden')+' px-3 pb-5 lg:block'}>
        {groups.map(group=><div key={group.label} className="mb-5"><p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wide text-stone-500">{group.label}</p>{group.items.map(([to,label])=><NavLink key={to} to={to} end className={({isActive})=>'my-1 block rounded-lg px-3 py-2.5 text-sm font-medium '+(isActive?'bg-buddhist-burgundy text-white':'text-stone-700 hover:bg-amber-50 hover:text-buddhist-burgundy')}>{label}</NavLink>)}</div>)}
        <div className="border-t border-stone-200 px-3 pt-4"><Link to="/home" className="block text-sm font-semibold text-stone-700 hover:underline">View public website ↗</Link>{session?<button type="button" onClick={signOut} className="mt-3 text-sm font-semibold text-buddhist-burgundy hover:underline">Sign out</button>:<Link to="/admin-login" className="mt-3 block text-sm font-semibold text-buddhist-burgundy hover:underline">Admin sign in</Link>}{error&&<p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}</div>
      </nav>
    </aside>
    <div className="min-w-0">{children}</div>
  </div>;
}
