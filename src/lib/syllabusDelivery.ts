import {workDefaults} from './workV6';
export function syllabusLessons(batch:any){
 const snapshot=batch.curriculum||{};
 const courses=snapshot.courses||[{id:batch.courseId||snapshot.id,title:batch.courseTitle||snapshot.title,modules:snapshot.modules||[]}];
 return courses.flatMap((c:any)=>c.modules.flatMap((m:any)=>m.lessons.map((l:any)=>({courseId:c.id,courseTitle:c.title,moduleId:m.id,moduleTitle:m.title,lessonId:l.id,lessonTitle:l.title}))));
}
export function commonSyllabus(batches:any[],ids:string[]){
 const selected=batches.filter(b=>ids.includes(b.id));
 if(!selected.length)return [];
 return syllabusLessons(selected[0]).filter((row:any)=>selected.every(b=>syllabusLessons(b).some((r:any)=>r.courseId===row.courseId&&r.moduleId===row.moduleId&&r.lessonId===row.lessonId)));
}
export function syllabusWorkUrl(batchId:string,row:any,type:string,sessionId=''){
 const tab=type==='task'?'tasks':type==='project'?'projects':'assessments';
 const params=new URLSearchParams({tab,builder:'new',lesson:row.lessonId});if(sessionId)params.set('class',sessionId);
 return '/trainer/batches/'+encodeURIComponent(batchId)+'?'+params;
}
export function syllabusContentWorkUrl(batchId:string,row:any,type:'assignment'|'task',itemId=''){
 const params=new URLSearchParams({tab:'curriculum',lesson:row.lessonId,type});
 if(itemId)params.set('item',itemId);else params.set('builder','new');
 return '/trainer/batches/'+encodeURIComponent(batchId)+'?'+params;
}
export function syllabusWorkSeed(batch:any,row:any,type='assignment',session?:any,clock=new Date()){
 const spec=workDefaults(batch.id,batch.timezone,type),release=new Date(Math.max(clock.getTime(),session?Date.parse(session.endsAt):0));
 const limit=Date.parse(batch.endsAt),days=type==='task'?2:type==='project'?14:7;
 const due=new Date(Math.min(limit,release.getTime()+days*86400000)),cutoff=new Date(Math.min(limit,due.getTime()+2*86400000));
 const verb=type==='task'?'Guided practice':type==='project'?'Practical project':'Scenario assignment';
 return {...spec,courseId:row.courseId,moduleId:row.moduleId,lessonId:row.lessonId,sessionId:session?.id||'',title:(verb+' · '+row.lessonTitle).slice(0,200),topic:row.lessonTitle.slice(0,200),description:`Apply ${row.lessonTitle} from ${row.courseTitle} → ${row.moduleTitle}.`,objectives:`Explain the key ideas in ${row.lessonTitle}, apply them in your own practice environment, and demonstrate the result with reproducible evidence.`,instructions:`## ${verb}: ${row.lessonTitle}\n\n1. Read the linked lesson and revisit the class examples.\n2. ${type==='project'?'Build a small, working solution that applies this topic to a realistic team requirement.':type==='task'?'Repeat one practical example in your own lab, then change one input and compare the result.':'Choose a realistic operational problem covered by this topic and explain how you would solve it.'}\n3. Record your steps, expected result and actual result. Explain one failure case and how you diagnosed it.\n4. Submit your evidence and a short explanation. Remove passwords, private keys and tokens.`,deliverables:['Reproducible steps and observed evidence','Short explanation of the result and one troubleshooting case'],acceptance:['Demonstrates the linked topic correctly','Evidence is reproducible and contains no credentials'],effortMinutes:type==='task'?25:type==='project'?180:60,milestones:type==='project'?[{id:'plan',title:'Plan the solution',instructions:'Explain the requirement, approach and validation plan for '+row.lessonTitle,dueAt:new Date(release.getTime()+(due.getTime()-release.getTime())/3).toISOString(),dependsOn:[],required:true},{id:'build',title:'Build and demonstrate',instructions:'Implement the solution in your own lab and record reproducible evidence.',dueAt:new Date(release.getTime()+2*(due.getTime()-release.getTime())/3).toISOString(),dependsOn:['plan'],required:true},{id:'validate',title:'Validate and explain',instructions:'Test the expected result, explain one failure case and document safe cleanup.',dueAt:due.toISOString(),dependsOn:['build'],required:true}]:[],opensAt:release.toISOString(),dueAt:due.toISOString(),cutoffAt:cutoff.toISOString()};
}
