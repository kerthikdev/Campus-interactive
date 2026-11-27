import {LearningAssistantPanel} from '../components/learning/LearningAssistantPanel';
import {learningColumns,type LearningPane} from '../lib/learningChatGPT';
import '../components/learning/learningWorkspace.css';
import {useAssignedCurriculum} from './student/AssignedCurriculum';
import React, { useEffect, useRef, useState } from 'react';
import {useParams,useSearchParams} from 'react-router-dom';
import {WorkspaceLink as Link} from '../components/learning/WorkspaceLink';
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, Edit3, Maximize2, Minimize2, X, Terminal, MessageCircle, Columns3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Progress } from '../components/ui/Progress';
import {TeachingCourseTree} from '../components/learning/TeachingCourseTree';
import { StriverCourseTree } from '../components/learning/StriverCourseTree';
import { ModuleGuideCard } from '../components/learning/ModuleGuideCard';
import { Module1PartReader } from '../components/learning/Module1PartReader';
import { getGuideCheckpoints, saveGuideCheckpoints } from '../lib/userProgress';
import { splitModule1Parts, getModule1Position, saveModule1Position, subpartProgress } from '../lib/module1Parts';
import { ModuleGuideContent } from '../components/learning/ModuleGuideContent';
import { resolveModuleGuideLink } from '../data/moduleGuides';
import { MarkdownViewer } from '../components/ui/MarkdownViewer';
import { mockCourses } from '../data/mockData';
import { module1FullMaterial } from '../data/module1TeachingMaterial';
import { module2FullMaterial } from '../data/module2TeachingMaterial';
import { module3FullMaterial } from '../data/module3TeachingMaterial';
import { module4FullMaterial } from '../data/module4TeachingMaterial';
import { courseProgress } from '../lib/courseProgress';
import { getUserCompletedLessons, saveUserCompletedLessons, getUserCustomNotes, saveUserCustomNotes, fetchUserProgressFromBackend } from '../lib/userProgress';
import type { Lesson } from '../types';
import { readerKeyAction } from '../lib/learningWorkspace';
import { cn } from '../lib/utils';

type Reading = { title: string; moduleTitle: string; content: string; lesson?: Lesson };
const guides = [module1FullMaterial, module2FullMaterial, module3FullMaterial, module4FullMaterial];

