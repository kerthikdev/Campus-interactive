import {Link} from 'react-router-dom';
import React,{useState} from 'react';
import {CalendarDays} from 'lucide-react';
import {Button} from '../../components/ui/Button';
import {toggleTaughtChapter,type CompletedTeaching} from '../../lib/nextClassPlan';
import {useTrainer,useTrainerData,trainerApi,LoadState,when} from './shared';
import './nextClassPlanner.css';
export function TeachingCompletionChecklist({rows,completed,change,disabled=false}:{rows:any[];completed:CompletedTeaching;change:(value:CompletedTeaching)=>void;disabled?:boolean}){
 return <fieldset className="teaching-completion" disabled={disabled}><legend>Content taught up to today</legend><p>Check whole lessons or individual guide chapters. Unchecked content remains to be taught.</p>{rows.map(row=>{
 const parts=completed[row.lessonId],whole=parts!==undefined&&(!parts.length||parts.length===row.chapters.length);
 return <details key={row.lessonId}><summary><span>{row.moduleTitle} · {row.lessonTitle}</span><small>{whole?'Completed':parts?.length?parts.length+' chapters completed':'To teach'}</small></summary><label><input type="checkbox" checked={whole} onChange={e=>{const next={...completed};if(e.target.checked)next[row.lessonId]=[];else delete next[row.lessonId];change(next);}}/><strong>Whole lesson completed</strong></label>{row.chapters.map((chapter:any)=><label key={chapter.number}><input type="checkbox" checked={parts!==undefined&&(!parts.length||parts.includes(chapter.number))} onChange={e=>change(toggleTaughtChapter(completed,row.lessonId,chapter.number,row.chapters.length,e.target.checked))}/><span>{chapter.title}</span></label>)}</details>;
 })}</fieldset>;
}
export function NextClassPlanner({batch,refresh}:{batch:any;refresh:()=>void}){
 const state=useTrainerData('/batches/'+batch.id+'/teaching-plan'),[notice,setNotice]=useState(''),[error,setError]=useState('');
 if(batch.permissions&&!batch.permissions.includes('session.schedule'))return null;
 return <section className="mp-panel next-class-planner"><header><span className="tp-kicker">Completion → next class</span><h2>Plan the next class</h2><p>Mark the content you’ve already taught. Review the next unfinished chapter or lesson and save your <strong>6–7 PM</strong> teaching defaults. Schedule classes in the AI Planner.</p></header><LoadState state={state}/>{error&&<p role="alert" className="work-error">{error}</p>}{notice&&<p role="status" className="tp-notice">{notice}</p>}{state.data&&<NextClassEditor key={batch.id+':'+state.data.revision} batch={batch} data={state.data} feedback={(message,error=false)=>{setNotice(error?'':message);setError(error?message:'');}} refresh={()=>{state.refresh();refresh();}}/>}</section>;
}
function NextClassEditor({batch,data,refresh,feedback}:{batch:any;data:any;refresh:()=>void;feedback:(message:string,error?:boolean)=>void}){
 const org=useTrainer(),[completed,setCompleted]=useState<CompletedTeaching>(data.completed),[days,setDays]=useState<number[]>(data.weekdays),[meeting,setMeeting]=useState(data.meetingDetails),[dirty,setDirty]=useState(false),[busy,setBusy]=useState(false);
 const closed=['completed','canceled'].includes(batch.status),proposal=data.proposal;
 const changed=()=>{setDirty(true);feedback('');};
 const save=async()=>{if(busy)return;setBusy(true);feedback('');try{
  await trainerApi(org.id,'/batches/'+batch.id+'/teaching-plan','PUT',{revision:data.revision,completed,weekdays:days,meetingDetails:meeting});feedback('Teaching progress and batch schedule defaults saved. No classes were created.');refresh();
 }catch(e){feedback((e as Error).message,true);}finally{setBusy(false);}};
 return <><div className="next-class-layout"><TeachingCompletionChecklist rows={data.rows} completed={completed} disabled={busy||closed} change={value=>{setCompleted(value);changed();}}/><aside className="next-class-settings"><div className="next-class-time"><CalendarDays size={20}/><div><strong>6:00–7:00 PM</strong><small>{data.timezone} · Default class time</small></div></div><fieldset disabled={busy||closed}><legend>Teaching days</legend><div className="next-class-days">{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((label,index)=><label key={label}><input type="checkbox" checked={days.includes(index)} onChange={e=>{setDays(e.target.checked?[...days,index]:days.filter(day=>day!==index));changed();}}/>{label}</label>)}</div></fieldset><label className="mp-field"><span>Default meeting link or classroom</span><input value={meeting} maxLength={1000} disabled={busy||closed} onChange={e=>{setMeeting(e.target.value);changed();}}/></label>{closed?<p>This batch is closed. Its teaching plan is read-only.</p>:dirty?<p role="status">Save your selections to update the next-content preview.</p>:data.scheduleError?<p>{data.scheduleError}</p>:proposal?<div className="next-class-preview"><small>Next unfinished content</small><h3>{proposal.title}</h3><Link to={'/trainer/planner?batch='+batch.id+'&action=classes&lesson='+proposal.lessonId}>Open class planner →</Link></div>:<p>All syllabus content is marked completed.</p>}</aside></div><footer><Button disabled={busy||closed||!days.length} isLoading={busy} onClick={()=>void save()}>Save teaching progress</Button></footer><p className="next-class-footnote">These checkboxes record trainer coverage. Attendance, student completion and existing calendar sessions stay unchanged.</p></>;
}
