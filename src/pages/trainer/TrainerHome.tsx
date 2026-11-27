import {Avatar} from '../../components/ui/Avatar';
import {BatchTrackBadge} from '../../components/ui/BatchTrackBadge';
import React,{useEffect,useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {ArrowRight,BookOpen,CalendarDays,ClipboardCheck,Layers,Users,RefreshCw,Clock,CheckCircle2,Presentation} from 'lucide-react';
import {useAuth} from '../../context/AuthContext';
import {useLiveResource} from '../../lib/useLiveResource';
import {trainerOverview} from '../../lib/trainerOverview';
import {workApi} from '../work/shared';
import {LoadState,useTrainer,useTrainerData,when} from './shared';
import {Empty} from '../management/shared';
import {teachingBatchUrl} from './BatchChooser';
import './trainerDashboard.css';

export function TrainerHome(){
 const org=useTrainer();const {user}=useAuth();const [params]=useSearchParams();const batchId=params.get('batch')||'';
 const directory=useTrainerData('/workspace'),batches=useTrainerData('/batches');
 const work=useLiveResource<any>(user?.id+':'+org.id+':trainer-home-work',signal=>workApi(org.id,'/workspace','GET',undefined,signal));
 const [now,setNow]=useState(()=>new Date());
 useEffect(()=>{const refresh=()=>{if(document.visibilityState==='visible'){setNow(new Date());work.refresh();}};const timer=window.setInterval(refresh,60000);window.addEventListener('focus',refresh);return()=>{clearInterval(timer);window.removeEventListener('focus',refresh);};},[org.id,user?.id]);
 return <TrainerHomeContent name={user?.name||'Trainer'} org={org} batchId={batchId} directory={directory} batches={batches} work={work} now={now} refresh={()=>{setNow(new Date());directory.refresh();batches.refresh();work.refresh();}}/>;
}

export function TrainerHomeContent({name,org,batchId,directory,batches,work,now,refresh}:any){
 const model=trainerOverview(directory.data,work.data,batchId,now,org.timezone);
 const batch=batches.data?.find((b:any)=>b.id===batchId);
 const query=batchId?'?batch='+encodeURIComponent(batchId):'';
 const workLink=(view:string)=>'/trainer/work?view='+view+(batchId?'&batch='+encodeURIComponent(batchId):'');
 const batchLink=(tab:string)=>batchId?'/trainer/batches/'+batchId+'?tab='+tab:'/trainer/batches?tab='+tab;
 const allowed=(permission:string)=>!batch||!batch.permissions||batch.permissions.includes(permission);
 const closed=batch&&['completed','canceled'].includes(batch.status);
 if(batchId&&batches.data&&!batch)return <section className="mp-panel p-6"><h1>Batch unavailable</h1><p>This batch is no longer assigned to you in {org.name}.</p><Link to="/trainer/dashboard">View your teaching overview</Link></section>;
 const next=model.upcoming[0];
 const time=(value:string)=>new Date(value).toLocaleTimeString('en-GB',{timeZone:org.timezone,hour:'2-digit',minute:'2-digit'});
 const visibleBatches=(batches.data||[]).filter((item:any)=>!batchId||item.id===batchId).filter((item:any)=>!['completed','canceled'].includes(item.status));
 const nextHref=next?'/trainer/batches/'+next.batchId+'?tab=sessions&class='+next.id:batchLink('sessions');
 return <div className="td-dashboard">
  <header className="td-heading"><div><p className="td-eyebrow">Your teaching day</p><h1>Welcome back, {name.split(' ')[0]}<span>.</span></h1><p>{batch?batch.name+' · ':''}Plan the next class, support learners, and finish reviews from one place.</p><div className="td-dateline"><span><CalendarDays size={15}/>{now.toLocaleDateString('en-GB',{timeZone:org.timezone,weekday:'long',day:'numeric',month:'long'})}</span><span><Clock size={14}/>{org.timezone}{directory.data?.asOf?' · Updated '+time(directory.data.asOf):''}</span></div></div><div className="td-heading-actions"><button type="button" className="td-button td-button-quiet" onClick={refresh} disabled={directory.loading||directory.refreshing||batches.loading||work.loading} aria-label="Refresh teaching overview"><RefreshCw size={15} className={directory.refreshing?'animate-spin':''}/>{directory.refreshing?'Updating…':'Refresh'}</button>{!closed&&allowed('session.schedule')&&<Link className="td-button td-button-quiet" to={'/trainer/planner'+query+(query?'&':'?')+'action=classes'}><CalendarDays size={16}/>Schedule class</Link>}{!closed&&allowed('work.create')&&<Link className="td-button td-button-primary" to={batchLink('curriculum')}><ClipboardCheck size={16}/>{batch?'Choose content & create work':'Choose a batch'} <ArrowRight size={15}/></Link>}</div></header>
  <LoadState state={directory}/><LoadState state={work}/><LoadState state={batches}/>
  <section className="td-command-grid" aria-label="Teaching priorities"><section className="td-next" aria-label="Next teaching session"><div className="td-next-heading"><span className="td-eyebrow">{model.live.length?'Happening now':'Next class'}</span>{next&&<span className="td-status">{model.live.length?'Live class':'Scheduled'}</span>}</div>
   {directory.loading?<div className="td-loading" role="status">Loading your next class…</div>:directory.error?<><h2>Your schedule couldn’t be loaded</h2><p>Use refresh to reconnect. Your teaching records are still saved.</p></>:<><h2>{next?next.topic:closed?'Teaching history is available':'Your schedule is ready for a new class'}</h2><p>{next?next.batchName:closed?'This batch is '+batch.status+'. Review its completed classes and student work.':'Choose syllabus content and let the planner find the next available teaching slot.'}</p><div className="td-next-footer">{next?<><span className="td-next-time"><CalendarDays size={17}/>{when(next.startsAt,next.timezone||org.timezone)}</span><Link className="td-button td-button-primary" to={nextHref}>Open {model.live.length?'current':'next'} class <ArrowRight size={16}/></Link></>:!closed&&allowed('session.schedule')?<Link className="td-button td-button-primary" to={batchLink('sessions')}><CalendarDays size={16}/>{batch?'Schedule a class':'Choose a batch'}</Link>:<Link className="td-text-link" to={batchLink('sessions')}>View class history <ArrowRight size={15}/></Link>}</div></>}
  </section><section className="td-metrics" aria-label="Teaching summary">
   <Metric to={'/trainer/students'+query} icon={Users} title="Active learners" value={directory.data?model.students:null} note="Currently enrolled"/>
   <Metric to={'/trainer/sessions'+(query?query+'&day=today':'?day=today')} icon={CalendarDays} title="Classes today" value={directory.data?model.today.length:null} note="Your timezone"/>
   <Metric to={workLink('reviews')} icon={ClipboardCheck} title="Needs review" value={work.data?model.pending.length:null} note="Student submissions"/>
   <Metric to="/trainer/batches" icon={Layers} title="Batches" value={batches.data?batches.data.length:null} note="Teaching assignments"/>
  </section></section>
  <nav className="td-workflow" aria-label="Trainer workflow"><Link to={'/trainer/sessions'+query}><CalendarDays size={17}/><span><strong>Teach</strong><small>Classes & attendance</small></span><ArrowRight size={14}/></Link><Link to={batchLink('curriculum')}><ClipboardCheck size={17}/><span><strong>Assign</strong><small>Choose content, then create its work</small></span><ArrowRight size={14}/></Link><Link to={workLink('reviews')}><CheckCircle2 size={17}/><span><strong>Review</strong><small>{work.data?model.pending.length+' awaiting feedback':'Submission queue'}</small></span><ArrowRight size={14}/></Link><Link to={'/trainer/classroom'+query}><Presentation size={17}/><span><strong>Classroom</strong><small>Boards & teaching tools</small></span><ArrowRight size={14}/></Link></nav>
  <div className="td-layout"><div className="td-main-column">
   <section className="td-panel"><SectionHeading title="Your next classes" note="Prepare & teach" to={'/trainer/sessions'+query} action="View schedule"/>
    {directory.loading&&<RowsLoading/>}{directory.data&&!model.upcoming.length&&<Empty title="No upcoming classes scheduled.">Open a batch to schedule its next class.</Empty>}
    <div className="td-agenda">{model.upcoming.slice(0,4).map((session:any)=><Link className="td-agenda-row" key={session.id} to={'/trainer/batches/'+session.batchId+'?tab=sessions&class='+session.id}><span className="td-agenda-time"><strong>{time(session.startsAt)}</strong><small>{new Date(session.startsAt).toLocaleDateString('en-GB',{timeZone:org.timezone,day:'numeric',month:'short'})}</small></span><span className="td-row-copy"><strong>{session.topic}</strong><small>{session.batchName}</small></span><span className={'td-status '+(model.live.includes(session)?'td-status-live':'')}>{model.live.includes(session)?'Live':'Scheduled'}</span><ArrowRight size={16}/></Link>)}</div>
   </section>
   <section className="td-panel"><SectionHeading title="Your teaching batches" note="Pick up where you left off" to="/trainer/batches" action="View all"/>
    {batches.loading&&<RowsLoading/>}{batches.data&&!visibleBatches.length&&<Empty title="No active batches in this view.">Your assigned teaching batches will appear here.</Empty>}
    {visibleBatches.slice(0,3).map((item:any)=><Link className="td-batch-row" key={item.id} to={teachingBatchUrl(item,'overview')}><span className="td-batch-icon"><Layers size={19}/></span><span className="td-row-copy"><strong>{item.name}</strong><small><BatchTrackBadge/>{typeof item.students==='number'&&<span>{item.students} enrolled students</span>}</small></span><span className="td-batch-state">{(item.status||'assigned').replace(/_/g,' ')}</span><ArrowRight size={16}/></Link>)}
   </section>
  </div><div className="td-rail">
   <section className="td-panel"><SectionHeading title="Feedback waiting for you" note="Review & support" to={workLink('reviews')} action="Review queue"/>
    {work.loading&&<RowsLoading/>}{work.data&&!model.pending.length&&<div className="td-clear"><span><CheckCircle2 size={23}/></span><strong>Your review queue is clear.</strong><p>New student submissions will appear here.</p></div>}
    {model.pending.slice(0,4).map((attempt:any)=><Link className="td-review-row" key={attempt.id} to={workLink('reviews')+'&assignment='+attempt.assignmentId+'&section=submissions'}><Avatar role="student" name={attempt.studentName} size="sm"/><span className="td-row-copy"><strong>{attempt.workTitle}</strong><small>{attempt.studentName} · {attempt.batchName}</small><em className={attempt.reviewOverdue?'td-overdue':''}>{attempt.reviewOverdue?'Review overdue':'Awaiting feedback'}</em></span><ArrowRight size={14}/></Link>)}
   </section>
   {directory.data&&<section className="td-panel td-followups"><div className="td-section-heading"><div><p className="td-eyebrow">Small actions, steady progress</p><h2>Keep students moving</h2></div></div><Link to={'/trainer/sessions'+(query?query+'&attention=attendance':'?attention=attendance')}><span>Classes need attendance</span><strong>{model.missingAttendance.length}</strong><ArrowRight size={14}/></Link><Link to={'/trainer/students'+(query?query+'&attention=followup':'?attention=followup')}><span>Enrollments need follow-up</span><strong>{model.followups.length}</strong><ArrowRight size={14}/></Link>{allowed('leaves.review')&&<Link to={batchLink('leaves')}><span>Review student leave requests</span><ArrowRight size={14}/></Link>}</section>}
   <section className="td-prepare"><span className="td-batch-icon"><BookOpen size={21}/></span><h2>Prepare your next lesson</h2><p>Keep your syllabus, class plan and practical exercises connected.</p><Link className="td-text-link" to={'/trainer/courses'+query}>Open curriculum <ArrowRight size={15}/></Link></section>
  </div></div>
 </div>;
}
function SectionHeading({title,note,to,action}:{title:string;note:string;to:string;action:string}){return <div className="td-section-heading"><div><p className="td-eyebrow">{note}</p><h2>{title}</h2></div><Link className="td-text-link" to={to}>{action}<ArrowRight size={14}/></Link></div>;}
function RowsLoading(){return <div className="td-loading-rows" role="status" aria-label="Loading records"><span/><span/><span/></div>;}
function Metric({to,icon:Icon,title,value,note}:{to:string;icon:React.ElementType;title:string;value:number|null;note:string}){return <Link className="td-metric" to={to}><div><span>{title}</span><Icon size={17}/></div><strong>{value===null?'—':value}</strong><small>{note}<ArrowRight size={13}/></small></Link>;}