export function CourseDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const requestedLesson = resolveModuleGuideLink(searchParams.get('lesson'));
  const { user } = useAuth();
  const assigned=useAssignedCurriculum();
  const teaching = user?.role === 'trainer';
  const uid = (teaching ? 'trainer-preview:' : '') + (user?.id || user?.email || 'guest');
  const teachingBatch = searchParams.get('batch');
  const course = mockCourses.find(c => c.id === id);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [completed, setCompleted] = useState(() => getUserCompletedLessons(uid));
  const [guideCheckpoints,setGuideCheckpoints]=useState(()=>getGuideCheckpoints(uid));
  const [notes, setNotes] = useState(() => getUserCustomNotes(uid));
  const [reading, setReading] = useState<Reading | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [fullscreen, setFullscreen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [assistantOpen,setAssistantOpen]=useState(false),[mobilePane,setMobilePane]=useState<LearningPane>('content');
  const studyActive=terminalOpen||assistantOpen,studyLayout=terminalOpen&&assistantOpen?'learning-layout-three':assistantOpen?'learning-layout-chat':'learning-layout-two';
  const setStudyMode=(mode:'read'|'practice'|'three')=>{setFullscreen(false);setAssistantOpen(mode==='three');setMobilePane('content');window.dispatchEvent(new CustomEvent(mode==='read'?'learnhub:close-practice':'learnhub:open-practice'));};
  const panel = useRef<HTMLDivElement>(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setExpanded(new Set(course?.modules[0] ? [course.modules[0].id] : []));
    setReading(null);

  }, [id, uid]);
  useEffect(()=>{try{if(course&&!teaching&&(!assigned.student||assigned.ids.has(course.id)))localStorage.setItem(`learnhub_last_course_${uid}`,course.id);}catch{/* Reading works without local history. */}},[id,uid,teaching,assigned.data]);
  useEffect(() => {
    if (!requestedLesson || !course || (assigned.student&&!assigned.ids.has(course.id))) return;
    const module = course.modules.find(item => item.lessons.some(lesson => lesson.id === requestedLesson));
    const lesson = module?.lessons.find(item => item.id === requestedLesson);
    if (!module || !lesson) return;
    setExpanded(new Set([module.id]));
    const content = (teaching ? undefined : getUserCustomNotes(uid)[lesson.id]) ?? lesson.content ?? lesson.description ?? '';
    setReading({ title: lesson.title, moduleTitle: `Module ${module.order} · ${module.title}`, content, lesson });
    setDraft(content); setEditing(false); setFullscreen(false);
  }, [id, uid, requestedLesson, assigned.data]);
  useEffect(() => {
    let current = true;
    if(teaching){setCompleted(new Set());setNotes({});setGuideCheckpoints({});return;}
    setCompleted(getUserCompletedLessons(uid)); setNotes(getUserCustomNotes(uid));setGuideCheckpoints(getGuideCheckpoints(uid));
    fetchUserProgressFromBackend(uid).then(data => {
      if (!current || !data) return;
      if (data.completedLessons) setCompleted(new Set(data.completedLessons));
      if (data.customNotes) setNotes(data.customNotes);
      if(data.guideCheckpoints)setGuideCheckpoints(data.guideCheckpoints);
    });
    return () => { current = false; };
  }, [uid, teaching]);
  useEffect(() => {
    const status = (event: Event) => { const open = Boolean((event as CustomEvent).detail?.isOpen); setTerminalOpen(open); if (open) setFullscreen(false);else setMobilePane(value=>value==='terminal'?'content':value); };
    window.addEventListener('learnhub:terminal-status', status);
    return () => { window.removeEventListener('learnhub:terminal-status', status); };
  }, []);
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('learnhub:split-reader', { detail: { active: Boolean(reading) } }));
    return () => { window.dispatchEvent(new CustomEvent('learnhub:split-reader', { detail: { active: false } })); };
  }, [Boolean(reading)]);
  useEffect(()=>{
    window.dispatchEvent(new CustomEvent('learnhub:workspace-layout',{detail:{assistantOpen,mobilePane}}));
    return()=>{window.dispatchEvent(new CustomEvent('learnhub:workspace-layout',{detail:{assistantOpen:false,mobilePane:'content'}}));};
  },[assistantOpen,mobilePane]);
  useEffect(()=>{if(!reading){setAssistantOpen(false);setMobilePane('content');}},[Boolean(reading)]);
  useEffect(()=>{const run=()=>setMobilePane('terminal');window.addEventListener('learnhub:run-terminal',run);return()=>window.removeEventListener('learnhub:run-terminal',run);},[]);
  useEffect(() => {
    if (!reading) return;
    const previous = document.activeElement as HTMLElement | null;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const destination=mobilePane==='terminal'&&terminalOpen?document.querySelector('[data-learning-terminal]'):mobilePane==='chatgpt'&&assistantOpen?document.querySelector('[data-learning-chatgpt]'):panel.current;
    const field=destination===panel.current?panel.current:Array.from(destination?.querySelectorAll<HTMLElement>('textarea, input, button')||[]).find(item=>item.getClientRects().length>0);
    field?.focus();
    const keydown = (event: KeyboardEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const action = readerKeyAction(event.key, Boolean(target?.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""]')), Boolean(target?.closest('[data-learning-terminal]')));
      if (action === 'prevent-navigation') event.preventDefault();
      if (action === 'close-reader') { event.preventDefault(); setReading(null); }
      if (event.key !== 'Tab' || studyActive) return;
      const items = panel.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], textarea');
      if (!items?.length) return;
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', keydown, true);
    return () => { document.body.style.overflow = oldOverflow; document.removeEventListener('keydown', keydown, true); previous?.focus(); };
  }, [Boolean(reading), terminalOpen,assistantOpen,mobilePane]);

  if(assigned.student&&assigned.loading)return <p role="status">Checking your batch curriculum…</p>;
  if(assigned.student&&(assigned.error||!assigned.ids.has(id||'')))return <section className="workspace-panel p-6"><h1 className="workspace-title">{assigned.error?'Could not verify your batch enrollment':'This track is not assigned through your batches'}</h1><p className="workspace-muted my-4">{assigned.error||'Join a batch that includes this track to open its learning material.'}</p><Button variant="outline" onClick={assigned.refresh}>Retry enrollment check</Button><Link className="trainer-action ml-3" to="/my-batches">My batches</Link></section>;
  if (!course) return <div className="workspace-panel p-8"><h1 className="workspace-title">Course not found</h1><Link className="text-primary-700 underline" to="/courses">Back to the library</Link></div>;
  const progress = courseProgress(course, completed);
  const lessons = course.modules.flatMap(m => m.lessons.map(lesson => ({ lesson, moduleTitle: `Module ${m.order} · ${m.title}` })));
  const next = lessons.find(item => !completed.has(item.lesson.id)) || lessons[0];
  const currentIndex = lessons.findIndex(item => item.lesson.id === reading?.lesson?.id);
  const open = (lesson: Lesson, moduleTitle: string) => {
    setReading({ title: lesson.title, moduleTitle, content: notes[lesson.id] ?? lesson.content ?? lesson.description ?? '', lesson });
    setDraft(notes[lesson.id] ?? lesson.content ?? ''); setEditing(false); setFullscreen(false); setNotice('');
  };
  const toggle = (lessonId: string) => {
    if(teaching)return;
    const updated = new Set(completed);
    updated.has(lessonId) ? updated.delete(lessonId) : updated.add(lessonId);
    saveUserCompletedLessons(uid, updated); setCompleted(updated);
  };
  const updateSubparts=(lesson:Lesson,ids:string[])=>{
    if(teaching)return false;
    try {
      const number=Number(lesson.id.split('_')[1]);
      const parts=splitModule1Parts(notes[lesson.id]??lesson.content??'',number).parts;
      const progress=subpartProgress(parts,ids);
      setGuideCheckpoints(saveGuideCheckpoints(uid,lesson.id,ids));
      const updated=new Set(completed);
      if(progress.total&&progress.done===progress.total)updated.add(lesson.id);else updated.delete(lesson.id);
      saveUserCompletedLessons(uid,updated);setCompleted(updated);setNotice('');return true;
    }catch{setNotice('Could not save your subpart progress. Allow browser storage and try again.');return false;}
  };
  const saveNotes = () => {
    if (teaching || !reading?.lesson) return;
    const updated = { ...notes, [reading.lesson.id]: draft };
    saveUserCustomNotes(uid, updated); setNotes(updated);
    setReading({ ...reading, content: draft }); setEditing(false); setNotice('Your personal copy has been saved.');
  };

  return <div className={cn('space-y-8',teaching&&'trainer-course-detail')}>
    <nav aria-label="Breadcrumb" className="main-course-breadcrumb"><Link to="/courses">All courses</Link><span aria-hidden="true">/</span><Link to="/courses/devops">DevOps</Link><span aria-hidden="true">/</span><span>{course.title}</span></nav>
    <header className="course-intro workspace-panel p-5 sm:p-6">
      <p className="workspace-eyebrow">{teaching?'Trainer · Teaching preview · ':''}DevOps track · {course.category} · {course.level}</p>
      <h1 className="workspace-title mt-3">{course.title}</h1>
      <p className="workspace-muted mt-3 max-w-3xl">{course.description}</p>
      <div className="course-intro-actions mt-6">
        <Link className="cert-track-link" to={'/certifications?track='+course.id}>Certifications & official syllabus<ArrowRight size={15}/></Link>
        {course.id === 'c1' && <Link className="cert-track-link" to="/why-linux">Why Linux? DevOps Foundation Map<ArrowRight size={15}/></Link>}
        {course.id === 'c1' && <Link className="cert-track-link" to="/linux-basics" style={{borderColor: '#10b981', color: '#10b981'}}>⚡ Topic 01: Linux Basics (Interactive)<ArrowRight size={15}/></Link>}
        {next && <Button onClick={() => open(next.lesson, next.moduleTitle)}>{teaching?'Preview first lesson':progress.completed ? 'Continue learning' : 'Start learning'}<ArrowRight size={16} /></Button>}
        <p className="course-intro-stats text-sm text-gray-600 dark:text-gray-300"><span>{course.modules.length} modules</span><span>{progress.total} lessons</span><span>{course.duration}</span></p>
      </div>
    </header>
    {course.id === 'c1' && (
      <section className="cert-entry-banner">
        <div>
          <p className="workspace-eyebrow">Foundation Architecture Guide</p>
          <h2>Why Linux: Complete DevOps Foundation → Advanced Technology Mapping</h2>
          <p>Explore the complete dependency map linking Linux processes, networking, kernel, and cgroups to Docker, Kubernetes, Cilium, Terraform, and Prometheus.</p>
        </div>
        <Link to="/why-linux">Explore Dependency Map<ArrowRight size={17}/></Link>
      </section>
    )}
    <div className="course-curriculum-layout grid lg:grid-cols-[minmax(0,1fr)_260px] gap-7 items-start">
      <section aria-labelledby="curriculum-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <div>
            <h2 id="curriculum-heading" className="text-xl font-semibold">{teaching?'Teaching curriculum':'Your learning path'}</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              {teaching?'Current platform content · Preview resources and prepare your teaching.':'Browse modules, parts and subparts at your own pace.'}
            </p>
          </div>
        </div>
        {teaching?<TeachingCourseTree course={course} onOpenLesson={(lesson, moduleTitle, targetPosition) => {
            if (targetPosition) {
              try {
                saveModule1Position(uid, targetPosition.partId, targetPosition.step, Number(lesson.id.split('_')[1]));
              } catch {
                setNotice("Your browser could not save your selected subpart. Enable local storage and try again.");
                return;
              }
            }
            open(lesson, moduleTitle);
          }}/>:<StriverCourseTree
          course={course}
          completed={completed}
          guideCheckpoints={guideCheckpoints}
          onToggleLesson={toggle}
          onCheckSubparts={updateSubparts}
          onOpenLesson={(lesson, moduleTitle, targetPosition) => {
            if (targetPosition) {
              try {
                saveModule1Position(uid, targetPosition.partId, targetPosition.step, Number(lesson.id.split('_')[1]));
              } catch {
                setNotice("Your browser could not save your selected subpart. Enable local storage and try again.");
                return;
              }
            }
            open(lesson, moduleTitle);
          }}
          uid={uid}
        />}
      </section>
      <aside className="course-context-rail space-y-5 lg:sticky lg:top-24">
        {teaching?<section className="workspace-panel p-5"><p className="tp-kicker">Teaching preview</p><h2 className="font-semibold mt-2">Prepare with confidence</h2><p className="tp-definition mt-3">Read the learning material and rehearse commands. Student completions, exam attempts and study time stay separate.</p><p className="tp-definition mt-3">This is the current platform material. Batch lesson plans and required learning use the batch’s pinned curriculum.</p><Link className="trainer-action mt-4" to={teachingBatch?'/trainer/batches/'+teachingBatch+'?tab=curriculum':'/trainer/batches?tab=curriculum'}>Open batch lesson plans<ArrowRight size={15}/></Link></section>:<>        <section className="workspace-panel p-5"><h2 className="font-semibold">Your progress</h2><p className="text-3xl font-semibold mt-5 mb-3 tabular-nums">{progress.percentage}<span className="text-lg text-gray-500">%</span></p><Progress value={progress.percentage} /><p className="text-sm workspace-muted mt-3">{progress.completed} of {progress.total} lessons complete</p></section>
        <div className="px-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400"><h2 className="font-medium text-gray-800 dark:text-gray-200 mb-2">One topic at a time</h2><p>Read the explanation, try the commands in your lab, then mark the lesson complete. Your progress stays with your account.</p></div></>}

      </aside>
    </div>
    {reading && <div className="learning-workspace-shell" style={{'--learning-content-share':learningColumns(terminalOpen,assistantOpen)[0],'--learning-chat-share':learningColumns(terminalOpen,assistantOpen)[2]} as React.CSSProperties}>
      <div className="learning-workspace-backdrop"/>
      <nav className="learning-workspace-bar" aria-label="Learning workspace layout"><div><BookOpen size={17}/><span>{course.title} · Learning workspace</span></div><div className="learning-workspace-modes"><button type="button" aria-pressed={!studyActive} onClick={()=>setStudyMode('read')}>Read only</button><button type="button" aria-pressed={terminalOpen&&!assistantOpen} onClick={()=>setStudyMode('practice')}>Content + terminal</button><button type="button" aria-pressed={terminalOpen&&assistantOpen} onClick={()=>setStudyMode('three')}><span className="inline-flex items-center gap-1"><Columns3 size={13}/>Three panels</span></button></div><button className="icon-button" aria-label="Close learning workspace" onClick={()=>setReading(null)}><X size={19}/></button></nav>
      {studyActive&&<nav className="learning-mobile-panes" role="tablist" aria-label="Learning workspace panels"><button role="tab" aria-selected={mobilePane==='content'} onClick={()=>setMobilePane('content')}><BookOpen size={15}/>Content</button>{terminalOpen&&<button role="tab" aria-selected={mobilePane==='terminal'} onClick={()=>setMobilePane('terminal')}><Terminal size={15}/>Terminal</button>}{assistantOpen&&<button role="tab" aria-selected={mobilePane==='chatgpt'} onClick={()=>setMobilePane('chatgpt')}><MessageCircle size={15}/>Codex</button>}</nav>}
      <div ref={panel} role="dialog" aria-modal={!studyActive} aria-labelledby="reader-title" tabIndex={-1} className={cn('learning-reader-pane',studyActive?'learning-reader-split '+studyLayout+' learning-mobile-'+mobilePane:fullscreen?'learning-reader-full':'learning-reader-focus')}>
        <header className="border-b border-gray-200 dark:border-gray-700 px-5 sm:px-7 py-4 flex items-start gap-3"><div className="flex-1 min-w-0"><p className="text-xs text-gray-600 dark:text-gray-400 mb-1">{teaching?'Teaching preview · ':''}{reading.moduleTitle}</p><h2 id="reader-title" className="font-semibold text-lg leading-snug">{reading.title}</h2></div><button className="icon-button" aria-label={terminalOpen ? 'Return to reading' : 'Practice alongside lesson'} title={terminalOpen ? 'Return to reading' : 'Open terminal practice'} onClick={() => setStudyMode(terminalOpen?'read':'three')}><Terminal size={18}/></button><button className="icon-button" aria-label={fullscreen ? 'Exit full screen' : 'Expand reading view'} onClick={() => {setStudyMode('read');setFullscreen(!fullscreen);}}>{fullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}</button><button className="icon-button" aria-label="Close lesson" onClick={() => setReading(null)}><X size={20} /></button></header>
        {!studyActive&&<div className="border-b border-gray-100 dark:border-gray-800 bg-primary-50 dark:bg-gray-800 px-5 sm:px-7 py-2 flex flex-wrap items-center justify-between gap-2"><p className="text-xs text-gray-600 dark:text-gray-300">{terminalOpen&&assistantOpen?'Content · terminal · Codex · equal columns':terminalOpen?'Reading + practice · Your place stays open':assistantOpen?'Reading + Codex companion':'Focus on the lesson. Practice is optional.'}</p><button type="button" className="min-h-10 inline-flex items-center gap-2 text-xs font-medium text-primary-700 dark:text-primary-200" onClick={()=>setStudyMode(studyActive?'read':'three')}><Terminal size={15}/>{studyActive?'Return to reading':'Open three-panel workspace'}</button></div>}


        <div data-reader-scroll className="overflow-y-auto overscroll-contain flex-1 p-5 sm:p-9" key={reading.lesson?.id || reading.title}>
          <div className="reading-content mx-auto max-w-[78ch]">
            {reading.lesson && !teaching && <div className="mb-6 flex flex-wrap justify-between items-center gap-3 text-sm"><p className="text-gray-600 dark:text-gray-400" role="status">{notice || (notes[reading.lesson.id] !== undefined ? 'You are reading your personal copy.' : 'Reading mode · Open practice when you’re ready.')}</p><button className="text-primary-700 dark:text-primary-300 min-h-11 inline-flex gap-2 items-center" onClick={() => { setDraft(reading.content); setEditing(!editing); }}><Edit3 size={15} />{editing ? 'Cancel editing' : 'Edit your copy'}</button></div>}
            {editing ? <><label htmlFor="lesson-notes" className="block font-medium mb-3">Your personal lesson copy (Markdown)</label><textarea id="lesson-notes" className="w-full min-h-[45vh] p-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-800 font-mono text-sm" value={draft} onChange={e => setDraft(e.target.value)} /><div className="mt-4 flex flex-wrap gap-3"><Button onClick={saveNotes}>Save your copy</Button><Button variant="secondary" onClick={() => { if (!reading.lesson) return; const updated = { ...notes }; delete updated[reading.lesson.id]; saveUserCustomNotes(uid, updated); setNotes(updated); setReading({ ...reading, content: reading.lesson.content || '' }); setEditing(false); }}>Restore original</Button></div></> : reading.lesson && ['l_1_guide','l_2_guide','l_3_guide','l_4_guide','l_5_guide','l_6_guide','l_7_guide','l_8_guide','l_9_guide'].includes(reading.lesson.id) ? <Module1PartReader readOnly={teaching} key={`${uid}-${reading.lesson.id}`} moduleNumber={Number(reading.lesson.id.split('_')[1])} userId={uid} content={reading.content} checkedParts={guideCheckpoints[reading.lesson.id]||[]} guideComplete={completed.has(reading.lesson!.id)} onCheckParts={parts=>updateSubparts(reading.lesson!,parts)} onComplete={()=>{if(!completed.has(reading.lesson!.id))toggle(reading.lesson!.id);}}/> : reading.lesson?.type==='guide' ? <ModuleGuideContent content={reading.content}/> : <MarkdownViewer content={reading.content}/>}
          </div>
        </div>
        <footer className="reader-bottom-toolbar border-t border-gray-200 dark:border-gray-700 p-4 flex flex-wrap justify-between items-center gap-3"><details className="reader-navigation-dock"><summary>Navigate content</summary><div className="reader-navigation-panel"><label className="reader-lesson-switcher"><span>Module / lesson</span><select aria-label="Jump to another module or lesson" value={reading.lesson?.id||''} disabled={editing} onChange={event=>{const target=lessons.find(item=>item.lesson.id===event.target.value);if(target)open(target.lesson,target.moduleTitle);}}><option value="" disabled>Choose a lesson</option>{course.modules.map(section=><optgroup key={section.id} label={'Module '+section.order+' · '+section.title}>{section.lessons.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</optgroup>)}</select>{editing&&<small>Save or cancel your edits before switching lessons.</small>}</label><div id="reader-part-navigation"/></div></details>
          {reading.lesson && ['l_1_guide','l_2_guide','l_3_guide','l_4_guide','l_5_guide','l_6_guide','l_7_guide','l_8_guide','l_9_guide'].includes(reading.lesson.id)?<div className="flex flex-wrap items-center gap-3"><span className="text-xs text-gray-600 dark:text-gray-400">{teaching?'Teaching preview':completed.has(reading.lesson!.id)?'Module completed':`${subpartProgress(splitModule1Parts(reading.content,Number(reading.lesson.id.split('_')[1])).parts,guideCheckpoints[reading.lesson.id]||[]).done} subparts completed`}</span></div>:<div className="flex gap-2"><Button variant="secondary" aria-label="Previous lesson" disabled={currentIndex <= 0 || editing} onClick={() => { const item = lessons[currentIndex - 1]; open(item.lesson, item.moduleTitle); }}><ArrowLeft size={16} /></Button><Button variant="secondary" aria-label="Next lesson" disabled={currentIndex < 0 || currentIndex >= lessons.length - 1 || editing} onClick={() => { const item = lessons[currentIndex + 1]; open(item.lesson, item.moduleTitle); }}><ArrowRight size={16} /></Button></div>}
          {!teaching && reading.lesson && !['l_1_guide','l_2_guide','l_3_guide','l_4_guide','l_5_guide','l_6_guide','l_7_guide','l_8_guide','l_9_guide'].includes(reading.lesson.id) && <Button disabled={editing} onClick={() => toggle(reading.lesson!.id)}>{completed.has(reading.lesson!.id) ? <><Check size={16} /> Completed · Undo</> : reading.lesson.type==='guide'?'Mark guide complete':'Mark lesson complete'}</Button>}
        </footer>
      </div>
      {assistantOpen&&<div className={'learning-chatgpt-slot '+studyLayout+' learning-mobile-'+mobilePane}><LearningAssistantPanel key={uid+':'+(reading.lesson?.id||reading.title)} course={course.title} module={reading.moduleTitle} lesson={reading.title} syllabus={mockCourses.filter(track=>teaching||!assigned.student||assigned.ids.has(track.id)).map(track=>({id:track.id,title:track.title,modules:track.modules.map(section=>({id:section.id,title:section.title,lessons:section.lessons.map(item=>({id:item.id,title:item.title,content:item.id===reading.lesson?.id?reading.content:item.content||item.description||''}))}))}))} close={()=>{setAssistantOpen(false);setMobilePane('content');}}/></div>}
    </div>}
  </div>;
}
