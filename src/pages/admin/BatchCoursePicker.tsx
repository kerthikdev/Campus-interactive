import React,{useId,useState} from 'react';
import {Activity,BookOpen,Cloud,Layers,Network,Sparkles} from 'lucide-react';
import {platformCourses} from '../../data/platformCourses';
import type {MainCourse} from '../../data/platformCourses';

type Track={id:string;title:string;parentCourseId?:string;modules:{lessons:unknown[]}[]};
const icons={devops:Layers,cloud:Cloud,'system-design':Network,sre:Activity,ai:Sparkles};
export function batchCurriculumGroups(tracks:Track[]){
 return platformCourses.map(course=>({...course,tracks:tracks.filter(track=>track.parentCourseId?track.parentCourseId===course.id:course.trackIds.includes(track.id))}));
}
// Course-scoped selection keeps choices in other courses when switching views.
export function selectCourseTracks(selected:string[],trackIds:string[],include:boolean){
 return include?[...new Set([...selected,...trackIds])]:selected.filter(id=>!trackIds.includes(id));
}

export function CourseTrackChoices({course,tracks,selected,onChange}:{course:MainCourse;tracks:Track[];selected:string[];onChange:(ids:string[])=>void}){
 const [query,setQuery]=useState('');
 const count=tracks.filter(track=>selected.includes(track.id)).length;
 const rows=tracks.filter(track=>track.title.toLowerCase().includes(query.trim().toLowerCase()));
 if(!tracks.length)return <div className="batch-curriculum-empty"><BookOpen size={24}/><h3>{course.title} tracks are coming next</h3><p>This course has no published tracks yet. Add its tracks before assigning it to a batch.</p><div>{course.learningAreas.map(area=><span key={area}>{area}</span>)}</div><small>Your selections in other courses are retained.</small></div>;
 return <div className="batch-curriculum-tracks"><div className="batch-curriculum-track-heading"><div><p className="mp-eyebrow">2 · Choose tracks</p><h3>{course.title} tracks</h3></div><span role="status">{count} of {tracks.length} selected</span></div><div className="batch-course-toolbar"><input aria-label={'Find '+course.title+' tracks'} type="search" placeholder={'Find a '+course.title+' track…'} value={query} onChange={e=>setQuery(e.target.value)}/><button type="button" onClick={()=>onChange(selectCourseTracks(selected,tracks.map(track=>track.id),true))}>Select all {tracks.length}</button><button type="button" disabled={!count} onClick={()=>onChange(selectCourseTracks(selected,tracks.map(track=>track.id),false))}>Clear {course.title}</button></div><p className="batch-course-selection" role="status">{count} of {tracks.length} {course.title} tracks selected</p><div className="batch-course-options">{rows.map(track=><label key={track.id}><input type="checkbox" checked={selected.includes(track.id)} onChange={()=>onChange(selectCourseTracks(selected,[track.id],!selected.includes(track.id)))}/><span>{track.title}<small>{track.modules.length} modules · {track.modules.reduce((sum,module)=>sum+module.lessons.length,0)} lessons</small></span></label>)}</div>{!rows.length&&<p className="batch-course-selection">No matching tracks. Your selection is retained.</p>}</div>;
}

export function BatchCoursePicker({courses,selected,onChange}:{courses:Track[];selected:string[];onChange:(ids:string[])=>void}){
 const groups=batchCurriculumGroups(courses),panelId=useId();
 const [activeId,setActiveId]=useState<string|null>(()=>groups.find(course=>course.tracks.some(track=>selected.includes(track.id)))?.id||null);
 const active=groups.find(course=>course.id===activeId);
 const selectedGroups=groups.filter(course=>course.tracks.some(track=>selected.includes(track.id)));
 return <fieldset className="batch-course-picker batch-curriculum-picker"><legend>Batch curriculum · courses & tracks</legend><div className="batch-curriculum-intro"><p className="mp-eyebrow">1 · Choose a course</p><h2>Five courses. Tracks inside each.</h2><p>Open a course, then select the tracks your batch will study.</p></div><div className="batch-main-course-grid" aria-label="Five main courses">{groups.map(course=>{const Icon=icons[course.id];const count=course.tracks.filter(track=>selected.includes(track.id)).length;return <button type="button" key={course.id} aria-pressed={activeId===course.id} aria-controls={panelId} onClick={()=>setActiveId(course.id)}><Icon size={22}/><strong>{course.title}</strong><small>{course.tracks.length?course.tracks.length+' tracks':'Tracks coming soon'}</small>{count>0&&<span className="batch-course-count">{count} selected</span>}</button>;})}</div><section id={panelId} aria-label={active?active.title+' track selection':'Track selection'}>{active?<CourseTrackChoices key={active.id} course={active} tracks={active.tracks} selected={selected} onChange={onChange}/>:<div className="batch-curriculum-start"><Layers size={22}/><p>Select one of the five courses above to browse its tracks.</p><small>DevOps currently contains all 20 published tracks.</small></div>}</section><div className="batch-curriculum-summary"><div><strong role="status">{selectedGroups.length} {selectedGroups.length===1?'course':'courses'} · {selected.length} {selected.length===1?'track':'tracks'} selected</strong><p>{selectedGroups.length?selectedGroups.map(course=>course.title+' · '+course.tracks.filter(track=>selected.includes(track.id)).length+' tracks').join(' / '):'Choose at least one published track to create the batch.'}</p></div>{selected.length>0&&<button type="button" onClick={()=>onChange([])}>Clear all selections</button>}</div><p className="batch-course-selection">Selected tracks become this batch’s pinned curriculum and progress requirements.</p></fieldset>;
}
