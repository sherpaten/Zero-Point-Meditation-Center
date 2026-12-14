import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import Donation from './Donation';
import MembershipRegistration from './MembershipRegistration';
import MerchandisePayment from './MerchandisePayment';

export default function Checkout(){
 const [params]=useSearchParams();
 const type=params.get('type');
 return <><Helmet><title>Secure Checkout | Zero Point Meditation Center</title><meta name="robots" content="noindex,nofollow"/></Helmet>
 {type==='donation'?<Donation/>:type==='membership'?<MembershipRegistration/>:type==='merchandise'?<MerchandisePayment/>:<section className="mx-auto max-w-3xl px-4 py-16"><h1 className="font-serif text-4xl text-buddhist-burgundy">ZPMC Checkout</h1><p className="mt-3 text-stone-600">Choose your transaction to continue securely.</p><div className="mt-6 grid gap-4 sm:grid-cols-2">{[{to:'/checkout?type=donation',label:'Make a donation'},{to:'/checkout?type=membership',label:'Become a member'},{to:'/merchandise',label:'Shop merchandise'},{to:'/event-registration',label:'Register for an event'}].map(item=><Link key={item.to} to={item.to} className="rounded-xl border border-amber-200 bg-white p-5 font-semibold text-buddhist-burgundy">{item.label}</Link>)}</div><p className="mt-6 text-sm text-stone-600">For an existing merchandise order, use the private payment link in your confirmation email.</p></section>}</>;
}
