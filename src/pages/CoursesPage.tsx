import {AssignedCurriculum} from './student/AssignedCurriculum';
import React, {useEffect,useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {WorkspaceLink as Link} from '../components/learning/WorkspaceLink';
import {ArrowRight,BookOpen,Cloud,Layers3,Search,ShieldCheck,Sparkles,Workflow} from 'lucide-react';
import {DevOpsTracksPage} from './DevOpsTracksPage';
import {useAuth} from '../context/AuthContext';
import {mockCourses} from '../data/mockData';
import {findMainCourses,mainCourseProgress,platformCourses,tracksForCourse} from '../data/platformCourses';
import {fetchUserProgressFromBackend,getUserCompletedLessons} from '../lib/userProgress';
export const mainCourseIcons={devops:Workflow,cloud:Cloud,'system-design':Layers3,sre:ShieldCheck,ai:Sparkles};
export function CoursesPage(){
 const {user}=useAuth();const [params,setParams]=useSearchParams();const [,update]=useState(0);
 useEffect(()=>{if(user?.id&&user.role==='student')void fetchUserProgressFromBackend(user.id).then(()=>update(v=>v+1));},[user?.id]);
 const query=params.get('q')||'',courses=findMainCourses(query,mockCourses),completed=user?.role==='trainer'?new Set<string>():getUserCompletedLessons(user?.id||'guest');
 if(user?.role==='student')return <AssignedCurriculum/>;
 if(params.get('collection')==='saved')return <DevOpsTracksPage/>;
 return <div className="main-course-library">
  <header className="main-course-intro"><div><p className="workspace-eyebrow">OrivianCampus · Learning library</p><h1>{user?.role==='trainer'?<>Teaching library.<br/><span>Five directions to explore.</span></>:<>One campus.<br/><span>Five directions to grow.</span></>}</h1><p>Choose what you want to build next. Each course brings its tracks, modules and lessons together in one focused learning path.</p></div><div className="main-course-structure" aria-label="Learning structure"><BookOpen size={22}/><strong>Your path, made clear</strong><p>Course <ArrowRight size={13}/> Track <ArrowRight size={13}/> Module <ArrowRight size={13}/> Lesson</p><small>Start with one course. Progress one step at a time.</small></div></header>
  <div className="main-course-library-toolbar"><div><h2>Choose your course</h2><p>{platformCourses.length} main courses · DevOps contains all {mockCourses.length} existing tracks</p></div><label className="main-course-search"><Search size={18}/><span className="sr-only">Search courses and tracks</span><input type="search" placeholder="Find a course or track…" value={query} onChange={e=>{const next=new URLSearchParams(params);if(e.target.value)next.set('q',e.target.value);else next.delete('q');setParams(next,{replace:true});}}/></label></div>
  <p className="sr-only" role="status">{courses.length} main courses found</p>
  <div className="main-course-grid">{courses.map(course=>{
    const Icon=mainCourseIcons[course.id],tracks=tracksForCourse(course,mockCourses),progress=mainCourseProgress(course,mockCourses,completed),modules=tracks.reduce((n,t)=>n+t.modules.length,0);
    const matched=query.trim()?tracks.filter(track=>[track.title,track.description,...track.tags].join(' ').toLowerCase().includes(query.trim().toLowerCase())):[];
    return <article key={course.id} className={'main-course-card main-course-'+course.tone+(course.id==='devops'?' main-course-featured':'')}>
      <div className="main-course-card-top"><span className="main-course-icon"><Icon size={25}/></span><span className="main-course-status">{tracks.length?'Learning available':'Curriculum planned'}</span></div>
      <div className="main-course-card-copy"><p className="main-course-number">Course {String(platformCourses.indexOf(course)+1).padStart(2,'0')}</p><h3><Link to={'/courses/'+course.id}>{course.title}</Link></h3><p className="main-course-tagline">{course.tagline}</p><p className="main-course-description">{course.description}</p></div>
      {tracks.length?<><div className="main-course-counts"><span><strong>{tracks.length}</strong> tracks</span><span><strong>{modules}</strong> modules</span><span><strong>{progress.total}</strong> lessons</span></div>{progress.completed>0&&<div className="main-course-progress"><span>{progress.completed} of {progress.total} lessons complete</span><strong>{progress.percentage}%</strong><progress aria-label="DevOps course progress" max={100} value={progress.percentage}/></div>}{matched.length>0&&<div className="main-course-matches"><p>Matching DevOps tracks</p>{matched.slice(0,3).map(track=><Link key={track.id} to={'/courses/'+track.id}>{track.title}<ArrowRight size={13}/></Link>)}</div>}</>:<div className="main-course-areas">{course.learningAreas.slice(0,3).map(area=><span key={area}>{area}</span>)}</div>}
      <Link className="main-course-open" to={'/courses/'+course.id}>{tracks.length?(progress.completed?'Continue DevOps':'Explore DevOps tracks'):'View course outline'}<ArrowRight size={18}/></Link>
    </article>;
  })}</div>
  {!courses.length&&<section className="workspace-panel p-8 text-center"><Search size={24} className="mx-auto mb-3"/><h2>No matching course or track</h2><p className="workspace-muted mt-2">Try Linux, DevOps, Cloud, System Design, SRE or AI.</p><button className="main-course-open mx-auto mt-5" onClick={()=>setParams({})}>Clear search<ArrowRight size={16}/></button></section>}
 </div>;
}
