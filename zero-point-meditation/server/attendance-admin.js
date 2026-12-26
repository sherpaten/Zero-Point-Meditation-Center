const PROGRAMMES = new Set(['member_meditation','public_meditation','live_teaching']);
const STATUSES = new Set(['attended','absent','excused']);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isId = value => typeof value === 'string' && UUID.test(value);
const invalid = (res, message) => res.status(400).json({error:message});

function isoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) return null;
  const d = new Date(value);
  return Number.isFinite(d.getTime()) && d.toISOString() === value ? value : null;
}
function pageIndex(value = '0') {
  if (typeof value !== 'string' || !/^\d{1,4}$/.test(value)) return null;
  return Number(value);
}
async function sessionFor(db,id) {
  const r = await db.from('programme_sessions').select('id,programme,title,starts_at,cancelled_at').eq('id',id).maybeSingle();
  if (r.error) throw Error('Session unavailable');
  return r.data;
}
async function registrationFor(db,id) {
  const r = await db.from('participant_registrations').select('id,programme,status,reminder_consent').eq('id',id).maybeSingle();
  if (r.error) throw Error('Participant unavailable');
  return r.data;
}

// The calling handler has already validated the Supabase JWT and administrator
// allowlist. No public routes or client DB privilege changes are needed.
export async function attendanceAdmin(req, res, db, adminId, now = new Date()) {
  if (req.method === 'GET') {
    const page = pageIndex(req.query?.page);
    if (page === null) return invalid(res,'Invalid page');
    const sessionId = req.query?.sessionId;
    if (sessionId === undefined) {
      const result = await db.from('programme_sessions').select('id,programme,title,starts_at,cancelled_at',{count:'exact'})
        .order('starts_at',{ascending:false}).order('id').range(page*30,page*30+29);
      if (result.error) throw Error('Sessions unavailable');
      return res.status(200).json({sessions:result.data || [],count:result.count});
    }
    if (!isId(sessionId)) return invalid(res,'Invalid session');
    const session = await sessionFor(db,sessionId);
    if (!session) return res.status(404).json({error:'Session not found'});
    // Show confirmed registrations for the same programme only. No public access
    // to emails; the attendance roster does not need to expose email addresses.
    const roster = await db.from('participant_registrations')
      .select('id,full_name,status,reminder_consent',{count:'exact'})
      .eq('programme',session.programme).eq('status','confirmed')
      .order('full_name').order('id').range(page*50,page*50+49);
    if (roster.error) throw Error('Roster unavailable');
    const ids=(roster.data || []).map(r=>r.id);
    if (!ids.length) return res.status(200).json({session,roster:[],count:roster.count});
    const [attendance,reminders] = await Promise.all([
      db.from('programme_attendance').select('participant_id,status,recorded_at').eq('session_id',sessionId).in('participant_id',ids),
      db.from('programme_reminders').select('participant_id,status,scheduled_at').eq('session_id',sessionId).in('participant_id',ids)
    ]);
    if (attendance.error || reminders.error) throw Error('Roster unavailable');
    const byAttendance=new Map((attendance.data || []).map(r=>[r.participant_id,r]));
    const byReminder=new Map((reminders.data || []).map(r=>[r.participant_id,r]));
    return res.status(200).json({session,count:roster.count,roster:(roster.data || []).map(r=>({...r,attendance:byAttendance.get(r.id) || null,reminder:byReminder.get(r.id) || null}))});
  }

  let body=req.body;
  if (typeof body==='string') {try {body=JSON.parse(body)} catch {return invalid(res,'Invalid action')}}
  if (!body || typeof body!=='object' || Array.isArray(body)) return invalid(res,'Invalid action');
  const {action, sessionId, participantId}=body;

  if (action==='create_session') {
    const title=typeof body.title==='string' ? body.title.trim() : '';
    const startsAt=isoDate(body.startsAt);
    if (!isId(sessionId) || !PROGRAMMES.has(body.programme) || !startsAt || !title || title.length>160) return invalid(res,'Invalid session details');
    const result=await db.from('programme_sessions').insert({id:sessionId,programme:body.programme,title,starts_at:startsAt}).select('id').maybeSingle();
    if (result.error?.code==='23505') return res.status(409).json({error:'Session identifier already exists. Refresh the session list.'});
    if (result.error || !result.data) throw Error('Session could not be created');
    return res.status(201).json({ok:true,id:result.data.id});
  }

  if (action==='withdraw_consent') {
    if (!isId(participantId)) return invalid(res,'Invalid participant');
    const withdrawn=await db.from('participant_registrations').update({reminder_consent:false}).eq('id',participantId).select('id').maybeSingle();
    if (withdrawn.error) throw Error('Consent could not be withdrawn');
    if (!withdrawn.data) return res.status(404).json({error:'Participant not found'});
    const cancelled=await db.from('programme_reminders').update({status:'cancelled'}).eq('participant_id',participantId).eq('status','pending');
    if (cancelled.error) return res.status(503).json({error:'Consent withdrawn, but pending jobs could not be cancelled. Retry withdrawal.'});
    return res.status(200).json({ok:true});
  }

  if (!['cancel_session','record_attendance','queue_reminder','cancel_reminder'].includes(action) || !isId(sessionId)) return invalid(res,'Invalid action or session');
  const session=await sessionFor(db,sessionId);
  if (!session) return res.status(404).json({error:'Session not found'});
  if (action==='cancel_session') {
    // Repeat-safe. Do not change already-sent or in-flight jobs.
    if (!session.cancelled_at) {
      const result=await db.from('programme_sessions').update({cancelled_at:now.toISOString()}).eq('id',sessionId).is('cancelled_at',null);
      if (result.error) throw Error('Session could not be cancelled');
    }
    const result=await db.from('programme_reminders').update({status:'cancelled'}).eq('session_id',sessionId).eq('status','pending');
    if (result.error) return res.status(503).json({error:'Session cancelled, but pending jobs could not be cancelled. Retry cancellation.'});
    return res.status(200).json({ok:true});
  }

  if (!isId(participantId)) return invalid(res,'Invalid participant');
  const participant=await registrationFor(db,participantId);
  if (!participant || participant.programme!==session.programme) return res.status(404).json({error:'Participant not found for this programme'});

  if (action==='cancel_reminder') {
    const result=await db.from('programme_reminders').update({status:'cancelled'}).eq('session_id',sessionId).eq('participant_id',participantId).eq('status','pending');
    if (result.error) throw Error('Reminder could not be cancelled');
    return res.status(200).json({ok:true});
  }
  if (session.cancelled_at || participant.status!=='confirmed') return res.status(409).json({error:'An active session and confirmed participant are required'});
  if (action==='record_attendance') {
    if (!STATUSES.has(body.status)) return invalid(res,'Invalid attendance status');
    if (new Date(session.starts_at)>now) return res.status(409).json({error:'Attendance cannot be recorded before the session starts'});
    const result=await db.from('programme_attendance').upsert({session_id:sessionId,participant_id:participantId,status:body.status,recorded_at:now.toISOString(),recorded_by:adminId},{onConflict:'session_id,participant_id'});
    if (result.error) throw Error('Attendance could not be recorded');
    return res.status(200).json({ok:true});
  }

  // Queue only. No actual messages are delivered. A future sender must atomically
  // claim and recheck both current consent and participant/session status.
  if (!participant.reminder_consent) return res.status(409).json({error:'Reminder consent is not recorded'});
  const scheduled=isoDate(body.scheduledAt);
  if (!scheduled || new Date(scheduled)<=now || new Date(scheduled)>=new Date(session.starts_at)) return invalid(res,'Choose a future reminder time before the session');
  // The unique composite key protects against duplicate queue entries. Never
  // overwrite sent, cancelled or failed jobs or silently reactivate consent.
  const result=await db.from('programme_reminders').insert({session_id:sessionId,participant_id:participantId,scheduled_at:scheduled,status:'pending'});
  if (result.error?.code==='23505') return res.status(409).json({error:'A reminder record already exists for this participant and session'});
  if (result.error) throw Error('Reminder could not be queued');
  return res.status(201).json({ok:true,deliveryEnabled:false});
}
