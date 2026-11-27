import {useAuth} from '../context/AuthContext';
import {AssignedCurriculum} from './student/AssignedCurriculum';
import React from 'react';
import {WorkspaceLink as Link} from '../components/learning/WorkspaceLink';
import {ArrowLeft,ArrowRight,BookOpen} from 'lucide-react';
import {platformCourses} from '../data/platformCourses';
import type {MainCourseId} from '../data/platformCourses';
import {DevOpsTracksPage} from './DevOpsTracksPage';
import {SystemDesignPage} from './SystemDesignPage';
import {mainCourseIcons} from './CoursesPage';
export function MainCoursePage({courseId}:{courseId:MainCourseId}){
 const {user}=useAuth();
 const course=platformCourses.find(row=>row.id===courseId)!;
 if(course.id==='devops'&&user?.role==='student')return <AssignedCurriculum/>;
 if(course.id==='devops')return <DevOpsTracksPage/>;
 if(course.id==='system-design')return <SystemDesignPage/>;
 const Icon=mainCourseIcons[course.id];
 return <div className={'main-course-library main-course-'+course.tone}>
  <nav aria-label="Breadcrumb" className="main-course-breadcrumb"><Link to="/courses"><ArrowLeft size={15}/>All courses</Link><span aria-hidden="true">/</span><span>{course.title}</span></nav>
  <header className="main-course-detail-hero"><span className="main-course-icon"><Icon size={28}/></span><p className="workspace-eyebrow">Main course · OrivianCampus</p><h1>{course.title}</h1><h2>{course.tagline}</h2><p>{course.description}</p><span className="main-course-status">Curriculum planned · Lessons not yet published</span></header>
  <section className="main-course-outline"><div><p className="workspace-eyebrow">Course direction</p><h2>What this course will cover</h2><p className="workspace-muted mt-3">These are planned learning areas. Tracks, modules, labs and assessments will appear here as the curriculum is added.</p></div><ol>{course.learningAreas.map((area,i)=><li key={area}><span>{String(i+1).padStart(2,'0')}</span><strong>{area}</strong><small>Planned</small></li>)}</ol></section>
  <section className="main-course-next"><BookOpen size={23}/><div><h2>Ready to learn today?</h2><p>Explore the DevOps course with its 20 existing tracks, including Linux, networking, cloud foundations and reliability.</p></div><Link className="main-course-open" to="/courses/devops">Explore DevOps<ArrowRight size={17}/></Link></section>
 </div>;
}
