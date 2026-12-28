import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';

const BUCKET = 'membership-payment-proofs';
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);
const allowedOrigins = new Set([
  'https://www.zeropointmeditationcenter.org',
  'https://zeropointmeditationcenter.org',
  'https://zero-point-meditation-center.vercel.app',
]);

const clean = (value, max) => typeof value === 'string' ? value.trim().slice(0,max) : '';
const validId = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
const plans = new Set(['yearly','benefactor','lifetime']);
const methods = new Set(['Zelle','Venmo']);

function isAllowedOrigin(origin) {
  return Boolean(origin) && (
    allowedOrigins.has(origin) ||
    /^https:\/\/zero-point-meditation-[a-z0-9-]+-tenzings-projects\.vercel\.app$/.test(origin)
  );
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  if (!isAllowedOrigin(req.headers.origin)) {
    return res.status(403).json({ error: 'Request origin is not allowed.' });
  }

  const body = typeof req.body === 'string'
    ? (() => { try { return JSON.parse(req.body); } catch { return {}; } })()
    : (req.body || {});
  const contentType = typeof body.contentType === 'string' ? body.contentType : '';
  const size = Number(body.size);

  const action = body.action || 'upload';
  if (!['start','upload','admin-receipt'].includes(action)) return res.status(400).json({error:'Unknown registration action.'});
  if (action === 'upload' && !MIME_TYPES.has(contentType)) {
    return res.status(400).json({ error: 'Upload a JPG, PNG, WebP, or PDF receipt.' });
  }
  if (action === 'upload' && (!Number.isFinite(size) || size <= 0 || size > MAX_FILE_SIZE)) {
    return res.status(400).json({ error: 'The payment proof must be smaller than 10 MB.' });
  }

  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error('Membership proof upload is missing server-side Supabase configuration.');
    return res.status(503).json({ error: 'Secure payment upload is not configured.' });
  }

  try {
    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    if (action === 'admin-receipt') {
      const token = req.headers.authorization?.match(/^Bearer (.+)$/i)?.[1];
      if (!token || !validId(body.attemptId)) return res.status(401).json({error:'Administrator login required.'});
      const {data: auth, error: authError} = await supabase.auth.getUser(token);
      if (authError || !auth?.user) return res.status(401).json({error:'Administrator login required.'});
      const {data: admin, error: adminError} = await supabase.from('admin_users').select('user_id').eq('user_id',auth.user.id).maybeSingle();
      if (adminError || !admin) return res.status(403).json({error:'Administrator access required.'});
      const {data: attempt, error: lookupError} = await supabase.from('membership_registration_attempts').select('proof_path').eq('id',body.attemptId).maybeSingle();
      if (lookupError || !attempt?.proof_path) return res.status(404).json({error:'No receipt upload has been recorded.'});
      const {data: receipt, error: receiptError} = await supabase.storage.from(BUCKET).createSignedUrl(attempt.proof_path,300);
      if (receiptError || !receipt?.signedUrl) return res.status(404).json({error:'Receipt not available yet. Contact the applicant.'});
      return res.status(200).json({url:receipt.signedUrl});
    }
    if (action === 'start') {
      const attempt = {
        id:body.attemptId, full_name:clean(body.name,120),email:clean(body.email,254).toLowerCase(),
        phone:clean(body.phone,40),country:clean(body.country,100),membership_plan:body.plan,payment_method:body.method,
      };
      if (!validId(attempt.id) || attempt.full_name.length<2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(attempt.email) ||
          !attempt.phone || !attempt.country || !plans.has(attempt.membership_plan) || !methods.has(attempt.payment_method)) {
        return res.status(400).json({error:'Enter your name, valid email, phone, and country before payment.'});
      }
      const {error: saveError} = await supabase.from('membership_registration_attempts').upsert(attempt,{onConflict:'id',ignoreDuplicates:true});
      if (saveError) throw saveError;
      const {data: saved,error: readError} = await supabase.from('membership_registration_attempts').select('id,full_name,email,phone,country,membership_plan,payment_method,completed_at').eq('id',attempt.id).maybeSingle();
      if (readError) throw readError;
      if (!saved || saved.completed_at || Object.keys(attempt).some(key=>attempt[key]!==saved[key])) return res.status(409).json({error:'This reference is no longer available. Please contact ZPMC before paying again.'});
      return res.status(200).json({attemptId:saved.id});
    }
    if (body.attemptId && !validId(body.attemptId)) return res.status(400).json({error:'Invalid application reference.'});
    const extension = ({
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
      'application/pdf': 'pdf',
    })[contentType];
    const path = `applications/${randomUUID()}.${extension}`;
    const { data, error } = await supabase.storage
      .from(BUCKET)
      .createSignedUploadUrl(path, { upsert: false });

    if (error) throw error;
    if (body.attemptId) {
      const {data: attempt, error: attemptError} = await supabase.from('membership_registration_attempts').update({proof_path:path})
        .eq('id',body.attemptId).eq('email',clean(body.email,254).toLowerCase()).is('completed_at',null).select('id').maybeSingle();
      if (attemptError) throw attemptError;
      if (!attempt) return res.status(409).json({error:'The application reference could not be matched. Please contact ZPMC.'});
    }
    return res.status(200).json({ path, token: data.token });
  } catch (error) {
    console.error('Could not create a signed membership proof upload URL:', error);
    return res.status(502).json({ error: 'Could not save your application or prepare the secure receipt upload. Please try again; do not repeat your payment.' });
  }
}
