const PROGRAMMES = ['member_meditation', 'public_meditation', 'live_teaching'];
const MEMBER_STATUSES = ['pending', 'active', 'suspended', 'expired'];

function dateValue(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? date : null;
}

export function parseReportRange(query = {}) {
  const from = query.from === undefined || query.from === '' ? null : dateValue(query.from);
  const to = query.to === undefined || query.to === '' ? null : dateValue(query.to);
  if ((query.from !== undefined && query.from !== '' && !from) ||
      (query.to !== undefined && query.to !== '' && !to) || (from && to && from > to)) {
    throw new Error('Choose valid dates with the start on or before the end.');
  }
  const next = to && new Date(to.getTime() + 86400000);
  return { from: from?.toISOString() ?? null, until: next?.toISOString() ?? null,
    startDate: from ? query.from : null, endDate: to ? query.to : null };
}

function dateFilter(query, column, range) {
  if (range.from) query = query.gte(column, range.from);
  if (range.until) query = query.lt(column, range.until);
  return query;
}

async function exactCount(query) {
  const { count, error } = await query;
  if (error || !Number.isSafeInteger(count) || count < 0) throw new Error('Count unavailable');
  return count;
}

async function registrationReport(db, range) {
  return Promise.all(PROGRAMMES.map(async programme => {
    const base = () => dateFilter(db.from('participant_registrations')
      .select('id', { count: 'exact', head: true }).eq('programme', programme), 'created_at', range);
    const [registrations, interest, confirmed, cancelled, consented] = await Promise.all([
      exactCount(base()), exactCount(base().eq('status', 'interest')),
      exactCount(base().eq('status', 'confirmed')), exactCount(base().eq('status', 'cancelled')),
      exactCount(base().eq('reminder_consent', true)),
    ]);
    return { programme, registrations, interest, confirmed, cancelled, consented };
  }));
}

async function attendanceReport(db, range) {
  return Promise.all(PROGRAMMES.map(async programme => {
    const base = () => dateFilter(db.from('programme_attendance')
      .select('session_id,programme_sessions!inner(programme),participant_registrations!inner(programme)', { count: 'exact', head: true })
      .eq('programme_sessions.programme', programme)
      .eq('participant_registrations.programme', programme)
      .is('programme_sessions.cancelled_at', null), 'programme_sessions.starts_at', range);
    const sessions = dateFilter(db.from('programme_sessions').select('id', { count: 'exact', head: true })
      .eq('programme', programme).is('cancelled_at', null), 'starts_at', range);
    const [scheduledSessions, attended, absent, excused] = await Promise.all([
      exactCount(sessions), exactCount(base().eq('status', 'attended')),
      exactCount(base().eq('status', 'absent')), exactCount(base().eq('status', 'excused')),
    ]);
    return { programme, scheduledSessions, attended, absent, excused,
      attendanceRate: attended + absent ? attended / (attended + absent) : null };
  }));
}

async function membershipReport(db, range, membersDb) {
  // Membership access must use the authenticated administrator's RLS policy.
  if (!membersDb) throw new Error('Membership access unavailable');
  // Exclude administrator profiles, matching MembershipAdmin. Refuse partial allowlists.
  const { data, error, count } = await db.from('admin_users').select('user_id', { count: 'exact' }).limit(200);
  if (error || !Array.isArray(data) || count !== data.length ||
      data.some(row => !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(row.user_id))) {
    throw new Error('Administrator exclusion unavailable');
  }
  const ids = data.map(row => row.user_id);
  const base = () => {
    let q = membersDb.from('members').select('id', { count: 'exact', head: true });
    if (ids.length) q = q.not('id', 'in', '(' + ids.join(',') + ')');
    return dateFilter(q, 'created_at', range);
  };
  const results = await Promise.all([exactCount(base()), ...MEMBER_STATUSES.map(status => exactCount(base().eq('status', status)))]);
  return Object.fromEntries(['total', ...MEMBER_STATUSES].map((key, index) => [key, results[index]]));
}

export async function buildProgrammeReport(db, range, membersDb = db) {
  const results = await Promise.allSettled([
    registrationReport(db, range), attendanceReport(db, range), membershipReport(db, range, membersDb),
  ]);
  const [registrations, attendance, membership] = results.map(result => result.status === 'fulfilled' ? result.value : null);
  return { metrics: registrations, attendance, membership, range: { from: range.startDate, to: range.endDate },
    scope: range.startDate || range.endDate ? 'date_range' : 'all_time',
    generatedAt: new Date().toISOString() };
}
