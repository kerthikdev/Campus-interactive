import {apiFetch,readApiResponse} from './api';
export async function trainerPlanningApi(org:string,path:string,method='GET',body?:unknown,signal?:AbortSignal){
 const response=await apiFetch('/api/trainer/planning-ai'+path,{method,signal,headers:{'X-Organization-ID':org,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
 return readApiResponse(response);
}
export function classAgendaText(draft:any){return draft.agenda.map((item:any)=>`### ${item.title} · ${item.minutes} min\n${item.instructions}`).join('\n\n');}
export function applyWorkAIDraft(spec:any,result:any){
 if(result.kind!==spec.type||result.source.lessonId!==spec.lessonId||result.source.courseId!==spec.courseId||result.source.moduleId!==spec.moduleId||spec.batchIds.length!==1||result.batchId!==spec.batchIds[0])throw new Error('The selected batch or content changed. Generate a new draft for this selection.');
 const draft=result.draft;
 const milestones=draft.milestones.map((m:any,i:number)=>{const first=Date.parse(spec.opensAt),last=Date.parse(spec.dueAt);return {id:'ai_stage_'+(i+1),title:m.title,instructions:m.instructions,dueAt:Number.isFinite(first)&&Number.isFinite(last)&&last>first?new Date(first+(last-first)*(i+1)/draft.milestones.length).toISOString():'',dependsOn:i?['ai_stage_'+i]:[],required:true};});
 return {...spec,title:draft.title,topic:result.source.lessonTitle,description:draft.description,objectives:draft.objectives,instructions:draft.instructions,deliverables:draft.deliverables,acceptance:draft.acceptance,effortMinutes:draft.effortMinutes,milestones};
}
