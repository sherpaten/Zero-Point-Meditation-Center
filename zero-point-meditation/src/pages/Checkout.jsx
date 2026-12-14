import React from 'react';
import { ShieldCheck, Heart, Users, ShoppingBag, CalendarDays, ArrowRight } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import Donation from './Donation';
import MembershipRegistration from './MembershipRegistration';
import MerchandisePayment from './MerchandisePayment';

export default function Checkout(){
 const [params]=useSearchParams();
 const type=params.get('type');
 return <><Helmet><title>Secure Checkout | Zero Point Meditation Center</title><meta name="robots" content="noindex,nofollow"/></Helmet>
 {type==='donation'?<Donation/>:type==='membership'?<MembershipRegistration/>:type==='merchandise'?<MerchandisePayment/>:<section className="mx-auto max-w-5xl px-4 py-16"><header className="rounded-2xl border border-amber-200 bg-buddhist-card p-8 sm:p-12"><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-buddhist-burgundy"><ShieldCheck size={18}/> Secure payment centre</div><h1 className="mt-4 font-serif text-4xl font-semibold text-buddhist-burgundy sm:text-5xl">ZPMC Checkout</h1><p className="mt-3 max-w-xl text-stone-600">Choose your transaction. Review the amount, select your payment method and submit your receipt for verification.</p></header><div className="mt-6 grid gap-4 sm:grid-cols-2">{[{to:'/checkout?type=donation',label:'Make a donation',Icon:Heart},{to:'/checkout?type=membership',label:'Become a member',Icon:Users},{to:'/merchandise',label:'Shop merchandise',Icon:ShoppingBag},{to:'/event-registration',label:'Register for an event',Icon:CalendarDays}].map(item=><Link key={item.to} to={item.to} className="flex items-center gap-4 rounded-xl border border-stone-200 bg-white p-6 font-semibold text-buddhist-burgundy transition hover:border-buddhist-gold"><item.Icon size={24}/><span className="flex-1">{item.label}</span><ArrowRight size={18}/></Link>)}</div><p className="mt-6 text-sm text-stone-600">For an existing merchandise order, use the private payment link in your confirmation email.</p></section>}</>;
}
