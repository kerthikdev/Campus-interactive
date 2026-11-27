import React from 'react';
import {syllabusLessons} from '../../lib/syllabusDelivery';
import {mockCourses} from '../../data/mockData';
import {splitGuideSections} from '../../lib/guideSections';
import './syllabusContentSelect.css';
export type TeachingContentSelection={courseId:string;moduleId:string;lessonId:string;lessonIds?:string[];selectedParts?:Record<string,number[]>};
export function SyllabusContentSelect({batch,value,change}:{batch:any;value:TeachingContentSelection;change:(value:TeachingContentSelection,row?:any)=>void}){
 const rows=syllabusLessons(batch),tracks=[...new Map<string,string>(rows.map((r:any)=>[r.courseId,r.courseTitle])).entries()];
 const modules=[...new Map<string,string>(rows.filter((r:any)=>r.courseId===value.courseId).map((r:any)=>[r.moduleId,r.moduleTitle])).entries()];
 const lessons=rows.filter((r:any)=>r.courseId===value.courseId&&r.moduleId===value.moduleId),selected=value.lessonIds|| (value.lessonId?[value.lessonId]:[]),parts=value.selectedParts||{};
 const update=(ids:string[],nextParts=parts)=>change({...value,lessonId:ids[0]||'',lessonIds:ids,selectedParts:nextParts},rows.find((row:any)=>row.lessonId===ids[0]));
 const toggle=(id:string,on:boolean)=>{const next={...parts};delete next[id];update(on?[...new Set([...selected,id])]:selected.filter(value=>value!==id),next);};
 return <section className="trainer-content-selector"><h3>Choose what you’ll teach</h3><p>Select a track and module, then check one or more lessons or guide chapters for this class.</p><div className="mp-form-grid"><label className="mp-field"><span>Track</span><select value={value.courseId} onChange={e=>change({courseId:e.target.value,moduleId:'',lessonId:'',lessonIds:[],selectedParts:{}})}><option value="">Choose a track</option>{tracks.map(([id,title])=><option key={id} value={id}>{title}</option>)}</select></label><label className="mp-field"><span>Module</span><select value={value.moduleId} disabled={!value.courseId} onChange={e=>change({...value,moduleId:e.target.value})}><option value="">Choose a module</option>{modules.map(([id,title])=><option key={id} value={id}>{title}</option>)}</select></label></div>
 <fieldset className="teaching-content-checks" disabled={!value.moduleId}><legend>Content / lessons · select multiple</legend>{!value.moduleId?<p>Choose a module to see its content.</p>:<><div className="teaching-selection-actions"><span>{selected.length} lesson{selected.length===1?'':'s'} selected</span><button type="button" onClick={()=>update([...new Set([...selected,...lessons.map((row:any)=>row.lessonId)])],Object.fromEntries(Object.entries(parts).filter(([id])=>!lessons.some((row:any)=>row.lessonId===id))))}>Select all in module</button><button type="button" onClick={()=>update([], {})}>Clear all</button></div>{lessons.map((row:any)=>{
 const guide=mockCourses.find(course=>course.id===row.courseId)?.modules.flatMap(module=>module.lessons).find(lesson=>lesson.id===row.lessonId);
 const chapters=guide?.type==='guide'?splitGuideSections(guide.content||'').sections:[];
 const chosen=selected.includes(row.lessonId),chapterIds=parts[row.lessonId];
 return <div key={row.lessonId} className="teaching-lesson-option"><label><input type="checkbox" checked={chosen} onChange={e=>toggle(row.lessonId,e.target.checked)}/><span>{row.lessonTitle}<small>{chosen?(chapterIds?.length?chapterIds.length+' chapters selected':'Whole lesson selected'):'Select lesson'}</small></span></label>{chapters.length>0&&<details open={chosen}><summary>Choose individual chapters · {chapters.length} available</summary><div className="teaching-chapter-options">{chapters.map((chapter,index)=>{const id=index+1;return <label key={id}><input type="checkbox" checked={chosen&&(!chapterIds||chapterIds.includes(id))} onChange={e=>{
 const existing=chosen?(chapterIds||chapters.map((_,i)=>i+1)):[];const next=e.target.checked?[...new Set([...existing,id])]:existing.filter(value=>value!==id);const nextParts={...parts};if(next.length)nextParts[row.lessonId]=next;else delete nextParts[row.lessonId];update(next.length?[...new Set([...selected,row.lessonId])]:selected.filter(value=>value!==row.lessonId),nextParts);
 }}/><span>{chapter.title}</span></label>;})}</div></details>}</div>;
 })}</>}</fieldset>{selected.length>0&&<p className="teaching-content-note">Selections stay checked when you browse another module in this track. The first selected lesson is the primary curriculum link.</p>}
 </section>;
}
