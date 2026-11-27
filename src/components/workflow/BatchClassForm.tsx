import {SyllabusContentSelect,type TeachingContentSelection} from './SyllabusContentSelect';
import {TrainerAssistantDock} from './TrainerAssistantDock';
import {syllabusLessons} from '../../lib/syllabusDelivery';
import React,{useContext,useState} from 'react';
import {useAuth} from '../../context/AuthContext';
import {AdminScope,adminApi} from '../../pages/admin/shared';
import {TrainerScope,trainerApi,TrainerForm} from '../../pages/trainer/shared';
import {Field} from '../../pages/management/shared';

export function batchLocalInput(value:string|undefined,zone:string){
 if(!value)return '';
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(value));
 const get=(key:string)=>parts.find(p=>p.type===key)?.value;
 return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
}
export function initialClassTimes(batch:any,day?:string,clock=new Date()){
 const base=new Date(Math.max(clock.getTime()+30*60000,Date.parse(batch.startsAt)||0));
 const local=batchLocalInput(base.toISOString(),batch.timezone),today=batchLocalInput(clock.toISOString(),batch.timezone).slice(0,10),selected=day||local.slice(0,10);
 let starts=selected+'T18:00',ends=selected+'T19:00';
 if(selected===today&&starts<local||!day&&starts<local){const rounded=new Date(Math.ceil(base.getTime()/(30*60000))*30*60000);starts=batchLocalInput(rounded.toISOString(),batch.timezone);ends=batchLocalInput(new Date(rounded.getTime()+3600000).toISOString(),batch.timezone);}
 return {starts,ends};
}
export function BatchClassForm({batch,session,mode='trainer',cancel=false,complete=false,trainers=[],initialLesson,initialDate,close,saved}:{batch:any;session?:any;mode?:'admin'|'trainer';cancel?:boolean;complete?:boolean;trainers?:any[];initialLesson?:any;initialDate?:string;close:()=>void;saved:()=>void}){
 const admin=useContext(AdminScope),trainer=useContext(TrainerScope),{user}=useAuth();const org=mode==='admin'?admin:trainer;const defaultTimes=initialClassTimes(batch,initialDate);const initialRow=initialLesson||syllabusLessons(batch).find((r:any)=>r.lessonId===session?.lessonId);
 const [frequency,setFrequency]=useState('once'),[topic,setTopic]=useState(session?.topic||initialLesson?.lessonTitle||''),[content,setContent]=useState<TeachingContentSelection>({courseId:initialRow?.courseId||'',moduleId:initialRow?.moduleId||'',lessonId:initialRow?.lessonId||'',lessonIds:initialRow?.lessonId?[initialRow.lessonId]:[],selectedParts:{} as Record<string,number[]>}),[starts,setStarts]=useState(session?batchLocalInput(session.startsAt,batch.timezone):defaultTimes.starts),[ends,setEnds]=useState(session?batchLocalInput(session.endsAt,batch.timezone):defaultTimes.ends),[agenda,setAgenda]=useState(session?.agenda||''),[objectives,setObjectives]=useState(session?.objectives||'');if(!org)return null;
 const send=(path:string,method:string,body:any)=>mode==='admin'?adminApi(org.id,path,method,body):trainerApi(org.id,path,method,body);
 const instructors=trainers.length?trainers:(batch.trainers||[]);
 return <TrainerForm title={complete?'Mark class held':cancel?'Cancel class':session?'Reschedule class':'Schedule batch classes'} description={`${batch.name} · All date and time fields use ${batch.timezone}. Recurring classes keep the local clock time across daylight-saving changes.`} onClose={close} submit={complete?'Confirm class held':cancel?'Confirm cancellation':session?'Save schedule':'Create class occurrences'} onSave={async form=>{
   const reason=String(form.get('reason'));
   if(complete){await send('/sessions/'+session.id+'/status','POST',{revision:session.revision,reason,status:'completed'});saved();return;}
   if(cancel){await send('/sessions/'+session.id+(mode==='admin'?'/status':'/cancel'),'POST',{revision:session.revision,reason,status:'canceled'});saved();return;}
   const instructor=mode==='trainer'?user?.id:String(form.get('trainer_id')||session?.trainerId||'');
   const body={topic:form.get('topic'),trainer_id:instructor||undefined,starts_at:form.get('starts_at'),ends_at:form.get('ends_at'),meeting_details:form.get('meeting_details'),reason};
   if(session)await send('/sessions/'+session.id+(mode==='admin'?'/schedule':'/occurrences'),'PUT',{...body,revision:session.revision,scope:form.get('scope')||'occurrence'});
   else await send('/batches/'+batch.id+'/class-series','POST',{...body,frequency,count:frequency==='once'?1:Number(form.get('count')),interval:Number(form.get('interval')||1),lesson_id:content.lessonId||null,lesson_ids:content.lessonIds,selected_parts:content.selectedParts,agenda,objectives,resources:String(form.get('resources')||'').split('\n').filter(v=>v.trim()).map(line=>{const [name,...url]=line.split('|');return {name:name.trim(),url:url.join('|').trim()};})});
   saved();
 }}>{complete?<p>Confirm that “{session.topic}” was held. Attendance will be recorded separately.</p>:cancel?<p>Cancel “{session.topic}”? Its occurrence stays in the batch history and is excluded from attendance percentages.</p>:<>
  {!session&&<SyllabusContentSelect batch={batch} value={content} change={(value,row)=>{setContent(value);if(row)setTopic(row.lessonTitle);}}/>}
  {!session&&mode==='trainer'&&<TrainerAssistantDock embedded/>}
  <Field label="Class topic" name="topic" minLength={2} maxLength={250} value={topic} onChange={(event:React.ChangeEvent<HTMLInputElement>)=>setTopic(event.target.value)}/>
  {mode==='admin'&&<Field label="Assigned batch instructor" name="trainer_id" required={false} defaultValue={session?.trainerId||''}><option value="">Use lead assigned at class time</option>{instructors.filter((r:any)=>!r.revoked&&r.responsibility!=='reviewer').map((r:any)=><option key={r.id||r.trainerId} value={r.trainerId}>{r.name} · {r.responsibility}</option>)}</Field>}
  <div className="mp-form-grid"><Field label={'Starts · '+batch.timezone} name="starts_at" type="datetime-local" value={starts} onChange={(e:React.ChangeEvent<HTMLInputElement>)=>setStarts(e.target.value)}/><Field label={'Ends · '+batch.timezone} name="ends_at" type="datetime-local" value={ends} onChange={(e:React.ChangeEvent<HTMLInputElement>)=>setEnds(e.target.value)}/></div>
  <Field label="Meeting link or classroom" name="meeting_details" minLength={3} maxLength={1000} defaultValue={session?.meetingDetails||''}/>
  {session?.seriesId&&<Field label="Apply this reschedule to" name="scope"><option value="occurrence">This occurrence only</option><option value="future">This and future scheduled occurrences</option></Field>}
  {!session&&<><Field label="Repeat" name="frequency" value={frequency} onChange={(event:React.ChangeEvent<HTMLSelectElement>)=>setFrequency(event.target.value)}><option value="once">One class</option><option value="daily">Daily</option><option value="weekly">Weekly</option></Field>{frequency!=='once'&&<div className="mp-form-grid"><Field label={'Every how many '+(frequency==='weekly'?'weeks':'days')} name="interval" type="number" min={1} max={12} defaultValue={1}/><Field label="Number of occurrences" name="count" type="number" min={2} max={52} defaultValue={4}/></div>}<label className="mp-field"><span>Learning objectives · visible to enrolled students · optional</span><textarea name="objectives" value={objectives} maxLength={4000} rows={3} onChange={e=>setObjectives(e.target.value)}/></label><label className="mp-field"><span>Class agenda · visible to enrolled students · optional</span><textarea name="agenda" value={agenda} maxLength={12000} rows={6} onChange={e=>setAgenda(e.target.value)}/></label><label className="mp-field"><span>Resources · optional · one Name | HTTPS URL per line</span><textarea name="resources" rows={3}/></label></>}
 </>}<Field label="Reason for this schedule change" name="reason" minLength={5} maxLength={1000} defaultValue={!session?'Schedule a reviewed batch class':''}/></TrainerForm>;
}
