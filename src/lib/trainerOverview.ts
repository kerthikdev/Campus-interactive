export function trainerOverview(directory: any, work: any, batchId = '', now = new Date(), timezone = 'UTC') {
  const inBatch = (row: any) => !batchId || row.batchId === batchId;
  const students = (directory?.students || []).filter(inBatch).filter((r: any) => r.enrollmentStatus === 'enrolled');
  const sessions = (directory?.sessions || []).filter(inBatch);
  const date = (value: string | Date) => new Date(value).toLocaleDateString('en-CA', {timeZone: timezone});
  const today = sessions.filter((r: any) => r.status !== 'canceled' && date(r.startsAt) === date(now)).sort((a: any, b: any) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const live = sessions.filter((r:any)=>r.status==='scheduled'&&Date.parse(r.startsAt)<=now.getTime()&&Date.parse(r.endsAt)>now.getTime());
  const upcoming = sessions.filter((r: any) => r.status === 'scheduled' && (Date.parse(r.startsAt) >= now.getTime() || live.includes(r))).sort((a: any, b: any) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const pending = (work?.attempts || []).filter(inBatch).filter((r: any) => ['received', 'under_review'].includes(r.status)).sort((a: any, b: any) => Date.parse(a.receivedAt) - Date.parse(b.receivedAt));
  return {students: new Set(students.map((r: any) => r.id)).size, enrollments: students.length, today, upcoming, live, pending,
    missingAttendance: sessions.filter((r: any) => r.status === 'completed' && r.missingAttendance > 0),
    followups: students.filter((r: any) => r.needsFollowup),
    items: (work?.items || []).filter((r: any) => !batchId || r.batchIds?.includes(batchId)),
    overdueWork: (work?.assignments || []).filter(inBatch).filter((r: any) => r.overdue)};
}
