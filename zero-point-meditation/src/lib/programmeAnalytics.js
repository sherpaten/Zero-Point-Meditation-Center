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
