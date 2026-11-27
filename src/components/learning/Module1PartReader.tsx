import {LogQueryBuilder} from './LogQueryBuilder';
import {createPortal} from 'react-dom';
import React,{useEffect,useId,useMemo,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,Check,CheckCircle2,Clock,List,ClipboardList} from 'lucide-react';
import {splitModule1Parts,getModule1Position,saveModule1Position,subpartId,subpartProgress} from '../../lib/module1Parts';
import {MarkdownViewer} from '../ui/MarkdownViewer';
import {Button} from '../ui/Button';
import {Progress} from '../ui/Progress';
import {ModuleActivitiesSection} from './ModuleActivitiesSection';
export function Module1PartReader({readOnly=false,moduleNumber=1,content,userId,checkedParts,guideComplete,onCheckParts,onComplete}:{readOnly?:boolean;moduleNumber?:number;content:string;userId:string;checkedParts:string[];guideComplete:boolean;onCheckParts:(parts:string[])=>boolean;onComplete:()=>void}){
 const {introduction,parts}=useMemo(()=>splitModule1Parts(content,moduleNumber),[content,moduleNumber]);
 const [position,setPosition]=useState(()=>getModule1Position(userId,parts,moduleNumber));const [notice,setNotice]=useState('');
 const [navigationTarget,setNavigationTarget]=useState<HTMLElement|null>(null);
 useEffect(()=>{setNavigationTarget(document.getElementById('reader-part-navigation'));},[]);
 const body=useRef<HTMLElement>(null);const headingId=useId();
 const partIndex=Math.min(position.part,Math.max(0,parts.length-1));const part=parts[partIndex];
 const stepIndex=part?Math.min(position.step,part.steps.length-1):0;const step=part?.steps[stepIndex];
 const progress=subpartProgress(parts,checkedParts,guideComplete);
 const checked=new Set(parts.filter(item=>item.steps.every((_,i)=>progress.checked.has(subpartId(item,i)))).map(item=>item.id));
 useEffect(()=>{if(!part)return;try{saveModule1Position(userId,part.id,stepIndex,moduleNumber);}catch{setNotice('Your browser could not save your place. Keep this page open to continue.');}
   body.current?.closest('[data-reader-scroll]')?.scrollTo({top:0,behavior:'auto'});body.current?.focus({preventScroll:true});
 },[userId,moduleNumber,part?.id,stepIndex]);
 if(!part||!step)return <MarkdownViewer content={content} compactTitle/>;
 const go=(part:number,step=0)=>setPosition({part,step});
 const lastStep=stepIndex===part.steps.length-1;const lastPart=partIndex===parts.length-1;
 const next=()=>lastStep?go(partIndex+1):go(partIndex,stepIndex+1);
 const toggleStep=()=>{const updated=new Set(progress.checked);const id=subpartId(part,stepIndex);updated.has(id)?updated.delete(id):updated.add(id);onCheckParts([...updated]);};
 return <div className="m1-study-path">
   {navigationTarget?createPortal(<nav className="reader-topic-switcher" aria-label="Jump to part or subpart">
    <label><span>Part</span><select aria-label="Choose another part" value={partIndex} onChange={event=>go(Number(event.target.value),0)}>{parts.map((item,index)=><option value={index} key={item.id}>{index+1}. {item.title}</option>)}</select></label>
    <label><span>Subpart</span><select aria-label="Choose another subpart" value={stepIndex} onChange={event=>go(partIndex,Number(event.target.value))}>{part.steps.map((item,index)=><option value={index} key={item.number}>{item.number} · {item.title}</option>)}</select></label>
   </nav>,navigationTarget):null}

   <section className="m1-study-summary" aria-label={`Module ${moduleNumber} reading progress`}><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-semibold">Module {moduleNumber} · Parts & subparts</p>{!readOnly&&<span className="text-xs tabular-nums">{progress.done}/{progress.total} subparts completed · {progress.percent}%</span>}</div>{!readOnly&&<Progress className="mt-3" value={progress.done} max={progress.total} size="sm" label={`Module ${moduleNumber} subpart completion`}/>}<p className="text-xs text-gray-600 dark:text-gray-400 mt-3">Learn the basics first. Advanced sections and reference material come later. Practise on a disposable training VM. {readOnly?'Teaching preview keeps student learning records separate.':'Checkpoints record your own review, not a test score.'}</p></section>
   <nav aria-label={`Module ${moduleNumber} parts`} className="m1-part-menu"><details><summary><List size={16}/>Module contents <span>{parts.length} parts · {parts.reduce((sum,item)=>sum+item.steps.length,0)} named subparts</span></summary><ol>{parts.map((item,index)=><li key={item.id}><details open={index===partIndex}><summary><span className="m1-part-number">{checked.has(item.id)?<Check size={15}/>:String(index+1).padStart(2,'0')}</span><span><strong>{item.title}</strong><small>{item.stage} · {item.steps.length} subparts</small></span></summary><ol className="m1-subpart-outline">{item.steps.map((subpart,subIndex)=><li key={subpart.number}><button type="button" aria-current={index===partIndex&&subIndex===stepIndex?'step':undefined} onClick={event=>{go(index,subIndex);event.currentTarget.closest('.m1-part-menu > details')?.removeAttribute('open');}}><span>{subpart.number}</span><span>{subpart.title}</span></button></li>)}</ol></details></li>)}</ol></details></nav>
   <header className="m1-part-heading"><p>{part.stage} · Part {partIndex+1} of {parts.length}</p><h2>{part.title}</h2><div><span>Subpart {step.number} · {stepIndex+1} of {part.steps.length}</span><span><Clock size={13}/>About {step.minutes} min reading · practice time varies</span></div>{!readOnly&&<label className="reader-subpart-check"><input type="checkbox" checked={progress.checked.has(subpartId(part,stepIndex))} onChange={toggleStep}/>Mark subpart {step.number} complete</label>}</header>
   <nav className="m1-subpart-list" aria-label="Subparts in this part"><p>In this part</p><ol>{part.steps.map((item,index)=><li key={item.number}><button type="button" aria-current={index===stepIndex?'step':undefined} onClick={()=>go(partIndex,index)}><span className="m1-subpart-number">{item.number}</span><span>{item.title}</span><span className="m1-subpart-current">{progress.checked.has(subpartId(part,index))?'Completed':index===stepIndex?'Reading now':'Open'}</span></button></li>)}</ol></nav>
   <section ref={body} tabIndex={-1} aria-labelledby={headingId} className="m1-current-step"><h3 className="sr-only" id={headingId}>{step.title}</h3>{partIndex===0&&stepIndex===0&&<MarkdownViewer compactTitle content={introduction.replace(/^# [^\n]*\n/,'')}/>}<MarkdownViewer compactTitle content={step.content.replace(/^## [^\n]*\n/,'')}/>{moduleNumber===9&&partIndex===5&&<LogQueryBuilder/>}</section>
   <footer className="m1-step-controls"><Button variant="outline" disabled={partIndex===0&&stepIndex===0} onClick={()=>stepIndex?go(partIndex,stepIndex-1):go(partIndex-1,parts[partIndex-1].steps.length-1)}><ArrowLeft size={15}/>Previous subpart</Button>{(!lastStep||!lastPart)&&<Button onClick={next}>{lastStep?'Next part':'Next subpart'}<ArrowRight size={15}/></Button>}</footer>
   {lastStep&&<p className="m1-pause-note">A good place to pause. {readOnly?'Your preview position is saved in this browser.':'Your subpart position is saved in this browser; signed-in checkpoints sync with your account.'}</p>}
   {!readOnly&&checked.size===parts.length&&<section className="m1-finish"><CheckCircle2 size={24}/><div><h3>{guideComplete?`Module ${moduleNumber} is complete`:'You’ve completed every subpart'}</h3><p>{guideComplete?'Revisit any part whenever you need a refresher.':'Review anything you need, then mark the module complete.'}</p></div>{!guideComplete&&<Button onClick={onComplete}>Complete Module {moduleNumber}<Check size={15}/></Button>}</section>}
   {notice&&<p role="status" className="text-xs text-amber-800 dark:text-amber-200 mt-3">{notice}</p>}
   <details className="mt-8 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden bg-gray-50/50 dark:bg-gray-900/40 p-4">
     <summary className="font-semibold text-xs cursor-pointer text-gray-900 dark:text-gray-100 flex items-center justify-between">
       <span className="flex items-center gap-2">
         <ClipboardList size={15} className="text-primary-600" />
         <span>Module {moduleNumber} Practice (3 Assignments & 4 Practical Tasks)</span>
       </span>
       <span className="text-[11px] text-primary-600 dark:text-primary-400 font-medium">Open Activities</span>
     </summary>
     <div className="pt-4">
       <ModuleActivitiesSection
         moduleNumber={moduleNumber}
         moduleTitle={`Module ${moduleNumber}`}
         userId={userId}
         readOnly={readOnly}
       />
     </div>
   </details>
 </div>;
}
