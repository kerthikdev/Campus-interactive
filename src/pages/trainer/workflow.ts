// Shared UI rules mirror the server's decisions; the server remains authoritative.
export function localDateTime(value?:string){if(!value)return '';const d=new Date(value);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);}
export function assessmentPayload(form:FormData,requestKey:string){
 const title=String(form.get('title')||'').trim(),objective=String(form.get('objective')||'').trim(),instructions=String(form.get('instructions')||'').trim();
 if(title.length<2||objective.length<5||instructions.length<10)throw new Error('Enter a title, learning objective and clear assessment instructions.');
 const rubric=String(form.get('rubric')||'').split('\n').filter(line=>line.trim()).map(line=>{const pieces=line.split('|');if(pieces.length!==2)throw new Error('Each rubric line must be Criterion | points.');return {name:pieces[0].trim(),max_score:Number(pieces[1].trim())};});
 if(!rubric.length||rubric.length>12||rubric.some(c=>!c.name||!Number.isInteger(c.max_score)||c.max_score<1||c.max_score>100)||new Set(rubric.map(c=>c.name.toLowerCase())).size!==rubric.length||rubric.reduce((sum,c)=>sum+c.max_score,0)!==100)throw new Error('Use distinct rubric criteria with positive whole points totaling 100.');
 const opens=new Date(String(form.get('opens_at')||'')),due=new Date(String(form.get('due_at')||''));
 if(!Number.isFinite(opens.getTime())||!Number.isFinite(due.getTime())||due<=opens)throw new Error('Choose a deadline later than the opening time.');
 const attemptLimit=Number(form.get('attempt_limit')),passing=Number(form.get('passing_score'));
 if(!Number.isInteger(attemptLimit)||attemptLimit<1||attemptLimit>10||!Number.isInteger(passing)||passing<0||passing>100)throw new Error('Use 1–10 attempts and passing points between 0 and 100.');
 return {request_key:requestKey,title,kind:String(form.get('kind')),objective,instructions,opens_at:opens.toISOString(),due_at:due.toISOString(),attempt_limit:attemptLimit,late_policy:String(form.get('late_policy')),passing_score:passing,rubric,status:String(form.get('status')||'draft'),reason:String(form.get('reason')||'').trim()};
}
