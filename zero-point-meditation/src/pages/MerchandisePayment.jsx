import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle, ShieldCheck, ShoppingBag, Lock, Truck } from 'lucide-react';
import { supabase } from '../lib/supabase';

const zelleQrValue = 'https://enroll.zellepay.com/qr-codes?data=eyJuYW1lIjoiWkVSTyBQT0lOVCBNRURJVEFUSU9OIENFTlRFUiBJTkMuIiwiYWN0aW9uIjoicGF5bWVudCIsInRva2VuIjoiNjQ2NDU2MDg0MyJ9';
const venmoQrValue = 'https://www.paypal.com/qrcodes/venmocs/8d15965a-442d-4d19-92bf-18bf625dc2a5?created=1797184252.416623';
const photos=import.meta.glob('../assets/Merchandise/*',{eager:true,query:'?url',import:'default'});
function orderItems(name){
 return String(name||'').split(';').map(line=>{
  const match=line.trim().match(/^(108-Bead Mala|Modern Art) #(\d+)\s*×\s*(\d+)$/i);
  if(!match)return {label:line.trim()};
  const n=Number(match[2]),base=match[1].toLowerCase()==='modern art'?'Modern Art':'108-Bead Malas';
  const stem=base+(n===1?'':' '+(n-1));
  const image=Object.entries(photos).find(([p])=>p.split('/').pop().replace(/\.[^.]+$/,'')===stem)?.[1];
  return {label:match[1]+' #'+n,quantity:match[3],image};
 });
}
const formatMoney = (amount,currency='USD') => currency+' '+Number(amount || 0).toFixed(2);

export default function MerchandisePayment() {
  const params = new URLSearchParams(window.location.search);
  const orderId = params.get('orderId') || '';
  const token = params.get('token') || '';
  const [order,setOrder] = useState(null);
  const [loading,setLoading] = useState(true);
  const [method,setMethod] = useState('Zelle');
  const [file,setFile] = useState(null);
  const [proofPath,setProofPath] = useState('');
  const [uploading,setUploading] = useState(false);
  const [submitting,setSubmitting] = useState(false);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      if (!orderId || !token) { setError('This private order link is incomplete. Please use the link in your ZPMC email.'); setLoading(false); return; }
      try {
        const response = await fetch('/api/merchandise?orderId='+encodeURIComponent(orderId)+'&token='+encodeURIComponent(token));
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Could not load this order.');
        if (active) setOrder(result.order);
      } catch (err) { if (active) setError(err.message); }
      finally { if (active) setLoading(false); }
    }
    load();
    return () => { active = false; };
  },[orderId,token]);

  async function uploadProof(nextFile) {
    setFile(nextFile || null); setProofPath(''); setError(''); setNotice('');
    if (!nextFile) return;
    if (!['image/jpeg','image/png','image/webp','application/pdf'].includes(nextFile.type)) { setError('Upload a JPG, PNG, WebP, or PDF receipt.'); return; }
    if (nextFile.size <= 0 || nextFile.size > 10*1024*1024) { setError('Payment proof must be no larger than 10 MB.'); return; }
    setUploading(true);
    try {
      const prepared = await fetch('/api/merchandise',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'upload_url',orderId,token,contentType:nextFile.type,size:nextFile.size})});
      const upload = await prepared.json();
      if (!prepared.ok) throw new Error(upload.error || 'Could not prepare secure upload.');
      if (!supabase) throw new Error('Secure upload is unavailable. Please contact ZPMC.');
      const {error:uploadError} = await supabase.storage.from('membership-payment-proofs').uploadToSignedUrl(upload.path,upload.token,nextFile,{contentType:nextFile.type,upsert:false});
      if (uploadError) throw uploadError;
      setProofPath(upload.path); setNotice('Payment proof uploaded securely.');
    } catch (err) { setError(err.message || 'Upload failed. Please try again.'); }
    finally { setUploading(false); }
  }

  async function submitProof(event) {
    event.preventDefault(); setSubmitting(true); setError('');
    try {
      const response = await fetch('/api/merchandise',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'submit_payment',orderId,token,paymentProofPath:proofPath,paymentMethod:method})});
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not submit payment proof.');
      setOrder(current => ({...current,status:'payment_submitted'}));
      setNotice('Your payment proof has been submitted. ZPMC will verify the payment and email your official receipt.');
    } catch (err) { setError(err.message || 'Could not submit payment proof.'); }
    finally { setSubmitting(false); }
  }

  return <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
    <Helmet><title>Merchandise Payment | Zero Point Meditation Center</title><meta name="robots" content="noindex,nofollow"/></Helmet>
    <header className="mb-7 text-center"><ShoppingBag className="mx-auto text-buddhist-gold" size={32}/><h1 className="mt-3 font-serif text-3xl font-semibold text-buddhist-burgundy">Your Merchandise Order</h1><p className="mt-2 text-sm text-stone-600">Track your order, review your total and complete payment securely.</p></header>
    {loading ? <p className="rounded-xl bg-white p-6 text-center">Loading your order…</p> : error && !order ? <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800">{error}</div> : order && <div className="space-y-6">
      <nav aria-label="Order progress" className="grid grid-cols-2 gap-3 sm:grid-cols-4 border-y border-amber-200 py-5">{['Order received','Total confirmed','Payment submitted','Payment verified'].map((label,i)=>{const step=({pending_confirmation:0,awaiting_payment:1,payment_submitted:2,paid:3,rejected:2})[order.status]??0;return <div key={label} aria-current={i===step?'step':undefined} className="flex items-center gap-2 text-sm"><span className={'flex h-8 w-8 shrink-0 items-center justify-center rounded-full '+(i<=step?'bg-buddhist-burgundy text-white':'bg-stone-200 text-stone-600')}>{i<step?<CheckCircle size={16}/>:i+1}</span><span>{label}</span></div>})}</nav>
      <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-8 shadow-sm">
        <div className="flex flex-wrap justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-widest text-amber-800">Order reference</p><p className="mt-1 break-all text-sm font-semibold">{order.id}</p></div><span className="h-fit rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold capitalize text-amber-900">{order.status.replaceAll('_',' ')}</span></div>
        <div className="mt-5 space-y-2 text-sm"><h2 className="font-serif text-2xl text-buddhist-burgundy">Order summary</h2>{orderItems(order.product_name).map((item,i)=><div key={i} className="flex items-center gap-4 border-b border-stone-100 py-3">{item.image?<img src={item.image} alt={item.label} className="h-24 w-24 rounded-lg bg-buddhist-bg object-contain"/>:<ShoppingBag size={32} className="text-buddhist-gold"/>}<div><p className="font-semibold">{item.label}</p><p className="text-stone-600">Quantity: {item.quantity||order.quantity}</p></div></div>)}<div className="flex justify-between gap-3"><span>Listed subtotal</span><strong>{order.listed_price || 'To confirm'}</strong></div><p><strong>Delivery to:</strong> {Object.values(order.delivery_address || {}).filter(Boolean).join(', ')}</p></div>
        {!order.total_amount && <div className="mt-5 space-y-3 rounded-xl bg-buddhist-card p-4 text-sm"><div className="flex justify-between"><span>Shipping</span><span>Awaiting confirmation</span></div><div className="flex justify-between border-t border-amber-200 pt-3 font-semibold"><span>Final total</span><span>To be confirmed</span></div></div>}
        {order.total_amount && <div className="mt-5 rounded-xl bg-amber-50 p-4"><div className="flex justify-between text-sm"><span>Items</span><strong>{formatMoney(order.item_amount,order.currency)}</strong></div><div className="mt-2 flex justify-between text-sm"><span>Shipping</span><strong>{formatMoney(order.shipping_amount,order.currency)}</strong></div><div className="mt-3 flex justify-between border-t border-amber-200 pt-3 text-lg font-bold text-buddhist-burgundy"><span>Total due</span><span>{formatMoney(order.total_amount,order.currency)}</span></div></div>}
      </section>
      {order.status === 'pending_confirmation' && <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-8"><h2 className="font-serif text-2xl text-buddhist-burgundy">Payment options</h2><p className="mt-2 text-sm text-stone-600">Available once your order total is confirmed.</p><div className="mt-4 grid gap-3 sm:grid-cols-2">{['Zelle','Venmo'].map(name=><div key={name} className="flex items-center gap-3 rounded-lg border border-stone-200 p-4"><span className={'rounded-md px-3 py-2 font-bold text-white '+(name==='Zelle'?'bg-purple-800':'bg-blue-700')}>{name}</span><span className="flex-1 text-sm">{name==='Zelle'?'Bank transfer':'QR or app payment'}</span><Lock size={17} aria-label="Locked pending confirmation"/></div>)}</div><button disabled className="mt-4 w-full rounded-lg bg-stone-200 py-3 text-sm font-semibold text-stone-600">Awaiting final total</button></section>}
      {order.status === 'pending_confirmation' && <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">ZPMC is checking availability and confirming the final item price and shipping. Please do not send payment yet. We will email you when the final amount is ready.</div>}
      {order.status === 'awaiting_payment' && <section className="rounded-2xl border border-purple-200 bg-white p-5 text-center shadow-sm">
        <div className="flex items-center justify-center gap-2 font-bold text-buddhist-burgundy"><ShieldCheck size={19}/> Pay the confirmed amount using {method}</div>
        <p className="mt-2 text-sm text-stone-600">Choose a payment method and enter the exact confirmed total shown above.</p>
        <label className="mt-4 block">Payment method <select value={method} disabled={uploading||submitting||Boolean(proofPath)} onChange={e=>setMethod(e.target.value)} className="rounded-lg border p-2"><option>Zelle</option><option>Venmo</option></select></label>
        <div className="mx-auto mt-4 inline-flex rounded-xl border bg-white p-3"><QRCodeSVG value={method==='Venmo'?venmoQrValue:zelleQrValue} size={250} level="H" includeMargin/></div>
        <p className="mt-3 text-sm font-semibold">Recipient: {method==='Venmo'?'@Mimilama':'ZERO POINT MEDITATION CENTER INC.'}</p>
        <p className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-left text-xs leading-relaxed text-amber-950">Before sending, confirm the recipient matches the name shown above. If the details differ, do not proceed.</p>
        {method==='Venmo' && <a href="https://account.venmo.com/u/Mimilama" target="_blank" rel="noopener noreferrer" className="mt-4 inline-block rounded-lg bg-buddhist-burgundy px-5 py-3 text-white">Open Venmo profile</a>}
        <form onSubmit={submitProof} className="mt-6 space-y-3 border-t pt-5 text-left">
          <label className="block text-sm font-semibold">Upload your {method} payment confirmation (JPG, PNG, WebP or PDF · max 10 MB)
            <input required type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={e=>uploadProof(e.target.files?.[0])} className="mt-2 block w-full text-sm"/>
          </label>
          {file && <p className="text-xs text-stone-500">{file.name}</p>}
          {uploading && <p role="status" className="text-sm text-stone-600">Uploading securely…</p>}
          {notice && <p role="status" className="text-sm text-emerald-700">{notice}</p>}
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button type="submit" disabled={!proofPath || uploading || submitting} className="w-full rounded-xl bg-buddhist-burgundy px-5 py-3 font-bold text-white disabled:opacity-50">{submitting?'Submitting…':'Submit payment proof'}</button>
          <p className="text-xs text-stone-500">Submitting proof does not automatically mark the order as paid. ZPMC will independently verify the funds before issuing your receipt.</p>
        </form>
      </section>}
      {order.status === 'payment_submitted' && <div className="rounded-xl border border-blue-200 bg-blue-50 p-5 text-sm text-blue-950"><CheckCircle className="mb-2" size={22}/>Your payment proof has been received. ZPMC will verify the payment and email your official merchandise purchase receipt.</div>}
      {order.status === 'paid' && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900"><CheckCircle className="mb-2" size={22}/>Your payment has been verified. Your official receipt has been issued. Fulfillment status: {(order.fulfillment_status||'pending').replaceAll('_',' ')}{order.tracking_number ? ' · Tracking: '+order.tracking_number : ''}.</div>}
      {order.status === 'rejected' && <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-900">ZPMC could not verify the submitted payment. Please contact the centre before sending another payment.</div>}
      {notice && order.status !== 'awaiting_payment' && <p role="status" className="text-sm text-emerald-700">{notice}</p>}
      {error && order.status === 'awaiting_payment' && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <p className="pt-2 text-center text-xs text-stone-500">Please review the <a href="/merchandise-policy" target="_blank" rel="noopener noreferrer" className="font-semibold text-buddhist-burgundy underline">ZPMC Merchandise Policy</a> for order, payment, cancellation, refund and delivery terms.</p>
    </div>}
  </main>;
}
