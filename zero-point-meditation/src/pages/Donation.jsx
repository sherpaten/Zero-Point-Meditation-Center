import PaymentMethodPicker from '../components/PaymentMethodPicker';
import { zelleQrValue, venmoQrValue, venmoProfile } from '../lib/paymentConfig';
import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { monasteryCampaign } from '../lib/monasteryCampaign.js';
import FundraisingBanner from '../components/FundraisingBanner.jsx';
import { Helmet } from 'react-helmet-async';
import { Heart, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import PaymentQr from '../components/PaymentQr';
import { supabase } from '../lib/supabase';

const purposes = [
  'General support for ZPMC',
  'Support an upcoming event',
  'Free meditation programs',
  'Monastery and sangha activities',
  monasteryCampaign.purpose,
  'Other'
];
const amounts = ['25', '50', '100', '250', '500'];

export default function Donation() {
  const { search, hash } = useLocation();
  const monasterySelected = new URLSearchParams(search).get('purpose') === monasteryCampaign.purposeKey;
  const [form, setForm] = useState(() => ({ name: '', email: '', amount: '50', customAmount: '', purpose: monasterySelected ? monasteryCampaign.purpose : purposes[0], paymentMethod: 'zelle', message: '', website: '' }));

  useEffect(() => {
    if (monasterySelected) setForm(current => ({ ...current, purpose: monasteryCampaign.purpose }));
    if (hash !== '#donation-payment') return undefined;
    const frame = requestAnimationFrame(() => document.getElementById('donation-payment')?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, [monasterySelected, hash]);
  const [status, setStatus] = useState('idle');
  const referenceRef=useRef(null);
  const inFlight=useRef(false);
  const [donationReference,setDonationReference]=useState('');
  const [warning,setWarning]=useState('');
  const [error, setError] = useState('');
  const [zelleQrOpen, setZelleQrOpen] = useState(false);
  const isVenmo = form.paymentMethod === 'venmo';
  const isDirect = form.paymentMethod !== 'bank_transfer';
  const methodLabel = isVenmo ? 'Venmo' : 'Zelle';
  const [proofFile, setProofFile] = useState(null);
  const [proofPath, setProofPath] = useState('');
  const [proofStatus, setProofStatus] = useState('idle');
  const [proofError, setProofError] = useState('');
  const amount = form.amount === 'custom' ? form.customAmount : form.amount;

  const uploadDonationProof = async (file) => {
    setProofFile(file || null); setProofPath(''); setProofError('');
    if (!file) { setProofStatus('idle'); return; }
    if (!['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(file.type)) { setProofStatus('idle'); setProofError('Upload a JPG, PNG, WebP, or PDF receipt.'); return; }
    if (file.size <= 0 || file.size > 10 * 1024 * 1024) { setProofStatus('idle'); setProofError('The payment proof must be no larger than 10 MB.'); return; }
    if (!supabase) { setProofStatus('idle'); setProofError('Secure upload is unavailable. Please contact ZPMC.'); return; }
    setProofStatus('uploading');
    try {
      const prepared = await fetch('/api/donation-proof-upload-url', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contentType: file.type, size: file.size }) });
      const upload = await prepared.json();
      if (!prepared.ok) throw new Error(upload.error || 'Could not prepare the upload.');
      const { error: uploadError } = await supabase.storage.from('membership-payment-proofs').uploadToSignedUrl(upload.path, upload.token, file, { contentType: file.type, upsert: false });
      if (uploadError) throw uploadError;
      setProofPath(upload.path); setProofStatus('success');
    } catch (err) { setProofStatus('idle'); setProofError(err.message || 'Upload failed. Please try again.'); }
  };


  const saveDonation = async (action) => {
    const details={name:form.name.trim(),email:form.email.trim(),amount:String(amount),purpose:form.purpose,paymentMethod:form.paymentMethod,message:form.message.trim(),website:form.website};
    if(details.name.length<2||!/^\d{1,8}(\.\d{1,2})?$/.test(details.amount)||Number(details.amount)<=0||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email))throw new Error('Enter your full name, email and a valid donation amount before payment.');
    const signature=JSON.stringify(details);
    if(referenceRef.current?.signature!==signature)referenceRef.current={signature,id:crypto.randomUUID()};
    const donationId=referenceRef.current.id;
    const response=await fetch('/api/donation-request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...details,action,donationId,paymentProofPath:proofPath})});
    const result=await response.json().catch(()=>({}));
    if(!response.ok||result.donationId!==donationId)throw new Error(result.error||'Could not save your donation. Please do not repeat payment.');
    setDonationReference(donationId);
    setWarning(result.warning||'');
    return result;
  };
  const openPayment=async()=>{
    if(inFlight.current)return;
    inFlight.current=true;setStatus('sending');setError('');
    try{await saveDonation('start');setZelleQrOpen(true);}
    catch(err){setError(err.message||'Could not save your donation. Please try again before paying.');}
    finally{inFlight.current=false;setStatus('idle');}
  };
  const submit = async (event) => {
    event.preventDefault();
    if(inFlight.current)return;
    if(isDirect&&!proofPath){setError('Please choose and upload your existing payment receipt. Do not pay again.');return;}
    inFlight.current=true;setStatus('sending');setError('');
    try{await saveDonation('submit');setStatus('success');}
    catch(err){setError(err.message||'Could not submit your donation. Please contact ZPMC before repeating payment.');setStatus('idle');}
    finally{inFlight.current=false;}
  };

  return (
    <div className="mx-auto w-full max-w-5xl min-w-0 px-4 py-8 sm:px-6 sm:py-12">
      <Helmet>
        <title>Donate & Support | Zero Point Meditation Center</title>
        <meta name="description" content="Support Zero Point Meditation Center's teachings, meditation programs, community events, sangha and future activities." />
        <link rel="canonical" href="https://www.zeropointmeditationcenter.org/donate" />
      
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Zero Point Meditation Center" />
        <meta property="og:url" content="https://www.zeropointmeditationcenter.org/donate" />
        <meta property="og:title" content="Donate & Support | Zero Point Meditation Center" />
        <meta property="og:description" content="Support Buddhist teachings, meditation programs and community activities at Zero Point Meditation Center." />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Donate & Support | Zero Point Meditation Center" />
        <meta name="twitter:description" content="Support Buddhist teachings, meditation programs and community activities at Zero Point Meditation Center." />
      </Helmet>
      <div className="mb-9"><FundraisingBanner /></div>
      <section className="w-full min-w-0 border-y border-amber-200 bg-buddhist-card px-6 py-9 sm:px-10 sm:py-12">
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-buddhist-gold"><Sparkles size={15}/> Generosity & Compassion</span>
        <h1 className="mt-3 break-words font-serif text-3xl font-semibold leading-tight text-buddhist-burgundy sm:text-5xl">Support Our Mission</h1>
        <p className="mt-5 max-w-2xl break-words text-sm leading-relaxed text-stone-600 sm:text-base">Your generosity helps Zero Point Meditation Center share Buddhist teachings, offer free meditation programs, support the sangha, and bring future events and community activities to life.</p>
      </section>
      <div className="mt-8 grid min-w-0 grid-cols-1 gap-5 sm:mt-10 sm:gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <aside className="min-w-0 rounded-xl border border-amber-200 bg-amber-50 p-5 sm:p-8">
          <Heart size={30} className="text-buddhist-burgundy" />
          <h2 className="mt-4 font-serif text-2xl font-semibold text-buddhist-burgundy">Every contribution makes a difference</h2>
          <p className="mt-3 text-sm leading-relaxed text-stone-700">Donations may support any of our current or future events and programs, including teachings, meditation classes, monastery and sangha activities, or the center's general mission.</p>
          <ul className="mt-5 space-y-3 text-sm text-stone-700">
            {['Buddhist teachings and special events', 'Free meditation classes and community programs', 'Monastery and sangha activities', 'General support and future initiatives'].map((item) => <li key={item} className="flex gap-2"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-700"/>{item}</li>)}
          </ul>
          <p className="mt-6 rounded-xl bg-white/80 p-4 text-xs leading-relaxed text-stone-600">Choose one of the available transfer methods. This form does not collect payment or financial account information.</p>
        </aside>
        <section id="donation-payment" className="scroll-mt-24 min-w-0 rounded-xl border border-stone-200 bg-white p-4 shadow-sm sm:p-8">
          {status === 'success' ? (
            <div className="flex min-h-80 flex-col items-center justify-center text-center">
              <CheckCircle2 size={48} className="text-emerald-600"/>
              <h2 className="mt-4 font-serif text-2xl font-semibold text-buddhist-burgundy">Thank you for your generosity</h2>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-stone-600">{isDirect ? 'Your donation submission has been saved for administrator verification.' : 'Your donation request has been saved. Bank transfer instructions will be sent by email when available.'}</p>
              {donationReference && <p className="mt-4 break-all text-xs font-mono">Donation reference: {donationReference}</p>}
              {warning && <p role="status" className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{warning}</p>}
            </div>
          ) : (
            <form onSubmit={submit} className="min-w-0 space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-buddhist-burgundy">Donation details</h2>
              <div>
                <label className="mb-2 block text-sm font-semibold text-stone-700">Donation amount (USD)</label>
                <div className="grid grid-cols-2 gap-2 min-[380px]:grid-cols-3 sm:grid-cols-5">
                  {amounts.map((value) => <button key={value} type="button" onClick={() => setForm({...form, amount:value})} className={`rounded-xl border px-3 py-2.5 text-sm font-bold ${form.amount===value?'border-buddhist-burgundy bg-amber-50 text-buddhist-burgundy':'border-stone-200 text-stone-700 hover:border-amber-400'}`}>{'$'}{value}</button>)}
                  <button type="button" onClick={() => setForm({...form, amount:'custom'})} className={`rounded-xl border px-3 py-2.5 text-sm font-bold ${form.amount==='custom'?'border-buddhist-burgundy bg-amber-50 text-buddhist-burgundy':'border-stone-200 text-stone-700 hover:border-amber-400'}`}>Other</button>
                </div>
                {form.amount === 'custom' && <input required type="number" min="1" step="0.01" value={form.customAmount} onChange={(e)=>setForm({...form,customAmount:e.target.value})} placeholder="Enter amount in USD" className="mt-3 w-full rounded-xl border border-stone-300 px-4 py-3 text-sm focus:border-buddhist-gold focus:outline-none"/>}
              </div>
              <div>
                <label htmlFor="donation-purpose" className="mb-2 block text-sm font-semibold text-stone-700">Donation purpose</label>
                <select id="donation-purpose" value={form.purpose} onChange={(e)=>setForm({...form,purpose:e.target.value})} className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm">{purposes.map((purpose)=><option key={purpose}>{purpose}</option>)}</select>
              </div>
              <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
                <div><label htmlFor="donor-name" className="mb-2 block text-sm font-semibold text-stone-700">Full name</label><input id="donor-name" required maxLength="120" value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})} className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm"/></div>
                <div><label htmlFor="donor-email" className="mb-2 block text-sm font-semibold text-stone-700">Email address</label><input id="donor-email" type="email" required maxLength="254" value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})} className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm"/></div>
              </div>
              <div><label htmlFor="donation-message" className="mb-2 block text-sm font-semibold text-stone-700">Message (optional)</label><textarea id="donation-message" rows="3" maxLength="1500" value={form.message} onChange={(e)=>setForm({...form,message:e.target.value})} placeholder="Any note or dedication…" className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm"/></div>
              <div className="space-y-3 border-t border-stone-200 pt-5">
                <h3 className="text-lg font-bold text-buddhist-burgundy">Choose how you would like to donate</h3>
                <PaymentMethodPicker lowercase bankTransfer value={form.paymentMethod} disabled={proofStatus==='uploading'} onChange={value=>{setForm({...form,paymentMethod:value});setProofFile(null);setProofPath('');setProofStatus('idle');setProofError('');}}/>
                {isDirect && (
                  <div className="rounded-2xl border border-purple-200 bg-purple-50 p-4 text-center">
                    <p className="text-sm text-stone-700">Your donation details will be saved before the QR opens. If you already paid, upload your receipt below instead.</p>
                    <button type="button" onClick={openPayment} disabled={status==='sending'} className="mt-3 inline-flex items-center justify-center rounded-xl border border-purple-300 bg-white px-5 py-3 text-sm font-bold text-purple-900 shadow-sm transition hover:bg-purple-100 focus:outline-none focus:ring-2 focus:ring-purple-500">Save Donation & View {methodLabel} QR</button>
                  </div>
                )}
                {zelleQrOpen && (
                  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4" role="presentation" onClick={() => setZelleQrOpen(false)}>
                    <div role="dialog" aria-modal="true" aria-labelledby="zelle-qr-title" className="relative w-full max-w-md rounded-2xl bg-white p-5 text-center shadow-2xl sm:p-7" onClick={(event) => event.stopPropagation()}>
                      <button type="button" onClick={() => setZelleQrOpen(false)} aria-label="Close payment QR popup" className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full text-2xl text-stone-600 hover:bg-stone-100 focus:outline-none focus:ring-2 focus:ring-purple-500">&times;</button>
                      <h3 id="zelle-qr-title" className="pr-8 text-lg font-bold text-stone-900">Donate with {methodLabel}</h3>
                      <p className="mt-2 text-sm text-stone-600">{isVenmo ? 'Scan this QR code with your phone or open Venmo directly.' : 'Scan this QR code using your banking app.'}</p>
                      <div role="alert" className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-left text-sm leading-relaxed text-amber-950">
                        <p className="font-bold">Important — Verify Before Sending</p>
                        <p className="mt-1">Carefully check the recipient name and all payment details before sending money. Confirm the recipient is <strong>{isVenmo ? '@Mimilama' : 'ZERO POINT MEDITATION CENTER INC.'}</strong> before completing your {methodLabel} payment. If anything looks incorrect, do not proceed.</p>
                      </div>
                      <div className="mx-auto mt-4 inline-flex max-w-full items-center justify-center rounded-xl bg-white p-3"><PaymentQr value={isVenmo ? venmoQrValue : zelleQrValue}/></div>
                      {isVenmo && <a href={venmoProfile} target="_blank" rel="noopener noreferrer" className="mt-3 block font-bold text-blue-700 underline">Open Venmo</a>}
                      {donationReference && <p className="mt-2 break-all rounded-lg bg-amber-50 p-2 text-xs font-mono">Donation reference: {donationReference}</p>}
                      <p className="mt-3 text-sm font-semibold text-stone-800">Recipient: {isVenmo ? '@Mimilama' : 'ZERO POINT MEDITATION CENTER INC.'}</p>
                      
                    </div>
                  </div>
                )}
              </div>
              {isDirect && (
                <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <label htmlFor="donation-proof" className="block text-sm font-semibold text-stone-800">Upload payment proof (JPG, PNG, WebP, or PDF · max 10 MB)</label>
                  <input id="donation-proof" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(e) => uploadDonationProof(e.target.files?.[0])} className="block w-full text-sm text-stone-700" />
                  {proofFile && <p className="break-all text-xs text-stone-600">{proofFile.name}</p>}
                  {proofStatus === 'uploading' && <p role="status" className="text-sm text-stone-600">Uploading securely…</p>}
                  {proofStatus === 'success' && <p role="status" className="text-sm font-semibold text-emerald-700">Payment proof uploaded successfully.</p>}
                  {proofError && <p role="alert" className="text-sm text-red-700">{proofError}</p>}
                  <p className="text-xs leading-relaxed text-stone-600">Complete your {methodLabel} payment and upload the receipt before submitting your donation.</p>
                </div>
              )}
              <input tabIndex="-1" autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" value={form.website} onChange={(e)=>setForm({...form,website:e.target.value})}/>
              {donationReference && <p className="break-all text-xs text-stone-600">Saved donation reference: {donationReference}</p>}
              {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              <button disabled={status==='sending' || proofStatus==='uploading'} type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-buddhist-burgundy px-5 py-3.5 text-sm font-bold text-white transition hover:bg-red-900 disabled:cursor-wait disabled:opacity-60">{status==='sending'?'Submitting…':form.paymentMethod==='bank_transfer'?'Request bank transfer instructions':`I've paid with ${methodLabel} — Submit donation`} <ArrowRight size={16}/></button>
              {isDirect ? (
                <p className="break-words text-center text-xs leading-relaxed text-stone-600">Save your details, scan the QR code if you have not paid, then upload your existing receipt and submit your donation.</p>
              ) : (
                <p className="break-words text-center text-xs leading-relaxed text-stone-600">Click above to request the bank transfer instructions. We will email the ACH details so you can complete your donation.</p>
              )}
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
