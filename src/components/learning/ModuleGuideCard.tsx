import React,{useId,useState} from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, Search } from 'lucide-react';
import type { Lesson, Module } from '../../types';
import { splitGuideSections } from '../../lib/guideSections';
import { splitModule1Parts,subpartId,subpartProgress } from '../../lib/module1Parts';
import { Progress } from '../ui/Progress';
import { Button } from '../ui/Button';
export function ModuleGuideCard({module,guide,completed,onRead,checkedPartCount=0,hasReadingProgress=false,checkedSubparts=[],onCheckSubparts}:{module:Module;guide:Lesson;completed:boolean;onRead:(position?:{partId:string;step:number})=>void;checkedPartCount?:number;hasReadingProgress?:boolean;checkedSubparts?:string[];onCheckSubparts?:(ids:string[])=>void}) {
  const segmented=['l_1_guide','l_2_guide','l_3_guide','l_4_guide','l_5_guide','l_6_guide','l_7_guide','l_8_guide','l_9_guide'].includes(guide.id);
  const parts=segmented?splitModule1Parts(guide.content||'',module.order).parts:[];
  const [expanded,setExpanded]=useState(false);
  const [query,setQuery]=useState('');
  const [remaining,setRemaining]=useState(false);
  const [selectedPart,setSelectedPart]=useState<string|null>(null);
  const contentsId=useId();
  const progress=subpartProgress(parts,checkedSubparts,completed);
  if(!segmented){
    const count=splitGuideSections(guide.content||'').sections.length;
    return <article className="workspace-panel overflow-hidden"><div className="p-5 sm:p-6"><p className="text-xs text-gray-500 mb-2">Module {module.order}</p><h3 className="font-semibold">{module.title}</h3><p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{guide.description}</p></div><div className="px-5 py-4 border-t border-gray-200 dark:border-gray-700 flex flex-wrap items-center justify-between gap-3"><span className="text-xs text-gray-500">{completed?'Completed':`${count} sections · 1 guide`}</span><Button onClick={()=>onRead()}>Read the complete module guide<ArrowRight size={16}/></Button></div></article>;
  }
  const visibleParts=parts.map((part,index)=>({part,index,steps:part.steps.map((step,stepIndex)=>({step,stepIndex})).filter(({step,stepIndex})=>(!remaining||!progress.checked.has(subpartId(part,stepIndex)))&&`${part.title} ${step.number} ${step.title}`.toLowerCase().includes(query.trim().toLowerCase()))})).filter(item=>item.steps.length);
  const finishedParts=parts.filter(part=>part.steps.every((_,i)=>progress.checked.has(subpartId(part,i)))).length;
  const nextPart=parts.find(part=>part.steps.some((_,i)=>!progress.checked.has(subpartId(part,i))));
  const nextStepIndex=nextPart?nextPart.steps.findIndex((_,i)=>!progress.checked.has(subpartId(nextPart,i))):-1;
  const state=progress.done===progress.total?'complete':progress.done?'active':'new';
  const activePart=visibleParts.some(item=>item.part.id===selectedPart)?selectedPart:visibleParts[0]?.part.id;
  return <article className={`workspace-panel module-learning-card ${expanded?'is-expanded':''}`}>
    <div className="module-compact-header">
      <h3><button type="button" className="module-header-toggle" aria-expanded={expanded} aria-controls={contentsId} onClick={()=>setExpanded(value=>!value)}>
        <span className={`module-index ${completed?'is-complete':''}`}>{completed?<CheckCircle2 size={22}/>:String(module.order).padStart(2,'0')}</span>
        <span className="module-heading-copy"><span className="module-heading-title">{module.title}</span><span className="module-heading-meta">Module {module.order} <span aria-hidden="true">·</span> {parts.length} parts <span aria-hidden="true">·</span> {progress.total} subparts</span></span>
        <ChevronDown size={18} className={`module-heading-chevron ${expanded?'rotate-180':''}`}/>
      </button></h3>
      <div className="module-compact-action"><Button variant="secondary" aria-label={`${completed?'Review':progress.done||checkedPartCount||hasReadingProgress?'Continue':'Start'} Module ${module.order}`} onClick={()=>onRead()}>{completed?'Review':progress.done||checkedPartCount||hasReadingProgress?'Continue':'Start'}<ArrowRight size={15}/></Button></div>
    </div>
    <section className={`module-completion-summary is-${state}`} aria-label={`Module ${module.order} progress`}>
      <div className="module-completion-main">
        <div className="module-completion-label"><div><span className="module-progress-eyebrow">{state==='complete'?'Module complete':state==='active'?'In progress':'Ready to start'}</span><p><strong>{progress.done}</strong> of {progress.total} completed</p></div><span className="module-completion-percent">{progress.percent}<small>%</small></span></div>
        <Progress value={progress.done} max={progress.total} size="md" color={state==='complete'?'success':'primary'} label={`Module ${module.order} subpart completion`}/>
        <p className="module-completion-caption">{finishedParts} of {parts.length} parts finished <span aria-hidden="true">·</span> {progress.total-progress.done} subparts remaining</p>
      </div>
      <div className="module-next-step">{nextPart&&nextStepIndex>=0?<><p>Your next step</p><button type="button" onClick={()=>onRead({partId:nextPart.id,step:nextStepIndex})}><span><small>Subpart {nextPart.steps[nextStepIndex].number}</small><strong>{nextPart.steps[nextStepIndex].title}</strong></span><ArrowRight size={17}/></button></>:<><CheckCircle2 size={24}/><p>All subparts completed</p><span>Review any part whenever you need it.</span></>}</div>
    </section>
    <section id={contentsId} hidden={!expanded} aria-label={`Module ${module.order} contents`} className="module-subparts-dropdown">
      <div className="module-contents-toolbar"><label className="module-subpart-search"><Search size={15}/><input type="search" aria-label={`Search Module ${module.order} subparts`} value={query} onChange={event=>{setQuery(event.target.value);setSelectedPart(null);}} placeholder="Find a subpart…"/></label><div className="module-view-switch" aria-label="Show subparts"><button type="button" aria-pressed={!remaining} onClick={()=>setRemaining(false)}>All</button><button type="button" aria-pressed={remaining} onClick={()=>setRemaining(true)}>To do <span>{progress.total-progress.done}</span></button></div></div>
      {visibleParts.length>0&&<label className="module-mobile-part-picker">Choose a part<select aria-label={`Choose a part in Module ${module.order}`} value={activePart||''} onChange={event=>setSelectedPart(event.target.value)}>{visibleParts.map(({part,index})=><option key={part.id} value={part.id}>{index+1}. {part.title}</option>)}</select></label>}
      <div className="module-browser" hidden={!visibleParts.length}>
      <nav className="module-browser-navigation" aria-label={`Module ${module.order} parts`}><p className="module-browser-label">Parts <span>{visibleParts.length}</span></p><ol className="module-subparts-groups">{visibleParts.map(({part,index})=>{
        const done=part.steps.filter((_,i)=>progress.checked.has(subpartId(part,i))).length;
        return <li key={part.id}><button type="button" className="module-part-select" id={`${contentsId}-part-button-${index}`} aria-pressed={activePart===part.id} aria-controls={`${contentsId}-${part.id}`} onClick={()=>setSelectedPart(part.id)}>
          <span className={`module-part-marker ${done===part.steps.length?'is-complete':''}`}>{done===part.steps.length?<CheckCircle2 size={16}/>:String(index+1).padStart(2,'0')}</span><span className="module-part-title">{part.title}<small>{done} of {part.steps.length} completed</small><span className="module-part-mini-meter" aria-hidden="true"><span style={{width:`${done/part.steps.length*100}%`}}/></span></span><ArrowRight size={14}/>
        </button></li>;
      })}</ol></nav>
      <div className="module-browser-panels">{visibleParts.map(({part,index,steps})=><section key={part.id} id={`${contentsId}-${part.id}`} hidden={activePart!==part.id} className="module-part-detail" aria-label={`Part ${index+1} subparts`}>
        <header><div><p>Part {index+1} · {steps.length} subparts</p><h4>{part.title}</h4><div className="module-selected-part-progress"><span>{part.steps.filter((_,i)=>progress.checked.has(subpartId(part,i))).length} of {part.steps.length} subparts completed</span><Progress size="sm" value={part.steps.filter((_,i)=>progress.checked.has(subpartId(part,i))).length} max={part.steps.length} label={`Part ${index+1} completion`}/></div></div></header>
        <ol className="module-subparts-links">{steps.map(({step,stepIndex})=>{
          const checked=progress.checked.has(subpartId(part,stepIndex));
          return <li key={step.number} className="module-subpart-row"><label className="module-check-target"><input type="checkbox" className="module-subpart-checkbox" aria-label={`Complete subpart ${step.number}: ${step.title}`} checked={checked} onChange={()=>{const updated=new Set(progress.checked);const id=subpartId(part,stepIndex);updated.has(id)?updated.delete(id):updated.add(id);onCheckSubparts?.([...updated]);}}/></label><button type="button" onClick={()=>onRead({partId:part.id,step:stepIndex})}><span>{step.number}</span><span>{step.title}<small>{checked?'Completed':`${step.minutes} min read`}</small></span><ArrowRight size={14}/></button></li>;
        })}</ol>
      </section>)}</div>
      </div>
      {!visibleParts.length&&<p className="module-empty-state">{query.trim()?'No matching subparts. Try a different search.':'All subparts completed. Switch to All to review.'}</p>}
    </section>
  </article>;
}
