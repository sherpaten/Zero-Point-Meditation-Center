import { createClient } from '@supabase/supabase-js';
import { createHmac } from 'node:crypto';

const allowedTypes = new Set(['event', 'service']);
const maxLengths = { name: 120, email: 254, phone: 40, place: 120, profession: 120, service: 160, date: 40, teacher: 160, externalEvent: 40 };
const siteUrl = 'https://www.zeropointmeditationcenter.org';

function clean(value, maxLength = 500) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function approvalToken(payload, secret) {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = createHmac('sha256', secret).update(encoded).digest('base64url');
  return encoded + '.' + signature;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const body = typeof req.body === 'string' ? (() => { try { return JSON.parse(req.body); } catch { return {}; } })() : (req.body || {});
  const intent = clean(body.intent, 20) || 'standard';
  if (!['standard', 'booking', 'inquiry'].includes(intent)) return res.status(400).json({ error: 'Invalid form type.' });
  const toEmail = intent === 'inquiry'
    ? 'info@zeropointmeditationcenter.org'
    : 'bookings@zeropointmeditationcenter.org';
  const fromEmail = process.env.BOOKING_FROM_EMAIL;

  // Programme interest is persisted independently of optional email delivery.
  const programmeInterestRequest = intent === 'standard' && clean(body.type, 20) === 'event' &&
    ['Free Monthly Community Meditation', '2027 Monthly Live Teaching Interest'].includes(clean(body.service, maxLengths.service));
  if ((!apiKey || !fromEmail) && !programmeInterestRequest) {
    return res.status(503).json({
      error: 'The booking form is being configured. Please contact the center directly for now.'
    });
  }

    // Honeypot: normal visitors leave this hidden field empty. Silently ignore bots that fill it.
  if (clean(body.website, 200)) return res.status(200).json({ ok: true, receiptSent: false });

  const type = clean(body.type, 20);
  const service = clean(body.service, maxLengths.service);
  const name = clean(body.name, maxLengths.name);
  const email = clean(body.email, maxLengths.email);
  const phone = clean(body.phone, maxLengths.phone);
  const place = clean(body.place, maxLengths.place);
  const profession = clean(body.profession, maxLengths.profession);
  const date = clean(body.date, maxLengths.date);
  const teacher = clean(body.teacher, maxLengths.teacher);
  const paymentPreference = clean(body.paymentPreference, 40);
  const externalEvent = clean(body.externalEvent, maxLengths.externalEvent);

  if (!allowedTypes.has(type) || !service || !name || !email || !phone || !place || !profession) {
    return res.status(400).json({ error: 'Please complete all required fields and try again.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  const monthlyClass = 'Free Monthly Community Meditation';
  const isMonthly = type === 'event' && service === monthlyClass;
  const isLiveInterest = type === 'event' && service === '2027 Monthly Live Teaching Interest';
  const isProgrammeInterest = (isMonthly || isLiveInterest) && intent === 'standard';
  if (isLiveInterest && (date || intent !== 'standard' || !['','not_applicable'].includes(paymentPreference))) return res.status(400).json({error: 'Register interest without a date or payment request.'});
  const legacyClasses = ['Free Morning Meditation', 'Free Weekend Community Classes', 'Free Meditation Class'];
  if (type === 'event' && legacyClasses.includes(service)) {
    return res.status(400).json({ error: 'Weekly meditation is reserved for members. Non-members can register interest in the free monthly community class.' });
  }
  const freeEventNames = new Set([monthlyClass, '2027 Monthly Live Teaching Interest', 'Free Event', 'Free Events']);
  const externalEventDetails = {
    'lam-rim': {
      title: 'The Three Principle Stages of the Buddhist Path: Lam Rim',
      dates: 'November 19, 24 and December 3 and 10, 2026',
      url: 'https://shop.thus.org/products/the-three-principle-stages-of-the-buddhist-path-lam-rim'
    },
    bardo: {
      title: 'Bardo, After-Life & Reincarnation with Gegye Yongyal Rinpoche',
      dates: 'November 20 and December 4, 11 and 18, 2026',
      url: 'https://shop.thus.org/products/bardo-after-life-reincarnation-with-gegye-yongyal-rinpoche'
    }
  };
  const selectedExternalEvent = type === 'event' && service === 'Free Events' ? externalEventDetails[externalEvent] : null;
  if (type === 'event' && service === 'Free Events' && !selectedExternalEvent) {
    return res.status(400).json({ error: 'Please choose one of the available event packages.' });
  }
  const requiresPaymentPreference = intent === 'booking' || (intent === 'standard' && (type === 'service' || !freeEventNames.has(service)));
  if (requiresPaymentPreference && paymentPreference !== 'zelle') {
    return res.status(400).json({ error: 'Please choose a payment preference.' });
  }

  const paymentLabel = !isProgrammeInterest && paymentPreference === 'zelle' ? 'Zelle (centre will email authorised payment instructions after confirming the booking)' : 'Not applicable — free event';

  const autoConfirmedFreeEvents = new Set(['Free Event']);
  const autoConfirm = type === 'event' && autoConfirmedFreeEvents.has(service);
  const externalEventLinkSent = Boolean(selectedExternalEvent);
  // January 2027 launch dates and Zoom links will be added once officially confirmed.
  const morningMeditationSessions = {};
  const morningMeditationSession = autoConfirm
    && ['Free Morning Meditation', 'Free Meditation Class', 'Free Weekend Community Classes'].includes(service)
    ? morningMeditationSessions[date]
    : null;
  if (isMonthly && date) {
    return res.status(400).json({ error: 'Monthly class dates have not been announced yet. Register interest without selecting a date.' });
  }

  // Store programme interest only; this does not grant membership or reserve a seat.
  const programme = type === 'event' && intent === 'standard' ? ({
    'Free Monthly Community Meditation':'public_meditation',
    '2027 Monthly Live Teaching Interest':'live_teaching'
  })[service] : null;
  if (programme) {
    const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) return res.status(503).json({error:'Registration storage unavailable. Please contact the center.'});
    try {
      const db = createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
      const consent = body.reminderConsent === true;
      const {error} = await db.from('participant_registrations').insert({
        full_name:name,email:email.toLowerCase(),programme,status:'interest',
        reminder_consent:consent,reminder_consent_at:consent ? new Date().toISOString() : null
      });
      // The reviewed unique programme/email index prevents duplicate interest records.
      // A duplicate is an indistinguishable acknowledgement: no consent overwrite or repeat email.
      if(error?.code === '23505') return res.status(200).json({ok:true,confirmed:false,externalEvent:false});
      if(error) throw error;
    } catch {
      return res.status(503).json({error:'Registration could not be saved. Please contact the center.'});
    }
  }
  if (programme && (!apiKey || !fromEmail)) {
    console.warn('Programme interest saved; email configuration unavailable');
    return res.status(200).json({ok:true,confirmed:false,externalEvent:false});
  }
  const requiresApproval = !isProgrammeInterest && !autoConfirm && !externalEventLinkSent && intent !== 'inquiry';
  const token = !requiresApproval ? '' : approvalToken({
    name, email, service, date: type === 'event' ? date : '',
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000
  }, apiKey);
  const approvalUrl = requiresApproval ? siteUrl + '/api/booking-approve?token=' + encodeURIComponent(token) : '';

  const notificationText = [
    autoConfirm ? 'New automatically confirmed free class registration' : intent === 'inquiry' ? 'New website service enquiry' : 'New website booking request',
    '',
    'Request type: ' + (intent === 'inquiry' ? 'General service enquiry — no payment requested' : 'Booking request'),
    'Booking status: ' + (isLiveInterest ? 'Live teaching interest received — dates and terms to be confirmed' : isMonthly ? 'Interest received — class dates and times to be confirmed' : externalEventLinkSent ? 'External registration link emailed — visitor must register with the organiser' : autoConfirm ? 'Confirmed automatically — no staff approval required' : intent === 'inquiry' ? 'Enquiry received — response required' : 'Awaiting center review'),
    '',
    'Type: ' + type,
    'Service or event: ' + service,
    ...(selectedExternalEvent ? ['Selected event package: ' + selectedExternalEvent.title, 'Package dates: ' + selectedExternalEvent.dates, 'Official registration link: ' + selectedExternalEvent.url] : []),
    'Teacher: ' + (teacher || 'Not specified'),
    'Requested date: ' + (date || 'Not specified'),
    'Name: ' + name,
    'Email: ' + email,
    'Phone: ' + phone,
    'Place / city / country: ' + place,
    'Profession: ' + profession,
    ...(intent === 'inquiry' ? ['Payment: Not applicable — enquiry only'] : ['Payment preference: ' + paymentLabel]),
    ...(morningMeditationSession ? [
      '',
      morningMeditationSession.language + ' Morning Meditation Zoom link: ' + morningMeditationSession.url,
      'Language: ' + morningMeditationSession.language,
      'Meeting ID: ' + morningMeditationSession.meetingId
    ] : []),
    '',
    externalEventLinkSent
      ? 'The visitor has been emailed the official external registration link. Their place is not reserved until they complete registration with the event organiser.'
      : autoConfirm
      ? 'The free class registration is already confirmed. No payment is required and no staff approval is needed.'
      : intent === 'inquiry'
        ? 'This is an information enquiry only. No booking or payment has been requested.'
        : isProgrammeInterest ? 'Review registration in Participant Management. Interest is not a confirmed reservation; no payment is collected.' : 'This is a booking request only. The booking is not confirmed and no payment has been collected.',
    '',
    ...(requiresApproval ? [
      'After checking availability and details, open this link to review and approve the booking:',
      approvalUrl,
      '',
      'The customer receives a final confirmation only after you approve it. The link expires in 7 days.'
    ] : [])
  ].join('\n');

  const receiptText = [
    'Hello ' + name + ',',
    '',
    intent === 'inquiry' ? 'Thank you for contacting Zero Point Meditation Center.' : 'Thank you for registering with Zero Point Meditation Center.',
    isLiveInterest ? 'Your interest in the 2027 monthly live teaching series has been received. Dates and joining details will be shared when confirmed.' : isMonthly
      ? 'Your interest in the free monthly community meditation class is recorded. The center will share confirmed dates, times and joining details once confirmed.'
      : externalEventLinkSent
      ? 'This is a multi-session event package. Please use the official organiser link below to complete your registration.'
      : autoConfirm
      ? 'Your registration for this free class is confirmed. You do not need to wait for another approval email.'
      : intent === 'inquiry'
        ? 'We have received your service enquiry and forwarded it to our information team.'
        : 'We have received your booking request and sent it to the bookings team for review.',
    '',
    'Service or event: ' + service,
    'Teacher: ' + (teacher || 'Not specified'),
    'Requested date: ' + (date || 'Not specified'),
    '',
    ...(isLiveInterest ? ['This is interest only, not a confirmed reservation. No payment has been collected.'] : isMonthly
      ? ['This is an interest registration, not a confirmed reservation. No payment is required.']
      : externalEventLinkSent
      ? ['Event package: ' + selectedExternalEvent.title, 'Session dates: ' + selectedExternalEvent.dates, 'Register through the official event organiser:', selectedExternalEvent.url, 'Your place is not reserved until you complete registration on the organiser website.']
      : autoConfirm
      ? [
          'No payment is required for this free class.',
          ...(morningMeditationSession ? [
            'Join the ' + morningMeditationSession.language + ' Morning Meditation on Zoom:',
            morningMeditationSession.url,
            'Language: ' + morningMeditationSession.language,
            'Meeting ID: ' + morningMeditationSession.meetingId,
            'Session time: 6:30–7:15 AM US Eastern Time.'
          ] : ['The center will share any additional session or joining details separately if needed.'])
        ]
      : intent === 'inquiry'
        ? ['This is an enquiry acknowledgement only. No payment is required or requested.', 'The information team will respond to your message.']
        : ['This email confirms receipt of your booking request only. Your booking is not confirmed yet, and no payment has been collected.', 'The bookings team will contact you after reviewing availability and next steps.']),
    '',
    'With regards,',
    'Zero Point Meditation Center'
  ].join('\n');

  try {
    const [notificationResponse, receiptResponse] = await Promise.all([
      fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: email,
          subject: (externalEventLinkSent ? 'Free event registration link: ' : autoConfirm ? 'Free class registration confirmed: ' : intent === 'inquiry' ? 'Website service enquiry: ' : 'Website booking request: ') + service,
          text: notificationText
        })
      }),
      fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: fromEmail,
          to: [email],
          subject: (externalEventLinkSent ? 'Your event registration link: ' : autoConfirm ? 'Your free class registration is confirmed: ' : intent === 'inquiry' ? 'We received your service enquiry: ' : 'We received your booking request: ') + service,
          text: receiptText
        })
      })
    ]);

    if (!notificationResponse.ok || !receiptResponse.ok) {
      console.error('Resend booking email failed:', {
        notificationStatus: notificationResponse.status,
        receiptStatus: receiptResponse.status
      });
      if (programme) return res.status(200).json({ok:true,confirmed:false,externalEvent:false});
      return res.status(502).json({
        error: 'We could not send all booking emails. Please contact the center before submitting again.'
      });
    }

    if (programme) return res.status(200).json({ok:true,confirmed:false,externalEvent:false});
    return res.status(200).json({ ok: true, receiptSent: true, confirmed: autoConfirm, externalEvent: externalEventLinkSent });
  } catch (error) {
    console.error('Booking email request failed');
    if (programme) return res.status(200).json({ok:true,confirmed:false,externalEvent:false});
    return res.status(502).json({ error: 'We could not send your enquiry right now. Please contact the center directly.' });
  }
}

