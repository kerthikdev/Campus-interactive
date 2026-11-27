import React,{useEffect,useState} from 'react';
import {WorkspaceLink as Link} from '../components/learning/WorkspaceLink';
import {ArrowLeft,ArrowRight,BookOpen,CheckCircle2,ChevronRight,Component,Layers3,Network,Pause,Play,ShieldCheck} from 'lucide-react';
import {systemDesignModules,systemDesignPrinciples} from '../data/systemDesignCourse';

export function SystemDesignPage(){
 const [active,setActive]=useState(systemDesignModules[0].id);
 const [diagramStep,setDiagramStep]=useState(0);
 const [isPlaying,setIsPlaying]=useState(false);
 const module=systemDesignModules.find(item=>item.id===active) || systemDesignModules[0];
 useEffect(()=>{setDiagramStep(0);setIsPlaying(false)},[module.id]);
 useEffect(()=>{
  if(!isPlaying)return;
  const timer=window.setTimeout(()=>{
   if(diagramStep===module.diagram.steps.length-1){setIsPlaying(false);return}
   setDiagramStep(value=>value+1);
  },2800);
  return ()=>window.clearTimeout(timer);
 },[diagramStep,isPlaying,module]);
 const step=module.diagram.steps[diagramStep];
 return <div className="system-design-page max-w-7xl mx-auto pb-16">
  <nav aria-label="Breadcrumb" className="main-course-breadcrumb"><Link to="/courses"><ArrowLeft size={15}/>All courses</Link><span aria-hidden="true">/</span><span>System Design</span></nav>
  <header className="system-design-hero workspace-panel">
   <div><p className="workspace-eyebrow"><Component size={14}/> System Design course</p><h1>Design systems that can explain themselves.</h1><p>Learn a repeatable way to turn requirements into reliable architecture: establish constraints, trace data, choose tradeoffs, and show how the system recovers when things go wrong.</p><div className="system-design-actions"><button type="button" onClick={()=>setActive(systemDesignModules[0].id)}><BookOpen size={16}/> Start with the framework</button><a href="#system-design-curriculum">Browse curriculum <ArrowRight size={16}/></a></div></div>
   <aside aria-label="Course outcomes"><span>Course outcomes</span><strong>5 modules</strong><p>20 focused lessons · 5 realistic design reviews</p><div><Network size={17}/><span>Requirements → tradeoffs → delivery</span></div></aside>
  </header>
  <section className="system-design-principles" aria-label="Design principles">{systemDesignPrinciples.map(([title,description],index)=><article key={title}><span>0{index+1}</span><div><strong>{title}</strong><p>{description}</p></div></article>)}</section>
  <section id="system-design-curriculum" className="system-design-workspace">
   <aside className="system-design-module-nav"><div><p className="workspace-eyebrow">Learning path</p><h2>Build the thinking, then the system.</h2></div><ol>{systemDesignModules.map(item=><li key={item.id}><button type="button" aria-current={item.id===active?'step':undefined} onClick={()=>setActive(item.id)}><span>{item.number}</span><div><strong>{item.title}</strong><small>{item.level}</small></div><ChevronRight size={16}/></button></li>)}</ol></aside>
   <article className="system-design-module workspace-panel">
    <div className="system-design-module-top"><span>{module.level} module · {module.number}</span><Layers3 size={23}/></div><h2>{module.title}</h2><p className="system-design-outcome">{module.outcome}</p>
    <div className="system-design-lessons"><h3>What you will learn</h3><ul>{module.lessons.map((lesson,index)=><li key={lesson}><CheckCircle2 size={16}/><span>{String(index+1).padStart(2,'0')}</span>{lesson}</li>)}</ul></div>
    <section className="system-design-diagram" aria-label={'Interactive architecture: '+module.diagram.title}>
     <div className="system-design-diagram-heading"><div><span>Foundation walkthrough</span><h3>{module.diagram.title}</h3></div><div className="system-design-diagram-meta"><p>Step {diagramStep+1} of {module.diagram.steps.length}</p><button type="button" aria-pressed={isPlaying} onClick={()=>setIsPlaying(value=>!value)}>{isPlaying?<><Pause size={14}/>Pause walkthrough</>:<><Play size={14}/>Play walkthrough</>}</button></div></div>
     <div className="system-design-scene">
      <nav className="system-design-diagram-controls" role="tablist" aria-label="Architecture walkthrough steps"><span>Explore the current idea</span>{module.diagram.steps.map((item,index)=><button key={item.title} role="tab" aria-selected={index===diagramStep} type="button" onClick={()=>{setDiagramStep(index);setIsPlaying(false)}}><b>{String(index+1).padStart(2,'0')}</b><div><strong>{item.title}</strong><small>{index===diagramStep?'Viewing now':'Open step'}</small></div></button>)}</nav>
      <div className="system-design-diagram-canvas" aria-live="polite"><span className="system-design-map-label">Architecture map</span>{module.diagram.nodes.map((node,index)=><React.Fragment key={node.id}><article className={step.activeNodeIds.includes(node.id)?'is-active':''}><strong>{node.label}</strong><small>{node.detail}</small></article>{index<module.diagram.nodes.length-1&&<i aria-hidden="true" className={step.activeNodeIds.includes(node.id)&&step.activeNodeIds.includes(module.diagram.nodes[index+1].id)?'is-active':''}>→</i>}</React.Fragment>)}</div>
      <aside className="system-design-diagram-note"><Network size={18}/><div><span>Why it matters</span><h4>{step.title}</h4><p>{step.explanation}</p></div></aside>
     </div>
    </section>
    <div className="system-design-practice"><ShieldCheck size={19}/><div><span>Design practice</span><strong>{module.practice}</strong></div><button type="button" onClick={()=>setActive(systemDesignModules[Math.min(systemDesignModules.indexOf(module)+1,systemDesignModules.length-1)].id)}>Next module <ArrowRight size={15}/></button></div>
   </article>
  </section>
  <section className="system-design-review"><div><p className="workspace-eyebrow">How you will practise</p><h2>Every module ends in a decision review.</h2><p>Bring a requirements summary, a single architecture diagram, the request path, and the tradeoffs you would revisit with more time.</p></div><Link to="/classroom"><span>Open a classroom board</span><ArrowRight size={17}/></Link></section>
 </div>;
}
