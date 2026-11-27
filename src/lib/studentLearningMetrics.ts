// Current work and legacy evaluation history stay separate; zero is a valid result.
export function studentLearningMetrics(data:any){
 const metrics=data.learningMetrics??data.workV6?.metrics??{};const sessions=data.sessions??[];
 return {publishedResults:metrics.publishedResults??0,legacyPublishedResults:metrics.legacyPublishedResults??(data.assessments??[]).reduce((n:number,a:any)=>n+(a.attempts??[]).filter((r:any)=>r.status==='published').length,0),missing:metrics.missing??0,requiredRemaining:metrics.requiredRemaining??0,revisions:metrics.revisions??0,attendedClasses:metrics.attendedClasses??sessions.filter((s:any)=>s.status==='completed'&&['present','late'].includes(s.attendance)).length,excusedClasses:metrics.excusedClasses??sessions.filter((s:any)=>s.status==='completed'&&s.attendance==='excused').length};
}
