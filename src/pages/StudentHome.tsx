import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, ClipboardList, Terminal, Clock, Flame, Target, Pencil, CalendarDays, Map, Command, Play, ChevronRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFocusTimer } from '../context/FocusTimerContext';
import { mockCourses, mockEnrollments, mockAssignments } from '../data/mockData';
import { getLocalDateString, getUserCompletedLessons, getUserSubmittedAssignments } from '../lib/userProgress';
import { courseProgress, isCourseEnrolled, enrollInCourse } from '../lib/courseProgress';
import { buildStudyActivity } from '../lib/dashboardInsights';
import { Button } from '../components/ui/Button';
import { Progress } from '../components/ui/Progress';

export function StudentHome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { todayMinutes, currentStreak, longestStreak, timerSeconds, isTimerRunning, dailyGoalMinutes, updateDailyGoal, studyHistory, formatTimer, formatDuration } = useFocusTimer();
  const [notice, setNotice] = useState('');
  const [selectedCourse,setSelectedCourse] = useState('');
  const goalTrigger = useRef<HTMLButtonElement>(null);
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState('180');
  const [goalMessage, setGoalMessage] = useState('');

  const userId = user?.id || 'guest';
  const completed = getUserCompletedLessons(userId);
  const submitted = getUserSubmittedAssignments(userId);
  const enrolled = mockCourses.filter(c => isCourseEnrolled(userId,c.id) || mockEnrollments.some(e=>e.userId===userId&&e.courseId===c.id));
  let last='';
  try { last=localStorage.getItem(`learnhub_last_course_${userId}`)||''; } catch { /* Use course order when storage is unavailable. */ }
  const unfinished=enrolled.filter(course=>courseProgress(course,completed).percentage<100);
  const current=enrolled.find(course=>course.id===selectedCourse)||unfinished.find(course=>course.id===last)||unfinished[0]||enrolled.find(course=>course.id===last)||enrolled[0]||mockCourses[0];
  const progress=courseProgress(current,completed);
  const next=current.modules.flatMap(module=>module.lessons).find(lesson=>!completed.has(lesson.id));
  const nextModule=current.modules.find(module=>module.lessons.some(lesson=>lesson.id===next?.id));
  const pending=mockAssignments.filter(a=>a.assignedTo.includes(userId)&&!submitted.has(a.id)&&Number.isFinite(new Date(a.deadline).getTime())).sort((a,b)=>new Date(a.deadline).getTime()-new Date(b.deadline).getTime());
  const deadlines=pending.slice(0,3);
  const overdue=pending.filter(a=>new Date(a.deadline).getTime()<Date.now()).length;
  const goalProgress=Math.min(100,Math.round(todayMinutes/dailyGoalMinutes*100));
  const week=buildStudyActivity(studyHistory,7,todayMinutes);
  const dateLabel=new Date().toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'});
  const continueLearning=()=>{
    try {
      if(!isCourseEnrolled(userId,current.id))enrollInCourse(userId,current.id);
      navigate(`/courses/${current.id}${next?`?lesson=${encodeURIComponent(next.id)}`:''}`);
    } catch { setNotice('Could not save enrollment. Check browser storage and try again.'); }
  };

  return <div className="student-dashboard focused-dashboard studio-dashboard space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="dashboard-eyebrow">Your learning dashboard</p><h1 className="workspace-title mt-2 studio-greeting">Welcome back, {user?.name?.split(' ')[0]||'there'}.</h1><p className="text-sm text-gray-600 dark:text-gray-400 mt-2">{unfinished.length?'Pick up where you left off.':enrolled.length?'Keep your skills fresh. Revisit a lesson or explore your next track.':'Start with Linux. Build your skills one step at a time.'}</p></div><span className="text-xs text-gray-600 dark:text-gray-400 inline-flex items-center gap-2"><CalendarDays size={15}/>{dateLabel}</span></header>
    {notice&&<p role="alert" className="text-sm text-red-700 dark:text-red-300">{notice}</p>}
    <div className="studio-main-grid grid lg:grid-cols-[1.65fr_1fr] gap-5 items-stretch">
      <section className="focus-resume" aria-labelledby="resume-heading">
        <div className="studio-course-top"><span className="studio-label"><span className="studio-live-dot"/>{enrolled.length?'Continue learning':'Your starting point'}</span>{enrolled.length>1?<label className="studio-switch"><span className="sr-only">Switch learning track</span><select value={current.id} onChange={event=>setSelectedCourse(event.target.value)}>{enrolled.map(course=><option key={course.id} value={course.id}>{course.title}</option>)}</select></label>:<span className="studio-label">LEARNING TRACK</span>}</div>
        <div className="studio-course-intro"><div><p className="studio-track-category">{current.category} / {current.level}</p><h2 id="resume-heading" className="text-3xl sm:text-4xl font-semibold tracking-tight mt-2">{current.title}</h2><p className="text-xs text-gray-600 dark:text-gray-400 mt-3">{current.modules.length} modules · {progress.completed} of {progress.total} course items complete</p></div><div className="studio-terminal-art" aria-hidden="true"><div className="studio-art-top"><i/><i/><i/><span>learning@orivian</span></div><div className="studio-art-code"><span>~/your-next-chapter</span><p><b>❯</b> learn. build. repeat.</p><div/><div/><div/></div><span className="studio-art-stamp"><Terminal size={16}/>Hands-on learning</span></div></div>
        <div className="flex items-center gap-3 mt-5"><div className="flex-1"><Progress value={progress.percentage} size="sm" label={`${current.title} progress`}/></div><span className="text-xs font-semibold text-primary-700 dark:text-primary-200">{progress.percentage}%</span></div>
        <div className="focus-next"><span className="studio-next-icon"><Play size={19}/></span><div><p className="text-[11px] uppercase tracking-widest text-primary-700 dark:text-primary-200 font-semibold">Your next step {nextModule?`· Module ${nextModule.order}`:''}</p><h3 className="font-semibold text-base sm:text-lg mt-2 leading-snug">{next?.title||'Review your completed course'}</h3><p className="text-sm text-gray-600 dark:text-gray-400 mt-2 leading-relaxed line-clamp-2">{next?.description||'Revisit a lab and check that you can explain what you built.'}</p></div></div>
        <div className="flex flex-wrap gap-3 items-center mt-6"><Button onClick={continueLearning}>{!enrolled.length?'Begin with Linux':next?'Continue learning':'Review course'}<ArrowRight size={17}/></Button><Link to="/sandbox" className="inline-flex items-center gap-2 min-h-11 px-3 text-sm font-medium text-primary-700 dark:text-primary-200"><Terminal size={17}/>Practice in your lab</Link></div>
      </section>
        <section className="studio-goal goal-panel workspace-panel p-5 sm:p-6"><div className="flex justify-between items-center gap-3"><h2 className="font-semibold">Today’s learning goal</h2><Target size={19} className="text-primary-700 dark:text-primary-200"/></div>
          <div className="studio-goal-ring" style={{background:`conic-gradient(var(--studio-ring) ${goalProgress}%, var(--studio-ring-track) 0)`}}><div><span className="studio-label">Study time today</span><strong className="studio-time">{formatTimer(timerSeconds)}</strong><span className="text-xs text-gray-600 dark:text-gray-400">of {formatDuration(dailyGoalMinutes)} goal</span></div></div>
          <Progress className="sr-only" value={goalProgress} label="Daily study goal" color="success" size="sm"/>
          <p className="text-xs text-gray-600 dark:text-gray-400 text-center">{goalProgress>=100?'Daily goal reached. Take a well-earned break.':`${formatDuration(Math.max(0,dailyGoalMinutes-todayMinutes))} remaining today`}</p>
          <button ref={goalTrigger} className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary-700 dark:text-primary-200 mt-2" aria-expanded={editingGoal} aria-controls="study-goal-editor" onClick={()=>{setGoalDraft(String(dailyGoalMinutes));setEditingGoal(!editingGoal);setGoalMessage('');}}><Pencil size={14} />{editingGoal?'Close goal settings':'Adjust daily goal'}</button>
          {editingGoal&&<form id="study-goal-editor" onKeyDown={event=>{if(event.key==='Escape'){setEditingGoal(false);goalTrigger.current?.focus();}}} className="mt-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700" onSubmit={event=>{event.preventDefault();if(updateDailyGoal(Number(goalDraft))){setEditingGoal(false);goalTrigger.current?.focus();setGoalMessage('Daily goal updated.');}else setGoalMessage('Could not save. Use 15–480 minutes in 15-minute steps and allow browser storage.');}}>
            <label htmlFor="daily-goal-minutes" className="block text-sm font-medium mb-2">Daily study target (minutes)</label>
            <input autoFocus id="daily-goal-minutes" className="input min-h-11" type="number" min={15} max={480} step={15} required value={goalDraft} onChange={event=>setGoalDraft(event.target.value)} aria-describedby="goal-help" />
            <p id="goal-help" className="text-xs text-gray-600 dark:text-gray-400 mt-2">Choose 15–480 minutes in 15-minute steps.</p>
            <div className="flex flex-wrap gap-2 mt-4"><Button type="submit" size="sm">Save goal</Button><Button size="sm" variant="ghost" onClick={()=>{setEditingGoal(false);goalTrigger.current?.focus();setGoalMessage('');}}>Cancel</Button></div>
          </form>}
          {goalMessage&&<p role="status" className="text-xs text-gray-700 dark:text-gray-300 mt-2">{goalMessage}</p>}
        </section>

    </div>
    <div className="grid lg:grid-cols-[1.65fr_1fr] gap-5 items-start">
      <section className="studio-habits workspace-panel p-5 sm:p-6" aria-labelledby="habit-heading">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="habit-heading" className="font-semibold text-lg">Your learning rhythm</h2><span className="inline-flex gap-1.5 items-center text-xs text-orange-800 dark:text-orange-200"><Flame size={16}/>Learning streak: {currentStreak} days</span></div>
        <div className="flex flex-wrap gap-x-7 gap-y-3 mt-5"><div><p className="text-[11px] text-gray-600 dark:text-gray-400">Active days</p><p className="text-lg font-semibold tabular-nums mt-1">{week.active}<span className="text-xs text-gray-500 font-normal"> / 7 days</span></p></div><div><p className="text-[11px] text-gray-600 dark:text-gray-400">This week</p><p className="text-lg font-semibold mt-1">{formatDuration(week.total)}</p></div><div><p className="text-[11px] text-gray-600 dark:text-gray-400">Personal best</p><p className="text-lg font-semibold mt-1">{longestStreak} days</p></div></div>
        <p className="sr-only">Your last 7 days</p><ol className="grid grid-cols-7 gap-2 mt-5" aria-label="Study activity for the last seven days">{week.rows.map((day,index)=><li key={day.key} className={`focus-habit-day ${day.minutes>0?'focus-habit-active':''} ${index===6?'focus-habit-today':''}`} aria-label={`${day.date.toLocaleDateString()}: ${day.minutes} minutes${index===6?', today':''}`}><span>{day.date.toLocaleDateString(undefined,{weekday:'narrow'})}</span><span className="focus-habit-dot">{day.minutes>0?<Check size={15}/>:day.date.getDate()}</span><span className="tabular-nums">{day.minutes}m</span></li>)}</ol>
        <p className="text-[11px] text-gray-600 dark:text-gray-400 mt-4 inline-flex items-center gap-2"><Clock size={13}/>{isTimerRunning?'Time tracks while you’re active and pauses when you’re away.':'Time tracking is paused while you’re away.'}</p>
      </section>
      <section className="studio-attention workspace-panel p-5 sm:p-6" aria-labelledby="attention-heading"><div className="flex justify-between gap-3 items-center"><h2 id="attention-heading" className="font-semibold">Needs your attention</h2><ClipboardList size={18} className="text-amber-700 dark:text-amber-300"/></div>
        {deadlines.length?<><p className="text-xs text-gray-600 dark:text-gray-400 mt-3">{overdue?`${overdue} overdue · `:''}{pending.length} outstanding assignment{pending.length===1?'':'s'}</p><ul className="mt-4 divide-y divide-gray-100 dark:divide-gray-800">{deadlines.map(a=><li key={a.id}><Link to={`/assignments/${a.id}`} className="block py-3 rounded"><h3 className="text-sm font-medium">{a.title}</h3><p className={`text-xs mt-1 ${new Date(a.deadline).getTime()<Date.now()?'text-red-700 dark:text-red-300':'text-gray-600 dark:text-gray-400'}`}>{new Date(a.deadline).getTime()<Date.now()?'Overdue':'Due'} · {new Date(a.deadline).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</p></Link></li>)}</ul><Link to="/assignments" className="text-xs text-primary-700 dark:text-primary-200 inline-flex items-center gap-2 min-h-11 mt-2">View assignments<ArrowRight size={14}/></Link></>:<div className="studio-caught-up py-6"><span className="inline-flex p-2 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-200"><Check size={20}/></span><p className="text-sm font-medium mt-3">You’re all caught up.</p><p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed mt-2">No outstanding assignments. Keep your focus on the next lesson.</p></div>}
      </section>
    </div>
    <footer className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-gray-600 dark:text-gray-400"><p>Your courses and saved tracks are in the learning library.</p><nav aria-label="Learning destinations" className="flex flex-wrap gap-5"><Link className="inline-flex items-center gap-2 min-h-11 text-primary-700 dark:text-primary-200" to="/courses"><BookOpen size={15}/>Learning library</Link><Link className="inline-flex items-center gap-2 min-h-11 text-primary-700 dark:text-primary-200" to="/roadmap"><Map size={15}/>DevOps roadmap</Link></nav></footer>
  </div>;
}
