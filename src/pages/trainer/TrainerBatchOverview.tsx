import React,{useEffect,useRef} from 'react';
import {Link} from 'react-router-dom';
import {CalendarDays,BookOpen,ClipboardCheck,Users,ArrowRight,CheckCircle2,Clock,Plus} from 'lucide-react';
import {useAuth} from '../../context/AuthContext';
import {useLiveResource} from '../../lib/useLiveResource';
import {batchOverviewModel,batchFeatureAllowed,batchTabSearch} from '../../lib/batchWorkspace';
import {workApi} from '../work/shared';
import {useTrainer,useTrainerData,LoadState,when} from './shared';
import {Avatar} from '../../components/ui/Avatar';
import {BatchTrackBadge} from '../../components/ui/BatchTrackBadge';
import {Badge} from '../management/shared';

export function TrainerBatchOverview({batch,updatedAt,onNavigate,onAction}:{batch:any;updatedAt:number;onNavigate:(tab:string,changes?:Record<string,string>)=>void;onAction:(action:any)=>void}){
 const org=useTrainer(),{user}=useAuth();const permissions=batch.permissions||[];
 const work=useLiveResource<any>(user?.id+':'+org.id+':batch-overview:'+batch.id,signal=>permissions.some((permission:string)=>['work.create','work.review'].includes(permission))?workApi(org.id,'/workspace','GET',undefined,signal):Promise.resolve(null));
 const control=useTrainerData('/batches/'+batch.id+'/control');const initial=useRef(updatedAt);
 useEffect(()=>{if(initial.current!==updatedAt){initial.current=updatedAt;work.refresh();}},[updatedAt]);
 return <BatchOverviewContent batch={batch} work={work} control={control} now={new Date()} onNavigate={onNavigate} onAction={onAction}/>;
}

