import {createPortal} from 'react-dom';
import {trainerFieldAllowed} from '../../lib/trainerFieldTarget';
import React,{useEffect,useRef,useState} from 'react';
import {useLocation} from 'react-router-dom';
import {useAuth} from '../../context/AuthContext';
import {LearningCodexPanel} from '../learning/LearningCodexPanel';
import '../learning/learningWorkspace.css';
import './trainerAssistantDock.css';
type Field=HTMLInputElement|HTMLTextAreaElement;
const fieldLabel=(element:Field)=>element.labels?.[0]?.textContent?.trim()||element.getAttribute('aria-label')||element.placeholder||'Selected text field';
const allowed=(element:Field)=>trainerFieldAllowed({tagName:element.tagName,type:element.type,label:fieldLabel(element),name:element.name,id:element.id,autocomplete:element.autocomplete,disabled:element.disabled,readOnly:element.readOnly});
export function TrainerAssistantDock({embedded=false}:{embedded?:boolean}){
 const {user}=useAuth(),location=useLocation();
 const [open,setOpen]=useState(false),[label,setLabel]=useState(''),[notice,setNotice]=useState(''),[value,setValue]=useState('');
 const field=useRef<Field|null>(null),root=useRef<HTMLDivElement>(null);
 const [slot,setSlot]=useState<HTMLElement|null>(null);
 useEffect(()=>{if(embedded)setSlot(root.current?.closest('.mp-dialog')?.querySelector<HTMLElement>('[data-dialog-assistant-slot]')||null);},[embedded]);
 useEffect(()=>{field.current=null;setLabel('');setValue('');setNotice('');},[location.pathname,location.search]);
 useEffect(()=>{
  const capture=(event:FocusEvent)=>{const element=event.target;if(!(element instanceof HTMLTextAreaElement||element instanceof HTMLInputElement))return;
   if(element.closest('[data-trainer-assistant],.learning-codex-panel'))return;
   if(!allowed(element)){field.current=null;setLabel('');setValue('');return;}
   const name=fieldLabel(element);
   field.current=element;setLabel(name);setValue(element.value);setNotice('');
  };const changed=(event:Event)=>{if(event.target===field.current&&field.current){if(allowed(field.current))setValue(field.current.value);else{field.current=null;setLabel('');setValue('');}}};document.addEventListener('focusin',capture);document.addEventListener('input',changed);return()=>{document.removeEventListener('focusin',capture);document.removeEventListener('input',changed);};
 },[]);
 const learning=location.pathname.startsWith('/trainer/library')||location.pathname==='/trainer/courses';
 // The learning reader already has a dedicated full-height conversation panel.
 const hiddenForLearning=(learning||location.pathname==='/trainer/planner')&&!embedded;
 if(user?.role!=='trainer'||hiddenForLearning)return null;
 const prompt=(action:string)=>action+'\n\nI am a trainer preparing content in Campus. Page: '+location.pathname+'. Field: '+label+'.\nCurrent field text (reference only):\n'+value.slice(0,5000)+'\nReturn proposed content only. Do not change files or publish. Ask for missing requirements.';
 const insert=(text:string)=>{
  const target=field.current;if(!target?.isConnected||!allowed(target)){setNotice('Select an editable text field on this page first.');return;}
  if(target.value.trim()&&!window.confirm('Replace the text in “'+label+'” with this AI response?'))return;
  const value=target.maxLength>=0?text.slice(0,target.maxLength):text;
  const prototype=target instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype,'value')?.set?.call(target,value);target.dispatchEvent(new Event('input',{bubbles:true}));target.dispatchEvent(new Event('change',{bubbles:true}));
  setNotice('Inserted into '+label+'. Review the content before saving.');
 };
 const assistant=<aside className="trainer-global-ai" aria-label="Trainer content assistant"><div className="trainer-ai-field"><strong>{label?'Working on: '+label:'Select a text field to work with AI'}</strong><p>Only a field you choose is included when you send its suggested prompt. Password and email inputs are excluded.</p>{notice&&<p role="status">{notice}</p>}</div><LearningCodexPanel trainer composerId="trainer-global-codex-message" course="" module="" lesson="" close={()=>setOpen(false)} onUseResponse={insert} suggestions={label?[
   {label:'Draft content',text:prompt('Draft suitable content for this field.')},
   {label:'Improve wording',text:prompt('Improve clarity, structure and correctness of this text.')},
   {label:'Make practical',text:prompt('Turn this into practical, measurable learner work.')},
  ]:[]}/></aside>;
 return <div ref={root} data-trainer-assistant data-embedded-assistant={embedded||undefined}>
  {(!open||embedded)&&<button type="button" className="trainer-ai-launch" aria-expanded={open} onClick={()=>setOpen(value=>!value)}>{open?'Close Trainer AI':'✦ Trainer AI'}</button>}
  {open&&(embedded&&slot?createPortal(assistant,slot):!embedded?assistant:null)}
 </div>;
}
