import test from 'node:test';
import assert from 'node:assert/strict';
import { parseReportRange, buildProgrammeReport } from '../server/programme-report.js';
import { programmeAnalytics, reportCsv } from '../src/lib/programmeAnalytics.js';

const adminId = '00000000-0000-0000-0000-000000000001';
const fixture = {
  admin_users: [{ user_id: adminId }],
  participant_registrations: [
    { programme: 'member_meditation', status: 'confirmed', reminder_consent: true, created_at: '2027-01-01T10:00:00Z' },
    { programme: 'member_meditation', status: 'cancelled', reminder_consent: false, created_at: '2027-01-31T23:59:59Z' },
    { programme: 'member_meditation', status: 'interest', reminder_consent: false, created_at: '2027-02-01T00:00:00Z' },
  ],
  programme_sessions: [
    { programme: 'member_meditation', starts_at: '2027-01-02T10:00:00Z', cancelled_at: null },
    { programme: 'member_meditation', starts_at: '2027-01-05T10:00:00Z', cancelled_at: '2027-01-04' },
  ],
  programme_attendance: [
    ...['attended','absent','excused'].map(status => ({ status, programme_sessions: { programme: 'member_meditation', starts_at: '2027-01-02T10:00:00Z', cancelled_at: null }, participant_registrations: { programme: 'member_meditation' } })),
    { status: 'attended', programme_sessions: { programme: 'member_meditation', starts_at: '2027-01-05T10:00:00Z', cancelled_at: '2027-01-04' }, participant_registrations: { programme: 'member_meditation' } },
    { status: 'attended', programme_sessions: { programme: 'member_meditation', starts_at: '2027-01-02T10:00:00Z', cancelled_at: null }, participant_registrations: { programme: 'live_teaching' } },
  ],
  members: [
    { id: adminId, status: 'active', created_at: '2027-01-01T00:00:00Z' },
    { id: 'member-1', status: 'active', created_at: '2027-01-01T00:00:00Z' },
    { id: 'member-2', status: 'pending', created_at: '2027-02-01T00:00:00Z' },
  ],
};

const get = (row, name) => name.split('.').reduce((o, k) => o?.[k], row);
const fakeDb = (failed = [], data = fixture) => ({
  from(table) {
    let rows = data[table].slice(), head, limit = Infinity;
    const filter = (name, pred) => { rows = rows.filter(row => pred(get(row, name))); return q; };
    const q = {
      select(_columns, options) { assert.equal(options.count, 'exact'); head = options.head; return q; },
      eq: (name, value) => filter(name, v => v === value),
      is: (name, value) => filter(name, v => v === value),
      gte: (name, value) => filter(name, v => new Date(v) >= new Date(value)),
      lt: (name, value) => filter(name, v => new Date(v) < new Date(value)),
      not: (name, op, value) => { assert.equal(op, 'in'); return filter(name, v => !value.slice(1,-1).split(',').includes(v)); },
      limit(n) { limit = n; return q; },
      then(resolve) { return Promise.resolve(failed.includes(table) ? { error: { message: 'Unavailable' }, count: null } : { data: head ? null : rows.slice(0, limit), count: rows.length, error: null }).then(resolve); },
    };
    return q;
  },
});

test('all-time range is unbounded; inclusive end becomes exclusive following midnight', () => {
  assert.deepEqual(parseReportRange(), { from: null, until: null, startDate: null, endDate: null });
  assert.equal(parseReportRange({ to: '2027-01-31' }).until, '2027-02-01T00:00:00.000Z');
});
test('invalid and reversed dates rejected', () => {
  for (const range of [{from:'2027-02-30'}, {from:['2027-01-01']}, {from:'2027-02-01',to:'2027-01-01'}, {to:'2027-1-1'}]) assert.throws(() => parseReportRange(range));
});
test('dated report counts exact totals, excludes cancelled sessions and administrators', async () => {
  const report = await buildProgrammeReport(fakeDb(), parseReportRange({ from:'2027-01-01',to:'2027-01-31' }));
  assert.deepEqual(report.metrics[0], { programme:'member_meditation', registrations:2, interest:0, confirmed:1, cancelled:1, consented:1 });
  assert.deepEqual(report.attendance[0], { programme:'member_meditation', scheduledSessions:1, attended:1, absent:1, excused:1, attendanceRate:0.5 });
  assert.equal(report.attendance[1].attendanceRate, null);
  assert.deepEqual(report.membership, { total:1,pending:0,active:1,suspended:0,expired:0 });
});
test('all-time report counts out-of-range records and preserves true zero', async () => {
  const report = await buildProgrammeReport(fakeDb(), parseReportRange());
  assert.equal(report.metrics[0].registrations, 3);
  assert.equal(report.metrics[1].registrations, 0);
  assert.equal(report.membership.total, 2);
});
test('unavailable source is null rather than false zero and other sections survive', async () => {
  const report = await buildProgrammeReport(fakeDb(['programme_attendance']), parseReportRange());
  assert.equal(report.attendance, null);
  assert.ok(report.metrics);
  assert.ok(report.membership);
});
test('partial administrator allowlist refuses membership report', async () => {
  const data = { ...fixture, admin_users: Array.from({length:201}, () => ({user_id:adminId})) };
  const report = await buildProgrammeReport(fakeDb([], data), parseReportRange());
  assert.equal(report.membership, null);
});
test('CSV contains aggregate-only values, unavailable and undefined attendance distinctions', async () => {
  const report = await buildProgrammeReport(fakeDb(['members']), parseReportRange());
  const csv = reportCsv(report);
  assert.match(csv, /"Member meditation","3","1","1","1","1"/);
  assert.match(csv, /"Unavailable"/);
  assert.match(csv, /"Not recorded"/);
  assert.doesNotMatch(csv, /00000000-0000-0000-0000-000000000001|member-1|@/);
});
test('existing pure aggregation excludes excused from denominator', () => {
  const result = programmeAnalytics([{ id:'p',programme:'live_teaching',status:'confirmed',reminder_consent:true }], [{participant_id:'p',status:'excused'}]);
  assert.equal(result[2].attendanceRate, null);
});


test('membership uses authenticated scoped client, not service role grant', async () => {
  const serviceDb = fakeDb(['members']);
  const report = await buildProgrammeReport(serviceDb, parseReportRange(), fakeDb());
  assert.equal(report.membership.total, 2);
  const noAuthenticatedClient = await buildProgrammeReport(serviceDb, parseReportRange(), null);
  assert.equal(noAuthenticatedClient.membership, null);
  assert.ok(noAuthenticatedClient.metrics);
});