export function BatchOverviewContent({batch:b,work,control,now,onNavigate,onAction}:any){
 const model=batchOverviewModel(b,work.data,control.data,now),allowed=(permission:string)=>b.permissions?.includes(permission),closed=['completed','canceled'].includes(b.status);
 const next=model.next,live=next&&Date.parse(next.startsAt)<=now.getTime();
 const itemsReady=work.data!==null&&!work.error;
 const reviewLink=(assignment:string)=>'/trainer/batches/'+b.id+'?'+batchTabSearch('reviews',{assignment,section:'submissions'});
 return <div className="batch-overview space-y-5">
  <section className="batch-next-class"><div className="batch-next-icon"><CalendarDays size={25}/></div><div><span className="tp-kicker">{closed?'Teaching history':live?'Happening now':next?'Next class':'Plan your teaching week'}</span><h2>{closed?'This batch is '+b.status:next?next.topic:'Set the next learning step'}</h2><p>{next&&!closed?when(next.startsAt,b.timezone)+' · '+next.trainerName:closed?'Classes, student work and feedback remain available.':'Connect a syllabus topic to a class and practical work.'}</p></div>{next&&!closed?<button className="trainer-action" onClick={()=>onNavigate('sessions',{class:next.id})}>Open class <ArrowRight size={16}/></button>:!closed&&allowed('session.schedule')?<button className="trainer-action" onClick={()=>onAction({kind:'class'})}><Plus size={16}/>Schedule class</button>:<button className="trainer-action trainer-action-secondary" onClick={()=>onNavigate('curriculum')}>View curriculum</button>}</section>
  <div className="batch-summary-grid">
   {allowed('students.read')&&<Summary icon={Users} value={model.learners.length} label="Enrolled students" onClick={()=>onNavigate('students')}/>}
   <Summary icon={CalendarDays} value={model.completedClasses} label="Classes delivered" onClick={()=>onNavigate('sessions')}/>
   <Summary icon={BookOpen} value={model.taught+' / '+model.lessons} label="Lessons marked taught" onClick={()=>onNavigate('curriculum')}/>
   {allowed('work.review')&&<Summary icon={ClipboardCheck} value={model.pendingReviews} label="Submissions to review" onClick={()=>onNavigate('reviews')}/>}
  </div>
  {!closed&&allowed('work.create')&&<section className="batch-create-strip"><div><h2>Create practical work</h2><p>Draft privately, choose the audience, then publish to this batch.</p></div><div>{[['assessments','assignment'],['tasks','task'],['projects','project']].map(([tab,type])=><button key={tab} onClick={()=>onNavigate(tab,{builder:'new'})}><Plus size={15}/>New {type}</button>)}</div></section>}
  <div className="batch-overview-columns"><section className="mp-panel batch-priorities"><header><span className="tp-kicker">Follow through</span><h2>Needs your attention</h2></header>
   {allowed('work.review')&&<Priority value={model.pendingReviews} label="Student submissions" description="Review evidence and release feedback." onClick={()=>onNavigate('reviews')}/>}
   {allowed('leaves.review')&&<Priority value={model.pendingLeaves} label="Leave requests" description="Review requests before finalizing attendance." onClick={()=>onNavigate('leaves')}/>}
   {allowed('students.read')&&<Priority value={model.attendanceMissing} label="Missing attendance records" description="Current students with unrecorded class statuses." onClick={()=>onNavigate('students',{attention:'attendance'})}/>}
   {allowed('session.deliver')&&<Priority value={model.missed.filter((session:any)=>session.canDeliver).length} label="Past classes awaiting confirmation" description="Confirm held classes before taking attendance." onClick={()=>onNavigate('sessions',{classFilter:'unconfirmed'})}/>}
   {allowed('followups.write')&&<Priority value={model.openFollowups.length} label="Open mentoring follow-ups" description="Keep the next action and outcome together." onClick={()=>onNavigate('followups')}/>}
   {control.error&&<LoadState state={control}/>}{work.error&&<LoadState state={work}/>}
  </section><section className="mp-panel batch-readiness"><header><span className="tp-kicker">Prepare → teach → review</span><h2>Batch teaching checklist</h2></header>
   <Checklist done={model.lessons>0} title="Review the syllabus" detail={model.lessons+' pinned lessons in this batch.'} onClick={()=>onNavigate('curriculum')}/>
   {allowed('students.read')&&<Checklist done={model.learners.length>0} title="Check your student roster" detail={model.learners.length?'Students are connected to this batch.':'No enrolled students yet. Ask your admin or use invitations if permitted.'} onClick={()=>onNavigate('students')}/>}
   <Checklist done={Boolean(model.scheduled.length||model.completedClasses)} title="Plan your classes" detail={model.scheduled.length+' upcoming · '+model.completedClasses+' delivered.'} onClick={()=>onNavigate('sessions')}/>
   {allowed('work.create')&&<Checklist done={itemsReady?model.items.some((item:any)=>item.state==='published'):null} title="Publish practical work" detail={itemsReady?model.items.filter((item:any)=>item.state==='published').length+' published activities.':'Loading activity records…'} onClick={()=>onNavigate('assessments')}/>}
   <p className="batch-checklist-note">Teaching delivery and student completion are tracked separately.</p>
  </section></div>
  {allowed('work.review')&&work.data&&<section className="mp-panel p-5"><div className="tp-panel-heading"><h2 className="tp-section-title">Give feedback next</h2><button className="mp-inline-link" onClick={()=>onNavigate('reviews')}>All submissions →</button></div>{!(work.data.attempts||[]).some((attempt:any)=>attempt.batchId===b.id&&['received','under_review'].includes(attempt.status))?<p className="batch-quiet-empty">No submissions are waiting for review.</p>:(work.data.attempts||[]).filter((attempt:any)=>attempt.batchId===b.id&&['received','under_review'].includes(attempt.status)).sort((a:any,c:any)=>Date.parse(a.receivedAt)-Date.parse(c.receivedAt)).slice(0,3).map((attempt:any)=><Link className="tp-record" key={attempt.id} to={reviewLink(attempt.assignmentId)}><Avatar role="student" name={attempt.studentName} size="sm"/><span><strong>{attempt.studentName} · {attempt.workTitle}</strong><small>{attempt.reviewOverdue?'Review overdue':'Awaiting feedback'} · {when(attempt.receivedAt,b.timezone)}</small></span><ArrowRight size={16}/></Link>)}</section>}
  <details className="mp-panel batch-about"><summary>About this batch & teaching team</summary><div><p className="flex flex-wrap items-center gap-2"><BatchTrackBadge/><span>{when(b.startsAt,b.timezone)} – {when(b.endsAt,b.timezone)}</span></p><p>All class times use {b.timezone}. Private plans and mentoring notes stay with their author. Published announcements and released work appear in the student batch workspace.</p><div className="batch-teacher-list">{(b.trainers||[]).map((teacher:any)=><div key={teacher.trainerId+teacher.responsibility}><Avatar role="trainer" name={teacher.name} size="sm"/><span><strong>{teacher.name}</strong><small>{teacher.responsibility} trainer</small></span></div>)}</div><small>Curriculum reference: {b.courseVersion}</small></div></details>
 </div>;
}
function Summary({icon:Icon,value,label,onClick}:any){return <button className="batch-summary-card" onClick={onClick}><Icon size={18}/><strong>{value??'—'}</strong><span>{label}</span></button>;}
function Priority({value,label,description,onClick}:any){return <button className="batch-priority-row" onClick={onClick}><b>{value??'—'}</b><span><strong>{label}</strong><small>{description}</small></span><ArrowRight size={16}/></button>;}
function Checklist({done,title,detail,onClick}:any){return <button className="batch-checklist-row" onClick={onClick}>{done?<CheckCircle2 size={19}/>:<Clock size={19}/>}<span><strong>{title}</strong><small>{detail}</small></span><ArrowRight size={14}/></button>;}
