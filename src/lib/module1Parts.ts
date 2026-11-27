import { splitGuideSections } from './guideSections';
export type StudyStep={number:string;title:string;content:string;minutes:number};
export type StudyPart={id:string;title:string;content:string;stage:string;steps:StudyStep[]};
const studyStages:Record<number,[number,string][]>= {
 1:[[6,'Start with the basics'],[10,'Build safer access'],[12,'Practise and troubleshoot']],
 2:[[4,'Start with the basics'],[12,'Work safely with files'],[14,'Practise and troubleshoot']],
 3:[[2,'Start with the basics'],[6,'Manage permissions and ownership'],[10,'Apply safer access'],[12,'Practise and troubleshoot']],
 4:[[3,'Start with the basics'],[11,'Inspect and manage processes'],[14,'Supervise production services'],[16,'Practise and troubleshoot']],
 5:[[2,'Start with the basics'],[7,'Manage system packages'],[10,'Manage application dependencies'],[13,'Build reproducible deployments'],[17,'Troubleshoot and practise']],
 6:[[2,'Start with storage basics'],[8,'Partition, format and mount'],[12,'Build resilient storage'],[15,'Monitor local and cloud storage'],[17,'Practise and troubleshoot']],
 7:[[4,'Start with network basics'],[8,'Configure interfaces and routing'],[13,'Protect network access'],[16,'Inspect traffic and cloud networks'],[18,'Practise and troubleshoot']],
 9:[[2,'Start with logging basics'],[6,'Query and retain journals'],[10,'Route and rotate logs'],[13,'Build observable applications'],[16,'Investigate and practise']],
 8:[[2,'Start with service basics'],[8,'Inspect and manage services'],[13,'Build and harden services'],[16,'Practise and troubleshoot']],
};
const studyStage=(moduleNumber:number,partNumber:number)=>studyStages[moduleNumber]?.find(([last])=>partNumber<=last)?.[1]??(moduleNumber===1?'Extend and review':moduleNumber<=3?'Review and check readiness':'Review and apply');
export function splitModule1Parts(content:string,moduleNumber=1):{introduction:string;parts:StudyPart[]}{
  const {introduction,sections}=splitGuideSections(content);
  return {introduction,parts:sections.map((section,index)=>{
    const lines=section.content.split('\n');let fenced=false;const starts:number[]=[];
    lines.forEach((line,i)=>{if(line.trim().startsWith('```'))fenced=!fenced;if(!fenced&&/^###\s+/.test(line))starts.push(i);});
    const groups=starts.length?starts.map((line,i)=>({title:lines[line].replace(/^###\s+/,'').replace(/\*\*/g,''),content:lines.slice(i===0?0:line,starts[i+1]??lines.length).join('\n')})):[{title:section.title,content:section.content}];
    return {id:`m${moduleNumber}-part-${index+1}`,title:section.title.replace(/^\d+\.\s*/,'').replace(/`/g,''),content:section.content,stage:studyStage(moduleNumber,index+1),steps:groups.map((step,stepIndex)=>({...step,number:`${index+1}.${stepIndex+1}`,title:step.title.replace(/^(?:\d+\.\d+\s+|\d+\.\s*)/,'').replace(/`/g,''),minutes:Math.max(1,Math.ceil(step.content.split(/\s+/).length/180))}))};
  })};
}
const positionKey=(userId:string,moduleNumber=1)=>`oriviancampus_module${moduleNumber}_position_${userId}`;
export function getModule1Position(userId:string,parts:StudyPart[],moduleNumber=1){
  try{const stored=JSON.parse(localStorage.getItem(positionKey(userId,moduleNumber))||'null');const part=parts.findIndex(item=>item.id===stored?.partId);const step=stored?.step;
    if(part>=0&&Number.isInteger(step)&&step>=0&&step<parts[part].steps.length)return {part,step};
  }catch{/* Invalid browser state starts at the beginning. */}
  return {part:0,step:0};
}
export function saveModule1Position(userId:string,partId:string,step:number,moduleNumber=1){localStorage.setItem(positionKey(userId,moduleNumber),JSON.stringify({partId,step}));}

export const subpartId=(part:StudyPart,step:number)=>`${part.id}-subpart-${step+1}`;
// Older whole-part checkpoints and completed guides retain their completion.
export function completedSubparts(parts:StudyPart[],saved:string[],guideComplete=false){
  const ids=new Set(saved);
  return new Set(parts.flatMap(part=>part.steps.flatMap((_,index)=>guideComplete||ids.has(part.id)||ids.has(subpartId(part,index))?[subpartId(part,index)]:[])));
}
export function subpartProgress(parts:StudyPart[],saved:string[],guideComplete=false){
 const checked=completedSubparts(parts,saved,guideComplete);
 const total=parts.reduce((sum,part)=>sum+part.steps.length,0);
 return {checked,total,done:checked.size,percent:total?Math.round(checked.size/total*100):0};
}
