import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, Compass, Flag, Flame, Medal, Timer } from 'lucide-react';
import { mockCourses } from '../../data/mockData';
import { buildRoadmap, roadmapPhases } from '../../data/devopsRoadmap';
import { Progress } from '../ui/Progress';

export function LearningSnapshot({completed,enrolledIds,studyMinutes,streak}:{completed:Set<string>;enrolledIds:Set<string>;studyMinutes:number;streak:number}) {
  const [filter,setFilter]=useState<'active'|'complete'>('active');
  const steps=buildRoadmap(mockCourses,completed);
  const courses=steps.filter(step=>enrolledIds.has(step.courseId)||step.progress.completed>0);
  const visible=courses.filter(step=>filter==='complete'?step.progress.percentage===100:step.progress.percentage<100);
  const finished=steps.filter(step=>step.progress.percentage===100).length;
  const count=steps.reduce((sum,step)=>sum+step.progress.completed,0);
  const milestones=[
    {title:'First step',description:'Complete your first course item',earned:count>0,icon:Flag,progress:`${Math.min(count,1)}/1 item`},
    {title:'Finding your rhythm',description:'Build a 3-day learning streak',earned:streak>=3,icon:Flame,progress:`${Math.min(streak,3)}/3 days`},
    {title:'Time well spent',description:'Record 60 minutes of study',earned:studyMinutes>=60,icon:Timer,progress:`${Math.min(studyMinutes,60)}/60 minutes`},
    {title:'One track deeper',description:'Complete a whole learning track',earned:finished>0,icon:Medal,progress:`${Math.min(finished,1)}/1 track`},
  ];
  return <>
    <div className="grid lg:grid-cols-[1.1fr_1fr] gap-6 items-start">
      <section className="workspace-panel p-5 sm:p-6" aria-labelledby="track-heading"><div className="flex flex-wrap justify-between items-center gap-3"><div><p className="dashboard-eyebrow">Pick up where you left off</p><h2 id="track-heading" className="text-lg font-semibold mt-1">My learning tracks</h2></div><Link to="/courses" className="text-xs inline-flex gap-1 items-center min-h-11 text-primary-700 dark:text-primary-200">Learning library<ArrowRight size={14}/></Link></div>
        <div className="dashboard-range inline-flex mt-4" role="group" aria-label="Learning track status"><button type="button" aria-pressed={filter==='active'} onClick={()=>setFilter('active')}>In progress ({courses.filter(step=>step.progress.percentage<100).length})</button><button type="button" aria-pressed={filter==='complete'} onClick={()=>setFilter('complete')}>Completed ({finished})</button></div>
        {visible.length?<div className="mt-4 space-y-3">{visible.slice(0,4).map(step=><Link key={step.courseId} to={`/courses/${step.courseId}`} className="dashboard-track"><span className="dashboard-track-icon">{step.progress.percentage===100?<Check size={19}/>:<BookOpen size={19}/>}</span><div className="flex-1 min-w-0"><div className="flex justify-between gap-2 text-sm mb-2"><h3 className="font-medium truncate">{step.focus}</h3><span className="text-xs tabular-nums text-primary-700 dark:text-primary-200">{step.progress.percentage}%</span></div><Progress value={step.progress.percentage} size="sm" label={`${step.focus} completion`}/><p className="text-[11px] text-gray-600 dark:text-gray-400 mt-2">{step.progress.completed} of {step.progress.total} course items</p></div><ArrowRight size={15}/></Link>)}{visible.length>4&&<Link to="/courses" className="text-xs text-primary-700 dark:text-primary-200 min-h-11 flex items-center">Explore all {visible.length} tracks<ArrowRight size={14} className="ml-2"/></Link>}</div>:<div className="py-9 text-center"><BookOpen size={26} className="text-primary-600 dark:text-primary-300 mx-auto"/><p className="text-sm font-medium mt-3">{filter==='active'?'Your next chapter starts here.':'Your first completed track will appear here.'}</p><Link to="/courses" className="text-xs text-primary-700 dark:text-primary-200 mt-3 inline-flex items-center gap-1 min-h-11">Explore tracks<ArrowRight size={14}/></Link></div>}
      </section>
      <section className="workspace-panel p-5 sm:p-6" aria-labelledby="journey-heading"><div className="flex items-center justify-between gap-3"><div><p className="dashboard-eyebrow">The bigger picture</p><h2 id="journey-heading" className="text-lg font-semibold mt-1">Your DevOps journey</h2></div><Compass size={24} className="text-primary-700 dark:text-primary-200"/></div><p className="text-xs text-gray-600 dark:text-gray-400 mt-3">{finished} of 20 topics complete · Course progress by phase</p>
        <div className="mt-5 space-y-4">{roadmapPhases.map((phase,index)=>{const phaseSteps=steps.filter(step=>step.phase===phase.id);const value=Math.round(phaseSteps.reduce((sum,step)=>sum+step.progress.percentage,0)/phaseSteps.length);return <Link to={`/roadmap#phase-${phase.id}`} key={phase.id} className={`dashboard-phase journey-tone-${phase.tone}`}><span className="dashboard-phase-number">0{index+1}</span><div className="flex-1"><div className="flex justify-between gap-2 text-xs mb-2"><span className="font-medium">{phase.title}</span><span>{value}%</span></div><Progress value={value} size="sm" label={`${phase.title} progress`}/></div><ArrowRight size={14}/></Link>;})}</div><Link to="/roadmap" className="min-h-11 inline-flex gap-2 items-center text-sm text-primary-700 dark:text-primary-200 mt-5 font-medium">Open the full roadmap<ArrowRight size={16}/></Link>
      </section>
    </div>
    <section className="workspace-panel p-5 sm:p-6" aria-labelledby="milestones-heading"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="dashboard-eyebrow">Celebrate the small wins</p><h2 id="milestones-heading" className="text-lg font-semibold mt-1">Learning milestones</h2></div><span className="dashboard-pill">{milestones.filter(m=>m.earned).length} of 4 reached</span></div><div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3 mt-5">{milestones.map(m=><article key={m.title} className={`dashboard-milestone ${m.earned?'dashboard-milestone-earned':''}`}><span className="dashboard-medal"><m.icon size={22}/></span><span className="text-[10px] uppercase tracking-widest font-semibold text-gray-600 dark:text-gray-400 block mt-3">{m.earned?'Reached':'Working towards'}</span><h3 className="text-sm font-semibold mt-1">{m.title}</h3><p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{m.description}</p><p className="text-xs font-medium text-primary-700 dark:text-primary-200 mt-3">{m.progress}</p></article>)}</div></section>
  </>;
}
