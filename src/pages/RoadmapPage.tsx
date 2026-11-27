import React, { useState, useEffect } from 'react';
import {useNavigate,useLocation} from 'react-router-dom';
import {WorkspaceLink as Link} from '../components/learning/WorkspaceLink';
import { ArrowRight, Check, Map, BookOpen, Flag, Compass, Terminal, Network, GitBranch, Code2, Braces, Workflow, Container, Layers, Boxes, Package, Cloud, Blocks, Settings2, Activity, Search, ShieldCheck, Gauge, RefreshCw, Waypoints, HeartPulse, Rocket, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { platformCourses } from '../data/platformCourses';
import { mockCourses } from '../data/mockData';
import { buildRoadmap, roadmapPhases } from '../data/devopsRoadmap';
import { getUserCompletedLessons } from '../lib/userProgress';
import { enrollInCourse, isCourseEnrolled } from '../lib/courseProgress';
import { Button } from '../components/ui/Button';
import { Progress } from '../components/ui/Progress';

const topicIcons = [Terminal, Network, GitBranch, Code2, Braces, Workflow, Container, Layers, Boxes, Package, Cloud, Blocks, Settings2, Activity, Search, ShieldCheck, Gauge, RefreshCw, Waypoints, HeartPulse];
const phaseIcons = [Compass, Rocket, Cloud, Activity, Flag];
const phaseLabels = ['Foundation', 'Delivery', 'Infrastructure', 'Operations', 'Reliability'];

export function RoadmapPage() {
  const {user}=useAuth();
  const navigate=useNavigate();
  const {hash}=useLocation();
  useEffect(()=>{
    if(!hash)return;
    const frame=requestAnimationFrame(()=>document.getElementById(hash.slice(1))?.scrollIntoView({block:'start'}));
    return ()=>cancelAnimationFrame(frame);
  },[hash]);
  const uid=user?.id||'guest';
  const [notice,setNotice]=useState('');
  const completed=getUserCompletedLessons(uid);
  const steps=buildRoadmap(mockCourses,completed);
  const done=steps.filter(step=>step.progress.percentage===100).length;
  const percentage=steps.length?Math.round(steps.reduce((sum,step)=>sum+step.progress.percentage,0)/steps.length):0;
  const next=steps.find(step=>step.progress.percentage<100);
  const open=(step:typeof steps[number])=>{
    try {
      if(user?.role==='student'&&!isCourseEnrolled(uid,step.course.id))enrollInCourse(uid,step.course.id);
      const lesson=step.course.modules.flatMap(module=>module.lessons).find(lesson=>!completed.has(lesson.id));
      navigate(`/courses/${step.course.id}${lesson?`?lesson=${encodeURIComponent(lesson.id)}`:''}`);
    } catch {setNotice('Could not save your enrollment. Check browser storage and try again.');}
  };
  return <div className="roadmap-journey space-y-8">
    <header className="flex flex-wrap justify-between items-center gap-4">
      <p className="workspace-eyebrow inline-flex items-center gap-2"><Map size={16}/>DevOps · Learning roadmap</p>
      <Link to="/courses" className="inline-flex items-center gap-2 min-h-11 text-sm font-medium text-primary-700 dark:text-primary-200"><BookOpen size={17}/>Learning library<ArrowRight size={16}/></Link>
    </header>

    <nav aria-label="Course roadmaps" className="main-course-roadmap-nav">{platformCourses.map(course=><Link key={course.id} to={course.id==='devops'?'/roadmap':'/courses/'+course.id} aria-current={course.id==='devops'?'page':undefined}>{course.title}{course.id!=='devops'&&<small>Planned</small>}</Link>)}</nav>
    <section className="journey-hero" aria-label="Roadmap progress">
      <div className="journey-grid" aria-hidden="true"/>
      <div className="relative grid lg:grid-cols-[1fr_300px] gap-8 items-center">
        <div>
          <span className="journey-kicker"><Sparkles size={14}/>20 topics. One connected journey.</span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-tight mt-5">Your DevOps roadmap<span className="block journey-hero-subtitle mt-2">From first command<br className="hidden sm:block"/> to reliable systems.</span></h1>
          <p className="mt-5 text-sm sm:text-base leading-relaxed max-w-xl journey-hero-copy">Build your foundation, ship software and learn to keep it running. Follow the path from Linux to SRE, one practical milestone at a time.</p>
          <div className="flex flex-wrap items-center gap-3 mt-6">
            {next?<Button onClick={()=>open(next)}>{next.progress.percentage?'Continue':'Start'} with {next.focus}<ArrowRight size={16}/></Button>:<Link to="/courses" className="journey-kicker min-h-11"><Flag size={16}/>Review your learning</Link>}
            <Link to="/certifications" className="inline-flex items-center gap-2 min-h-11 px-3 text-sm font-medium journey-hero-copy">Certification guide<ArrowRight size={16}/></Link>
            <Link to="/why-linux" className="inline-flex items-center gap-2 min-h-11 px-3 text-sm font-medium journey-hero-copy">Why Linux? Technology Map<ArrowRight size={16}/></Link>
            <a href="#journey-path" className="inline-flex items-center gap-2 min-h-11 px-3 text-sm font-medium journey-hero-copy">Explore the path<Compass size={16}/></a>
          </div>
        </div>
        <div className="journey-passport">
          <div className="flex justify-between items-center gap-3"><span className="text-xs uppercase tracking-widest font-semibold">Journey progress</span><Compass size={18}/></div>
          <div className="journey-ring mx-auto my-6" style={{background:`conic-gradient(var(--journey-ring) ${percentage}%, var(--journey-ring-track) 0)`}}><div><strong className="text-4xl font-semibold tabular-nums">{percentage}<span className="text-lg">%</span></strong><span className="text-xs mt-1">of the path explored</span></div></div>
          <Progress label="DevOps roadmap learning progress" value={percentage} size="sm"/>
          <div className="flex justify-between text-xs mt-3 gap-2"><span><strong>{done}</strong> topics complete</span><span><strong>{steps.length-done}</strong> to explore</span></div>
          <p className="text-xs mt-4 pt-4 border-t border-current/10 leading-relaxed">{next?<>Next milestone: <strong>{String(next.number).padStart(2,'0')} · {next.focus}</strong></>:'All topics complete. Revisit a lab to keep your skills sharp.'}</p>
        </div>
      </div>
      <div className="relative flex flex-wrap gap-x-5 gap-y-2 mt-8 pt-5 border-t border-current/10 text-xs journey-hero-copy"><span className="inline-flex gap-2 items-center"><Waypoints size={15}/>5 learning phases</span><span className="inline-flex gap-2 items-center"><Terminal size={15}/>Practical outcomes</span><span className="inline-flex gap-2 items-center"><BookOpen size={15}/>Every topic open</span></div>
    </section>
    {notice&&<p role="alert" className="text-sm text-red-700 dark:text-red-300">{notice}</p>}

    <nav aria-label="Roadmap phases" className="journey-stations">
      {roadmapPhases.map((phase,index)=>{
        const Icon=phaseIcons[index];
        const items=steps.filter(step=>step.phase===phase.id);
        const phaseDone=items.filter(step=>step.progress.percentage===100).length;
        return <a key={phase.id} href={`#phase-${phase.id}`} className={`journey-station journey-tone-${phase.tone}`}><span className="journey-station-icon"><Icon size={21}/></span><span className="min-w-0"><span className="block text-[11px] uppercase tracking-widest journey-secondary">Phase {index+1}</span><strong className="block text-sm mt-1">{phaseLabels[index]}</strong><span className="block text-xs mt-1 journey-secondary">{phaseDone}/{items.length} complete</span></span><ArrowRight size={15} className="ml-auto shrink-0"/></a>;
      })}
    </nav>

    <div id="journey-path" className="space-y-10 scroll-mt-6">
      {roadmapPhases.map((phase,index)=>{
        const items=steps.filter(step=>step.phase===phase.id);
        const phaseDone=items.filter(item=>item.progress.percentage===100).length;
        const Icon=phaseIcons[index];
        return <section key={phase.id} id={`phase-${phase.id}`} aria-labelledby={`heading-${phase.id}`} className={`journey-phase journey-tone-${phase.tone} scroll-mt-6`}>
          <header className="journey-phase-heading">
            <span className="journey-phase-icon"><Icon size={25}/></span>
            <div><p className="text-xs uppercase tracking-widest font-semibold journey-accent mb-2">Chapter {String(index+1).padStart(2,'0')} · Topics {items[0]?.number}–{items[items.length-1]?.number}</p><h2 id={`heading-${phase.id}`} className="text-xl sm:text-2xl font-semibold tracking-tight">{phase.title}</h2><p className="text-sm text-gray-600 dark:text-gray-400 mt-2 leading-relaxed">{phase.description}</p></div>
            <span className="journey-phase-count">{phaseDone===items.length?<Check size={15}/>:<Flag size={15}/>} {phaseDone}/{items.length} milestones</span>
          </header>
          <ol start={items[0]?.number} className="journey-trail">
            {items.map(step=>{
              const finished=step.progress.percentage===100;
              const inProgress=step.progress.completed>0&&!finished;
              const isNext=next?.courseId===step.courseId;
              const TopicIcon=topicIcons[step.number-1];
              return <li key={step.courseId} value={step.number} className={`journey-stop ${isNext?'journey-stop-next':''}`}>
                <span aria-label={`Topic ${step.number}`} className={`journey-marker ${finished?'journey-marker-done':''}`}>{finished?<Check size={18}/>:String(step.number).padStart(2,'0')}</span>
                <article className="journey-topic">
                  <div className="flex items-start gap-3"><span className="journey-topic-icon"><TopicIcon size={23}/></span><div className="flex-1 min-w-0"><p className="journey-accent text-[11px] font-semibold uppercase tracking-widest mb-1">{finished?'Milestone complete':isNext?'Your next milestone':inProgress?'In progress':`Milestone ${String(step.number).padStart(2,'0')}`}</p><h3 className="text-lg font-semibold tracking-tight"><Link to={`/courses/${step.course.id}`} className="hover:underline underline-offset-4 rounded">{step.focus}</Link></h3></div>{isNext&&<span className="journey-next-badge"><Compass size={13}/><span>Up next</span></span>}</div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mt-4"><span className="font-medium text-gray-800 dark:text-gray-200">You’ll be able to </span>{step.outcome.charAt(0).toLowerCase()+step.outcome.slice(1)}</p>
                  <div className="flex flex-wrap gap-2 mt-4 text-[11px] text-gray-600 dark:text-gray-400"><span className="journey-meta"><Layers size={12}/>{step.course.modules.length} modules</span><span className="journey-meta">{step.courseId==='c1'?'Detailed Linux guides':'Starter curriculum'}</span></div>
                  <div className="mt-auto pt-5"><div className="flex justify-between gap-3 text-xs text-gray-600 dark:text-gray-400 mb-2"><span>{finished?'Completed':inProgress?'In progress':'Ready when you are'}</span><span className="tabular-nums font-medium">{step.progress.percentage}%</span></div><Progress value={step.progress.percentage} size="sm" label={`${step.focus} progress`}/><Button variant={isNext?'primary':'ghost'} className="w-full justify-between mt-3" onClick={()=>open(step)}>{finished?'Revisit milestone':inProgress?'Continue learning':isNext?'Begin this milestone':'Explore topic'}<ArrowRight size={16}/></Button></div>
                </article>
              </li>;
            })}
          </ol>
          <div className="journey-phase-finish"><span><Flag size={15}/></span><p>{phaseDone===items.length?'Phase complete. Keep building on what you know.':`Phase ${index+1} checkpoint: put these skills into practice in your lab.`}</p></div>
        </section>;
      })}
    </div>
    <footer className="journey-finish"><span className="journey-finish-icon"><HeartPulse size={28}/></span><div><p className="text-xs font-semibold uppercase tracking-widest journey-accent mb-2">The destination: reliable systems</p><h2 className="text-xl font-semibold">Learn it. Build it. Keep it running.</h2><p className="text-sm text-gray-600 dark:text-gray-400 mt-2 max-w-2xl leading-relaxed">Your progress comes from completed course items. For each milestone, keep something you built in your own lab and practise explaining how it works.</p></div></footer>
  </div>;
}
