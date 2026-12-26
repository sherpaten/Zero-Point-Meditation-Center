// Aggregate complete, authorized datasets only; never pass paginated samples.
export function programmeAnalytics(registrations, attendance) {
 const programmes=['member_meditation','public_meditation','live_teaching'];
 return programmes.map(programme=>{
  const rows=registrations.filter(r=>r.programme===programme);
  const ids=new Set(rows.map(r=>r.id));
  const visits=attendance.filter(a=>ids.has(a.participant_id));
  const attended=visits.filter(a=>a.status==='attended').length;
  const absent=visits.filter(a=>a.status==='absent').length;
  return {programme,registrations:rows.length,confirmed:rows.filter(r=>r.status==='confirmed').length,
   consented:rows.filter(r=>r.reminder_consent===true).length,attended,absent,
   attendanceRate:attended+absent ? attended/(attended+absent) : null};
 });
}


export const programmeLabels = {
  member_meditation: 'Member meditation',
  public_meditation: 'Public meditation',
  live_teaching: 'Live teaching',
};

export function reportCsv(report) {
  const rows = [
    ['ZPMC aggregate report', 'Generated UTC', report.generatedAt],
    ['Start date UTC', report.range.from || 'All time', 'End date UTC', report.range.to || 'All time'],
    ['Registration records by creation date; statuses reflect current state'],
    ['Programme', 'Registrations', 'Interest', 'Confirmed', 'Cancelled', 'Reminder consent'],
    ...(report.metrics ? report.metrics.map(r => [programmeLabels[r.programme], r.registrations, r.interest, r.confirmed, r.cancelled, r.consented]) : [['Unavailable']]),
    ['Attendance records by session date; cancelled sessions excluded'],
    ['Programme', 'Scheduled sessions', 'Attended', 'Absent', 'Excused', 'Attendance rate'],
    ...(report.attendance ? report.attendance.map(r => [programmeLabels[r.programme], r.scheduledSessions, r.attended, r.absent, r.excused, r.attendanceRate === null ? 'Not recorded' : (r.attendanceRate * 100).toFixed(1) + '%']) : [['Unavailable']]),
    ['Membership profiles by creation date; current status; administrators excluded'],
    ['Total', 'Active', 'Pending', 'Suspended', 'Expired'],
    ...(report.membership ? [[report.membership.total, report.membership.active, report.membership.pending, report.membership.suspended, report.membership.expired]] : [['Unavailable']]),
    ['Website and social analytics', 'Not connected'],
  ];
  return rows.map(row => row.map(value => '"' + String(value ?? '').replaceAll('"', '""') + '"').join(',')).join('\r\n') + '\r\n';
}
