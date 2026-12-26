import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, CalendarDays, CreditCard, ShieldCheck, CheckCircle2, LoaderCircle } from 'lucide-react';
import MembershipPrompt from './MembershipPrompt.jsx';

// Dates are not confirmed. The public form collects interest only for the monthly class.
const monthlyClass = 'Free Monthly Community Meditation';
const legacyClasses = ['Free Morning Meditation', 'Free Meditation Class', 'Free Weekend Community Classes'];
function sessionsFor() { return []; }

const availableServices = [
  'Meditation & Mindfulness',
  'Meditation & Buddhist Practices',
  'Prayers & Spiritual Guidance',
  'Emotional Well-being',
  'Community Gatherings',
  'Counselling Information',
];

const fieldClass = 'mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-stone-900 outline-none focus:border-amber-700 focus:ring-2 focus:ring-amber-700/20';

export default function BookingModal({ open, onClose, initialType = 'event', initialService = '', initialTeacher = '', fixedSelection = false, workflow = 'standard', showMembershipPrompt = false }) {
  const [type, setType] = useState(initialType);
  const [service, setService] = useState(initialService || monthlyClass);
  const [externalEvent, setExternalEvent] = useState('lam-rim');
  const [teacher, setTeacher] = useState(initialTeacher);
  const [date, setDate] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '', place: '', profession: '' });
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [paymentPreference, setPaymentPreference] = useState('zelle');
  const [reminderConsent, setReminderConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [membershipPromptOpen, setMembershipPromptOpen] = useState(false);
  const [membershipPrefill, setMembershipPrefill] = useState({ full_name: '', email: '', phone: '' });

  useEffect(() => {
    if (open) {
      setType(initialType);
      const nextService = initialService || (initialType === 'event' ? monthlyClass : 'Meditation & Mindfulness');
      setService(nextService);
      setExternalEvent('lam-rim');
      setTeacher(initialTeacher);
      setDate(sessionsFor(nextService)[0]?.value || '');
      setMessage('');
      setPaymentPreference('zelle');
      setReminderConsent(false);
      setWebsite('');
    }
  }, [open, initialType, initialService, initialTeacher]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (event) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const isLiveInterest = type === 'event' && service === '2027 Monthly Live Teaching Interest';
  const freeEventNames = [...legacyClasses, monthlyClass, '2027 Monthly Live Teaching Interest', 'Free Event', 'Free Events'];
  const isMonthly = type === 'event' && service === monthlyClass;
  const isExternalEvent = type === 'event' && service === 'Free Events';
  const isFree = type === 'event' && freeEventNames.includes(service);
  const serviceWorkflow = workflow === 'booking' || workflow === 'inquiry';
  const showPayment = workflow === 'booking' || (workflow === 'standard' && !isFree);
  const dateSessions = sessionsFor(service);
  const requiresDate = type === 'event' && legacyClasses.includes(service);
  const hasAvailableDate = !requiresDate || dateSessions.length > 0;
  function update(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  }
  async function submit(event) {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'booking_form_submit_attempt', {
        service_name: service,
        booking_type: type,
        form_location: 'booking_modal',
        payment_preference: isFree ? 'not_applicable' : paymentPreference
      });
    }
    try {
      const response = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: serviceWorkflow ? 'service' : type,
          intent: workflow,
          service,
          externalEvent: isExternalEvent ? externalEvent : '',
          date: type === 'event' && legacyClasses.includes(service) ? date : '',
          teacher: type === 'service' ? teacher : '',
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          place: form.place.trim(),
          profession: form.profession.trim(),
          paymentPreference: showPayment ? paymentPreference : 'not_applicable',
          reminderConsent: reminderConsent && type === 'event' && workflow === 'standard' && [monthlyClass, '2027 Monthly Live Teaching Interest'].includes(service),
          website
        })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'We could not send your request right now.');
      if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
        window.gtag('event', 'booking_enquiry_submitted', {
          service_name: service,
          booking_type: type,
          form_location: 'booking_modal',
          payment_preference: showPayment ? paymentPreference : 'not_applicable'
        });
      }
      setMessage(workflow === 'inquiry'
        ? 'Thank you — your enquiry has been sent to the information team. A confirmation email has been sent to your address. The team will contact you with further details.'
        : isExternalEvent && result.externalEvent
          ? 'Thank you — we have emailed you the official registration link and event dates. Please complete your registration through the event organiser.'
        : isFree && result.confirmed
        ? `Your registration for ${service} is confirmed! No payment is required. The Zoom link and meeting ID for your selected session have been sent to your email.`
        : isLiveInterest
          ? 'Thank you — your live teaching interest has been received. ZPMC will share confirmed details. No payment has been collected.'
        : isMonthly
          ? 'Thank you — your interest in the free monthly community class has been received. ZPMC will contact you with the confirmed dates and joining details. No payment is required.'
          : isFree
          ? `Thank you — your registration for ${service} has been sent. Please check your email for confirmation details.`
          : type === 'event'
            ? 'Thank you — your event registration request has been sent. The center will contact you to confirm your place and share any relevant details. No payment is collected through this form.'
            : 'Thank you — your enquiry has been sent to Zero Point Meditation Center. The team will contact you to confirm availability, pricing, and next steps. Please wait for confirmation before making any payment.');
      if (showMembershipPrompt && workflow !== 'inquiry') {
        setMembershipPrefill({ full_name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() });
        setMembershipPromptOpen(true);
      }
      setForm({ name: '', email: '', phone: '', place: '', profession: '' });
      setWebsite('');
      setReminderConsent(false);
    } catch (error) {
      setMessage(error.message || 'We could not send your enquiry. Please try again or contact the center directly.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-stone-950/70 p-3 backdrop-blur-sm sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="booking-modal-title" className="my-auto max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
        <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-stone-200 bg-white px-5 py-4 sm:px-7">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-700">Zero Point Meditation Center</p>
            <h2 id="booking-modal-title" className="mt-1 font-serif text-2xl font-bold text-buddhist-burgundy">{workflow === 'inquiry' ? 'Enquire about a service' : workflow === 'booking' ? 'Book this service' : 'Book a service or event'}</h2>
            <p className="mt-1 text-sm text-stone-600">{workflow === 'inquiry' ? 'Send a question to our information team. No payment details are required.' : 'Complete this form without leaving our website.'}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close booking form" className="rounded-full p-2 text-stone-600 hover:bg-stone-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-700"><X size={22}/></button>
        </header>
        <form onSubmit={submit} className="space-y-5 p-5 sm:p-7">
          <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
            <label htmlFor="booking-website">Leave this field empty</label>
            <input id="booking-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={event => setWebsite(event.target.value)} />
          </div>
          {serviceWorkflow ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-800">{workflow === 'booking' ? 'Service selected for booking' : 'Service selected for enquiry'}</p>
              <p className="mt-1 font-semibold text-buddhist-burgundy">{service}</p>
            </div>
          ) : fixedSelection ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-800">{type === 'event' ? 'Selected event or class' : 'Selected teacher service'}</p>
              <p className="mt-1 font-semibold text-buddhist-burgundy">{service}</p>
              {teacher && <p className="mt-1 text-sm text-stone-700">Teacher: {teacher}</p>}
            </div>
          ) : (
            <div className="space-y-4 rounded-2xl border border-stone-200 bg-stone-50 p-4">
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-800">Step 1</p>
                <label htmlFor="booking-type" className="text-sm font-semibold text-stone-800">What would you like to book?</label>
                <select id="booking-type" value={type} onChange={event => { const nextType=event.target.value; const nextService=nextType==='event'?monthlyClass:'Meditation & Mindfulness'; setType(nextType); setService(nextService); setReminderConsent(false); setDate(sessionsFor(nextService)[0]?.value||''); setMessage(''); }} className={fieldClass}>
                  <option value="event">Event / class</option><option value="service">Service / appointment</option>
                </select>
              </div>
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-800">Step 2</p>
                <label htmlFor="booking-service" className="text-sm font-semibold text-stone-800">{type === 'event' ? 'Choose an event or class' : 'Choose a service'}</label>
                <select id="booking-service" value={service} onChange={event => { setService(event.target.value); setReminderConsent(false); setDate(sessionsFor(event.target.value)[0]?.value||''); setMessage(''); }} className={fieldClass}>
                  {type === 'event' ? <>
                    <option value={monthlyClass}>Free monthly community class (non-members)</option>
                    <option value="2027 Monthly Live Teaching Interest">Monthly live teaching interest</option>
                    <option value="Free Events">Paid event</option>
                    <option>Other</option>
                  </> : <>
                    <optgroup label="Meditation & wellbeing">{availableServices.slice(0, 2).concat(availableServices[3]).map(item => <option key={item} value={item}>{item}</option>)}</optgroup>
                    <optgroup label="Guidance & community">{availableServices.slice(2, 3).concat(availableServices.slice(4)).map(item => <option key={item} value={item}>{item}</option>)}</optgroup>
                  </>}
                </select>
              </div>
            </div>
          )}
          {isExternalEvent && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-stone-700">
            <p className="font-semibold text-buddhist-burgundy">Choose an event package</p>
            <select value={externalEvent} onChange={event => setExternalEvent(event.target.value)} className={fieldClass}>
              <option value="lam-rim">The Three Principle Stages of the Buddhist Path: Lam Rim</option>
              <option value="bardo">Bardo, After-Life & Reincarnation with Gegye Yongyal Rinpoche</option>
            </select>
            <p className="mt-2">Each option is a multi-session package. We will email you the official registration link and all session dates.</p>
          </div>}
          {isMonthly && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-stone-700"><p className="flex items-center gap-2 font-semibold text-buddhist-burgundy"><CalendarDays size={17}/> Free monthly class for non-members</p><p className="mt-1">Two online classes per month, in Nepali and English, beginning January 2027. Register your interest and ZPMC will share the confirmed dates, times and joining details. No payment is required.</p></div>}
          {isLiveInterest && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-stone-700"><p className="font-semibold text-buddhist-burgundy">Monthly live discussion &amp; teaching</p><p className="mt-1">January–June 2027. Interest only; dates, speakers and joining details will be confirmed by ZPMC. No payment is collected.</p></div>}
          {requiresDate && <div className="rounded-xl bg-amber-50 p-4 text-sm text-stone-700">
            <p className="flex items-center gap-2 font-semibold text-buddhist-burgundy"><CalendarDays size={17}/> Members’ weekly sessions</p>
            <p className="mt-1">Weekly classes are reserved for members: Saturday in Nepali and Sunday in English, 6:30–7:15 AM Eastern Time. Public class registration is for the free monthly session.</p>
            {dateSessions.length ? <>
              <label htmlFor="booking-date" className="mt-3 block font-semibold">Choose a date</label>
              <select id="booking-date" value={date} onChange={event => setDate(event.target.value)} className={fieldClass} required>{dateSessions.map(session => <option key={session.value} value={session.value}>{session.label}</option>)}</select>
            </> : <p className="mt-3 font-semibold text-amber-900">January 2027 launch dates are coming soon. Registration will open after the exact starting dates are announced.</p>}
          </div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="booking-name" className="text-sm font-semibold text-stone-800">Full name *</label><input id="booking-name" className={fieldClass} name="name" autoComplete="name" value={form.name} onChange={update} maxLength={120} required /></div>
            <div><label htmlFor="booking-email" className="text-sm font-semibold text-stone-800">Email address *</label><input id="booking-email" className={fieldClass} name="email" type="email" autoComplete="email" value={form.email} onChange={update} maxLength={254} required /></div>
            <div><label htmlFor="booking-phone" className="text-sm font-semibold text-stone-800">Phone number *</label><input id="booking-phone" className={fieldClass} name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={update} maxLength={40} required /></div>
            <div><label htmlFor="booking-place" className="text-sm font-semibold text-stone-800">Place / city / country *</label><input id="booking-place" className={fieldClass} name="place" autoComplete="address-level2" value={form.place} onChange={update} maxLength={120} required /></div>
            <div className="sm:col-span-2"><label htmlFor="booking-profession" className="text-sm font-semibold text-stone-800">Profession *</label><input id="booking-profession" className={fieldClass} name="profession" autoComplete="organization-title" value={form.profession} onChange={update} maxLength={120} required /></div>
          </div>
          {type === 'event' && workflow === 'standard' && [monthlyClass, '2027 Monthly Live Teaching Interest'].includes(service) && <label className="flex items-start gap-2 text-sm text-stone-700"><input type="checkbox" checked={reminderConsent} onChange={e=>setReminderConsent(e.target.checked)} className="mt-1 accent-amber-800"/> I agree to receive optional email reminders about this programme. Registration does not require consent.</label>}
          {showPayment && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-stone-700 space-y-3">
            <p className="flex items-center gap-2 font-semibold text-buddhist-burgundy"><CreditCard size={17}/> Payment preference</p>
            <p>The center will review your request and confirm availability and the final amount. If payment is required, the team will email you the authorised Zelle details. Please do not pay before receiving that email.</p>
            <fieldset className="space-y-2">
              <legend className="font-semibold text-stone-800">How would you prefer to pay?</legend>
              <label className="flex items-start gap-2 rounded-lg border border-amber-200 bg-white p-3">
                <input type="radio" name="paymentPreference" value="zelle" checked={paymentPreference === 'zelle'} onChange={() => setPaymentPreference('zelle')} className="mt-1 accent-amber-800" />
                <span><span className="block font-semibold text-stone-900">Zelle</span><span className="block text-xs text-stone-600">Zelle payment instructions will be emailed after the center confirms the booking and amount.</span></span>
              </label>

            </fieldset>
          </div>}
          {message && <p role="status" className={(message.startsWith('Thank you') || message.startsWith('Your registration')) ? 'rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm leading-6 text-emerald-950' : 'rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950'}>{(message.startsWith('Thank you') || message.startsWith('Your registration')) && <CheckCircle2 size={17} className="inline mr-2" />}{message}</p>}
          {(message.startsWith('Thank you') || message.startsWith('Your registration')) && <a href="https://wa.me/16464560843" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-600 px-5 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-50">Questions? Contact us on WhatsApp</a>}
          <button type="submit" disabled={submitting || !hasAvailableDate} className="flex w-full items-center justify-center gap-2 rounded-xl bg-buddhist-burgundy px-5 py-3.5 font-semibold text-white transition hover:bg-buddhist-burgundy-hover disabled:cursor-wait disabled:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700">{submitting && <LoaderCircle size={18} className="animate-spin" />}{submitting ? 'Sending…' : workflow === 'inquiry' ? 'Send enquiry' : workflow === 'booking' ? 'Send booking request' : (isMonthly || isLiveInterest) ? 'Register interest' : isFree ? 'Register for free session' : type === 'service' ? 'Send booking enquiry' : 'Send event enquiry'}</button>
          <p className="flex items-start gap-2 text-xs leading-5 text-stone-500"><ShieldCheck size={15} className="mt-0.5 shrink-0"/> {workflow === 'inquiry' ? 'Your enquiry will be sent to the information team. No payment method or payment is required.' : isExternalEvent ? 'We will email the official external registration link. Your place is not reserved until you complete registration with the event organiser.' : isLiveInterest ? 'Interest only, not a confirmed reservation. No payment is collected.' : isMonthly ? 'This is an interest registration, not a confirmed reservation. No payment is needed. ZPMC will contact you with the confirmed session details.' : isFree ? 'No payment is required for a free event.' : 'Your booking request will be sent to the bookings team. It is not confirmed until the center reviews and approves it. Do not pay before receiving authorised instructions.'}</p>
        </form>
      </section>
      {typeof document !== 'undefined' && createPortal(
        <MembershipPrompt
          open={membershipPromptOpen}
          onClose={() => setMembershipPromptOpen(false)}
          initialName={membershipPrefill.full_name}
          initialEmail={membershipPrefill.email}
          initialPhone={membershipPrefill.phone}
        />,
        document.body
      )}
    </div>
  );
}
