import React,{useState} from 'react';
import {LayoutGrid,List,CalendarDays,Flag,MessageCircle,ArrowUpRight,GripVertical} from 'lucide-react';
import {studentBoardColumns,studentBoardColumn,studentBoardCanMove} from '../../lib/studentWorkBoard';
import {label} from '../../lib/workV6';
import {workApi} from './shared';
import './studentWorkBoard.css';
export function StudentWorkBoard({rows,open,refresh}:{rows:any[];open:(id:string)=>void;refresh:()=>void}){
 const [layout,setLayout]=useState<'board'|'list'>('board'),[dragging,setDragging]=useState(''),[saving,setSaving]=useState(''),[error,setError]=useState('');
 const [blocker,setBlocker]=useState<any>(null),[note,setNote]=useState('');
 const move=async(row:any,status:string,blockerNote=row.boardPosition?.note||'')=>{
  if(saving||!studentBoardCanMove(row)||['review','completed'].includes(status))return;
  if(status==='blocked'&&!blocker){setBlocker(row);setNote(blockerNote);return;}
  setSaving(row.id);setError('');
  try{await workApi('','/assignments/'+row.id+'/board-position','PUT',{status,note:blockerNote,revision:row.boardPosition?.revision??null});setBlocker(null);setNote('');refresh();}
  catch(e){setError((e as Error).message);refresh();}finally{setSaving('');setDragging('');}
 };
 const date=(row:any)=>{const value=new Date(row.dueAt);return Number.isNaN(value.getTime())?'No deadline':value.toLocaleDateString(undefined,{month:'short',day:'numeric'});};
 const card=(row:any)=><article key={row.id} className={'student-issue-card'+(saving===row.id?' is-saving':'')} draggable={!saving&&studentBoardCanMove(row)} onDragStart={event=>{setDragging(row.id);event.dataTransfer.setData('text/plain',row.id);event.dataTransfer.effectAllowed='move';}} onDragEnd={()=>setDragging('')}>
  <div className="student-issue-meta"><span className={'student-issue-kind kind-'+row.type}>{label(row.type)}</span><span>{row.mandatory&&<Flag size={12}/>}<GripVertical size={13}/></span></div>
  <button type="button" className="student-issue-title" onClick={()=>open(row.id)}>{row.title}<ArrowUpRight size={14}/></button>
  <p className="student-issue-batch">{row.batchName}</p>
  {['changes_requested','not_yet_passed'].includes(row.state)&&<span className="student-issue-revision">Trainer requested updates</span>}
  {studentBoardColumn(row)==='blocked'&&<div className="student-issue-doubt"><MessageCircle size={13}/><p>{row.boardPosition?.note}</p></div>}
  <div className="student-issue-labels"><span>{row.courseTitle}</span>{row.effortMinutes>0&&<span>{row.effortMinutes} min</span>}</div>
  <footer><span className={row.overdue?'student-issue-overdue':''}><CalendarDays size={12}/>{date(row)}{row.overdue?' · Overdue':''}</span><span title={row.trainerName} className="student-issue-avatar">{(row.trainerName||'T').slice(0,1)}</span></footer>
  {studentBoardCanMove(row)?<label className="student-issue-move"><span className="sr-only">Move {row.title}</span><select aria-label={'Move '+row.title} value={studentBoardColumn(row)} disabled={Boolean(saving)} onChange={event=>void move(row,event.target.value)}>{studentBoardColumns.slice(0,4).map(column=><option value={column.id} key={column.id}>{column.title}</option>)}</select>{studentBoardColumn(row)==='blocked'&&<button type="button" disabled={Boolean(saving)} onClick={()=>{setBlocker(row);setNote(row.boardPosition.note);}}>Edit doubt</button>}</label>:<small className="student-issue-review-note">{row.state==='completed'?'Completed through the work review process':'Awaiting trainer review'}</small>}
 </article>;
 return <section className="student-work-board" aria-label="Student delivery board">
  <div className="student-board-heading"><div><p>WORKSPACE / DELIVERY</p><h2>Your work board <span>{rows.length}</span></h2><small>Plan your work, surface doubts and follow each activity through review.</small></div><div className="student-board-switch"><button type="button" aria-pressed={layout==='board'} onClick={()=>setLayout('board')}><LayoutGrid size={14}/>Board</button><button type="button" aria-pressed={layout==='list'} onClick={()=>setLayout('list')}><List size={14}/>List</button></div></div>
  <div className="student-board-summary">{studentBoardColumns.map(column=><span key={column.id}><i className={'issue-dot dot-'+column.id}/>{rows.filter(row=>studentBoardColumn(row)===column.id).length} {column.title}</span>)}</div>
  <p className="student-board-note">Move cards by dragging or using their status menu. Doubts are personal planning notes; open an activity’s Questions tab to ask your trainer. Review and completion follow the actual submission workflow.</p>
  {error&&<p role="alert" className="work-error">{error}</p>}
  {layout==='board'?<div className="student-kanban-columns">{studentBoardColumns.map(column=><section className={'student-kanban-column column-'+column.id} key={column.id} aria-label={column.title} onDragOver={event=>{if(!['review','completed'].includes(column.id)&&dragging)event.preventDefault();}} onDrop={event=>{event.preventDefault();const row=rows.find(item=>item.id===dragging);if(row)void move(row,column.id);}}><header><strong><i className={'issue-dot dot-'+column.id}/>{column.title}</strong><span>{rows.filter(row=>studentBoardColumn(row)===column.id).length}</span></header><p>{column.hint}</p><div>{rows.filter(row=>studentBoardColumn(row)===column.id).map(card)}</div>{!rows.some(row=>studentBoardColumn(row)===column.id)&&<div className="student-kanban-empty">{column.id==='completed'?'Verified work appears here':column.id==='review'?'Submitted work appears here':'No work in this column'}</div>}</section>)}</div>:<div className="student-issue-list">{rows.length?rows.map(card):<p>No matching work. Assigned activities appear here when published.</p>}</div>}
  {blocker&&<div className="student-blocker-overlay"><section role="dialog" aria-modal="true" aria-labelledby="student-blocker-title"><h3 id="student-blocker-title">What is blocking you?</h3><p>{blocker.title}</p><label>Your doubt or blocker<textarea autoFocus value={note} maxLength={2000} rows={5} onChange={event=>setNote(event.target.value)} placeholder="Describe what you tried and where you need help. Do not include credentials."/></label><small>Saved privately on your planning board. Use Questions inside the activity when you want to send this to your trainer.</small><div><button type="button" disabled={Boolean(saving)||note.trim().length<5} onClick={()=>void move(blocker,'blocked',note)}>Save blocker</button><button type="button" disabled={Boolean(saving)} onClick={()=>setBlocker(null)}>Cancel</button></div></section></div>}
 </section>;
}
