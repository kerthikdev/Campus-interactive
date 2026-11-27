import React, { useState } from 'react';
import { BarChart3, CalendarDays } from 'lucide-react';
import { buildStudyActivity } from '../../lib/dashboardInsights';
import { useFocusTimer } from '../../context/FocusTimerContext';

export function StudyActivity() {
  const { studyHistory, todayMinutes, formatDuration } = useFocusTimer();
  const [days, setDays] = useState<7|30>(7);
  const [selected, setSelected] = useState('');
  const activity = buildStudyActivity(studyHistory, days, todayMinutes);
  const chosen = activity.rows.find(row=>row.key===selected)||activity.rows[activity.rows.length-1];
  return <section className="workspace-panel p-5 sm:p-6" aria-labelledby="activity-heading">
    <div className="flex flex-wrap justify-between items-center gap-3"><div><p className="dashboard-eyebrow">Consistency over intensity</p><h2 id="activity-heading" className="font-semibold text-lg flex items-center gap-2 mt-1"><BarChart3 size={20} className="text-orange-700 dark:text-orange-300"/>Your last {days} days</h2></div><div className="dashboard-range" role="group" aria-label="Study activity range">{([7,30] as const).map(range=><button type="button" key={range} aria-pressed={days===range} onClick={()=>{setDays(range);setSelected('');}}>{range} days</button>)}</div></div>
    <div className="grid grid-cols-3 gap-3 mt-5"><div><p className="text-xl font-semibold tabular-nums">{formatDuration(activity.total)}</p><p className="text-xs text-gray-600 dark:text-gray-400">Total study</p></div><div><p className="text-xl font-semibold tabular-nums">{activity.active}<span className="text-sm text-gray-500">/{days}</span></p><p className="text-xs text-gray-600 dark:text-gray-400">Active days</p></div><div><p className="text-xl font-semibold tabular-nums">{formatDuration(activity.average)}</p><p className="text-xs text-gray-600 dark:text-gray-400">Daily average</p></div></div>
    <div className="overflow-x-auto pb-1"><div className="dashboard-chart" data-days={days} style={{gridTemplateColumns:`repeat(${days},minmax(0,1fr))`}} aria-label="Daily study minutes">{activity.rows.map((row,index)=><button type="button" key={row.key} className={`dashboard-day ${chosen.key===row.key?'dashboard-day-selected':''}`} aria-pressed={chosen.key===row.key} aria-label={`${row.date.toLocaleDateString()}: ${row.minutes} minutes`} onClick={()=>setSelected(row.key)}><span className="dashboard-bar-well"><span className="dashboard-bar" style={{height:`${row.minutes?Math.max(5,row.minutes/Math.max(1,activity.peak)*100):2}%`}}/></span><span className="text-[10px] text-gray-600 dark:text-gray-400">{days===7?row.date.toLocaleDateString(undefined,{weekday:'narrow'}):index%5===0||index===29?row.date.getDate():''}</span></button>)}</div></div>
    <p role="status" className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400 mt-3"><CalendarDays size={14}/>{chosen.date.toLocaleDateString(undefined,{month:'short',day:'numeric'})} · <strong className="text-gray-800 dark:text-gray-200">{formatDuration(chosen.minutes)} studied</strong></p>
    <p className="text-[11px] text-gray-600 dark:text-gray-400 mt-4 border-t border-gray-100 dark:border-gray-800 pt-3">{activity.total?'Select a day to inspect your activity.':'Your first full active minute will appear here.'} Time pauses automatically when you’re away.</p>
  </section>;
}
