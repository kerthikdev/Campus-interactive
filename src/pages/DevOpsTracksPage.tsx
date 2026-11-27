import React, { useEffect, useMemo, useState } from 'react';
import {useNavigate,useSearchParams} from 'react-router-dom';
import {trainerDestination} from '../lib/trainerNavigation';
import {WorkspaceLink as Link} from '../components/learning/WorkspaceLink';
import { ArrowRight, BookOpen, Check, Search, SlidersHorizontal, Bookmark, BookmarkCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { mockCourses, mockEnrollments } from '../data/mockData';
import { getUserCompletedLessons, fetchUserProgressFromBackend } from '../lib/userProgress';
import { courseProgress, isCourseEnrolled, enrollInCourse } from '../lib/courseProgress';
import { filterCourses } from '../lib/courseDiscovery';
import { getSavedCourseIds, saveCourseForLater } from '../lib/studyPreferences';
import { Button } from '../components/ui/Button';
import { Progress } from '../components/ui/Progress';
import { platformCourses, tracksForCourse } from '../data/platformCourses';
import { cn } from '../lib/utils';
export function DevOpsTracksPage() {
  const tracks=tracksForCourse(platformCourses[0],mockCourses);
  const { user } = useAuth(); const navigate = useNavigate(); const [params,setParams]=useSearchParams();
  const [,rerender]=useState(0);useEffect(()=>{if(user?.id&&user.role==='student')void fetchUserProgressFromBackend(user.id).then(()=>rerender(v=>v+1));},[user?.id]);
  const userId=user?.id||'guest'; const query=params.get('q')||'';
  const [mine,setMine]=useState(false);const [savedOnly,setSavedOnly]=useState(params.get('collection')==='saved');const [savedIds,setSavedIds]=useState(()=>getSavedCourseIds(userId));const [category,setCategory]=useState('');const [level,setLevel]=useState('');
  const [filters,setFilters]=useState(false);const [visible,setVisible]=useState(12);const [notice,setNotice]=useState('');
  const teaching=user?.role==='trainer';const completed=teaching?new Set<string>():getUserCompletedLessons(userId);
  const enrolledIds=new Set((teaching?[]:tracks).filter(course=>isCourseEnrolled(userId,course.id)||mockEnrollments.some(e=>e.userId===userId&&e.courseId===course.id)).map(c=>c.id));
  const categories=useMemo(()=>[...new Set(tracks.map(c=>c.category))],[]);
  const matches=filterCourses(savedOnly?tracks.filter(c=>savedIds.has(c.id)):tracks,{query,category,level,enrolledOnly:mine,enrolledIds,publishedOnly:user?.role==='student'});
  const clear=()=>{setParams(params.get('batch')?{batch:params.get('batch')!}:{});setCategory('');setLevel('');setMine(false);setSavedOnly(false);setVisible(12);};
  return <div className="space-y-7">
    <div className="flex flex-wrap justify-between items-end gap-4">
      <div><nav aria-label="Breadcrumb" className="main-course-breadcrumb"><Link to="/courses">All courses</Link><span aria-hidden="true">/</span><span>DevOps</span></nav><p className="workspace-eyebrow mb-2">Main course · DevOps</p><h1 className="workspace-title">DevOps</h1><p className="text-gray-500 dark:text-gray-400 mt-3 max-w-xl">Your complete DevOps journey, organized into {tracks.length} tracks. Choose a track, then work through its modules and lessons.</p></div>
      <div className="flex flex-wrap items-center gap-4"><Link to="/roadmap" className="text-sm text-primary-700 dark:text-primary-200 font-medium min-h-11 inline-flex items-center gap-2">DevOps roadmap<ArrowRight size={16}/></Link><span className="text-sm text-gray-500">{teaching?'Teaching preview · '+tracks.length+' tracks available':enrolledIds.size+' '+(enrolledIds.size===1?'track':'tracks')+' in your library'}</span></div>
    </div>
    <section className="cert-entry-banner"><div><p className="workspace-eyebrow">New guide module</p><h2>Official certifications for every DevOps track</h2><p>Explore 20 sections with provider syllabi, prerequisites and official exam links. Choose the credentials that fit your role.</p></div><Link to="/certifications">Explore certifications<ArrowRight size={17}/></Link></section>
    <div className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between border-b border-gray-200 dark:border-gray-700">
      <div className="flex gap-4 sm:gap-6 overflow-x-auto" role="group" aria-label="Course collection">
        {[{label:'Explore all',value:'all'},...(!teaching?[{label:'My learning',value:'mine'}]:[]),{label:'Saved',value:'saved'}].map(tab=>{
          const active=tab.value===(savedOnly?'saved':mine?'mine':'all');
          return <button key={tab.value} aria-pressed={active} onClick={()=>{setMine(tab.value==='mine');setSavedOnly(tab.value==='saved');setVisible(12);}} className={cn('min-h-11 pb-3 pt-2 border-b-2 text-sm whitespace-nowrap',active?'border-primary-600 font-semibold text-primary-700 dark:text-primary-200':'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200')}>{tab.label}{tab.value!=='all'&&<span className="ml-1.5 text-xs text-gray-500">{tab.value==='mine'?enrolledIds.size:savedIds.size}</span>}</button>;
        })}
      </div>
      <div className="flex items-center gap-2 pb-3 sm:pb-2">
        <div className="relative flex-1 sm:w-64"><Search className="absolute left-3 top-3.5 w-4 h-4 text-gray-500" /><input aria-label="Search DevOps tracks" type="search" placeholder="Search DevOps tracks" value={query} onChange={event=>{const next=new URLSearchParams(params);if(event.target.value)next.set('q',event.target.value);else next.delete('q');setParams(next,{replace:true});setVisible(12);}} className="w-full h-11 pl-9 pr-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm" /></div>
        <button className={cn('icon-button border border-gray-200 dark:border-gray-700',filters&&'bg-primary-50 dark:bg-primary-900')} aria-label="Show course filters" aria-expanded={filters} aria-controls="course-filters" onClick={()=>setFilters(v=>!v)}><SlidersHorizontal className="w-4 h-4" /></button>
      </div>
    </div>
    {filters&&<div id="course-filters" className="flex flex-wrap items-end gap-4 workspace-panel p-4">
      <label className="text-xs font-medium space-y-1.5 flex-1 min-w-[180px]">Subject<select value={category} onChange={event=>{setCategory(event.target.value);setVisible(12);}} className="input min-h-11 block"><option value="">All subjects</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
      <label className="text-xs font-medium space-y-1.5 flex-1 min-w-[180px]">Experience<select value={level} onChange={event=>{setLevel(event.target.value);setVisible(12);}} className="input min-h-11 block"><option value="">All levels</option>{['beginner','intermediate','advanced'].map(l=><option key={l} value={l}>{l[0].toUpperCase()+l.slice(1)}</option>)}</select></label>
      <Button variant="ghost" onClick={clear}>Clear filters</Button>
    </div>}
    {notice&&<p role="alert" className="text-sm text-red-700 dark:text-red-300">{notice}</p>}
    <div className="flex justify-between items-center"><h2 className="font-semibold text-gray-800 dark:text-gray-100">{savedOnly?'Saved for later':mine?'Your learning tracks':'Explore DevOps tracks'}</h2><span role="status" aria-live="polite" className="text-xs text-gray-500">{matches.length} {matches.length===1?'track':'tracks'}</span></div>
    {!matches.length?<div className="workspace-panel px-6 py-16 text-center"><BookOpen className="w-8 h-8 text-gray-400 mx-auto mb-4" /><h3 className="font-semibold text-lg">{savedOnly&&!query&&!category&&!level?'Keep your next course here.':mine&&!query&&!category&&!level?'Your library starts here.':'No tracks found.'}</h3><p className="text-sm text-gray-500 mt-2 mb-5">{savedOnly?'Use the bookmark on a course to save it for later.':mine?'Explore a topic and add it to your learning path.':'Try a different search or clear your filters.'}</p><Button variant="outline" onClick={clear}>{mine||savedOnly?'Explore all tracks':'Clear filters'}</Button></div>:<div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
      {matches.slice(0,visible).map(course=>{
        const enrolled=enrolledIds.has(course.id),progress=courseProgress(course,completed),number=tracks.indexOf(course)+1;
        return <article key={course.id} data-accent={number%4} className="track-card workspace-panel p-5 flex flex-col hover:border-primary-300 dark:hover:border-primary-600 transition-colors">
          <div className="flex items-center justify-between gap-2 mb-5"><span className="text-xs tracking-widest text-gray-500">{String(number).padStart(2,'0')} / {course.category}</span><button className="icon-button -mr-2 -my-2 shrink-0" aria-label={`${savedIds.has(course.id)?'Remove saved course':'Save for later'}: ${course.title}`} aria-pressed={savedIds.has(course.id)} onClick={()=>{try{const isSaved=savedIds.has(course.id);setSavedIds(saveCourseForLater(userId,course.id,!isSaved));setNotice('');}catch{setNotice('Could not save the course. Check browser storage and try again.');}}}>{savedIds.has(course.id)?<BookmarkCheck size={19} className="text-primary-700 dark:text-primary-200" />:<Bookmark size={19} />}</button></div>
          <h3 className="font-semibold text-lg tracking-tight"><Link to={`/courses/${course.id}`} className="hover:text-primary-600 rounded">{course.title}</Link></h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 line-clamp-2 leading-relaxed">{course.description}</p>
          <div className="text-xs text-gray-500 flex flex-wrap items-center gap-2 mt-5 mb-5"><span className="capitalize">{course.level}</span><span aria-hidden="true">·</span><span>{course.modules.length} modules</span><span aria-hidden="true">·</span><span>{course.duration}</span></div>
          <div className="mt-auto pt-4 border-t border-gray-100 dark:border-gray-700">
            {enrolled&&<div className="mb-4"><div className="flex justify-between text-xs text-gray-500 mb-2"><span className="inline-flex gap-1.5 items-center"><Check className="w-3 h-3" />In your library</span><span>{progress.percentage}%</span></div><Progress value={progress.percentage} size="sm" /></div>}
            <Button variant={enrolled?'primary':'outline'} className="w-full justify-between" onClick={()=>{try{if(user?.role==='student'&&!enrolled)enrollInCourse(userId,course.id);navigate(teaching?trainerDestination(`/courses/${course.id}`)+(params.get('batch')?'?batch='+encodeURIComponent(params.get('batch')!):''):`/courses/${course.id}`);}catch{setNotice('Could not save enrollment. Check browser storage and try again.');}}}>{enrolled&&progress.percentage===100?'Review course':enrolled?'Continue learning':user?.role==='student'?'Start this track':'View curriculum'}<ArrowRight className="w-4 h-4" /></Button>
          </div>
        </article>;
      })}
    </div>}
    {matches.length>visible&&<div className="text-center py-3"><Button variant="outline" onClick={()=>setVisible(v=>v+12)}>Show {Math.min(12,matches.length-visible)} more tracks</Button><p className="text-xs text-gray-500 mt-3">Showing {Math.min(visible,matches.length)} of {matches.length}</p></div>}
  </div>;
}
