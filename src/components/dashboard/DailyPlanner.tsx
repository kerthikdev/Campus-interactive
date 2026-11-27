import React, { useEffect, useRef, useState } from 'react';
import { Check, ListChecks, Plus, Trash2 } from 'lucide-react';
import { readDailyPlan, writeDailyPlan, type DailyPlanItem } from '../../lib/dashboardInsights';
import { getLocalDateString } from '../../lib/userProgress';
import { Button } from '../ui/Button';

export function DailyPlanner({ userId }: { userId: string }) {
  const date = getLocalDateString();
  // A keyed inner component prevents account/date changes from displaying old tasks.
  return <Plan key={`${userId}:${date}`} userId={userId} date={date}/>;
}
function Plan({ userId, date }: { userId: string; date: string }) {
  const [items, setItems] = useState<DailyPlanItem[]>(() => readDailyPlan(userId, date));
  const [draft, setDraft] = useState('');
  const [message, setMessage] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const done = items.filter(item => item.done).length;
  const save = (next: DailyPlanItem[]) => {
    try { writeDailyPlan(userId, date, next); setItems(next); setMessage(''); return true; }
    catch { setMessage('Could not save your plan. Check browser storage and try again.'); return false; }
  };
  // Reflect changes from another tab without overwriting unsaved input.
  useEffect(() => {
    const sync = () => setItems(readDailyPlan(userId, date));
    window.addEventListener('storage', sync); return () => window.removeEventListener('storage', sync);
  }, [userId, date]);
  return <section className="workspace-panel p-5 sm:p-6" aria-labelledby="daily-plan-heading">
    <div className="flex justify-between items-start gap-3"><div><p className="dashboard-eyebrow">Small steps, real progress</p><h2 id="daily-plan-heading" className="font-semibold text-lg flex items-center gap-2 mt-1"><ListChecks size={20} className="text-primary-700 dark:text-primary-200"/>Today’s plan</h2></div><span className="dashboard-pill">{done}/{items.length} done</span></div>
    <p className="text-xs text-gray-600 dark:text-gray-400 mt-3">Your personal checklist for today. Course completion is tracked separately.</p>
    {items.length?<ul className="mt-4 divide-y divide-gray-100 dark:divide-gray-800">{items.map(item=><li key={item.id} className="flex gap-2 items-center py-2"><label className="flex flex-1 min-w-0 items-center gap-3 cursor-pointer min-h-11"><input type="checkbox" checked={item.done} onChange={()=>save(items.map(task=>task.id===item.id?{...task,done:!task.done}:task))} className="h-4 w-4 accent-primary-600 shrink-0"/><span className={`text-sm break-words min-w-0 ${item.done?'line-through text-gray-500 dark:text-gray-400':'text-gray-800 dark:text-gray-200'}`}>{item.text}</span></label><button type="button" className="icon-button shrink-0" aria-label={`Remove task: ${item.text}`} onClick={()=>{if(save(items.filter(task=>task.id!==item.id)))input.current?.focus();}}><Trash2 size={15}/></button></li>)}</ul>:<div className="dashboard-plan-empty mt-4"><ListChecks size={25}/><p className="text-sm font-medium mt-2">Make room for one useful task.</p><p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Try “Practise Linux permissions for 20 minutes”.</p></div>}
    <form className="mt-4 flex gap-2" onSubmit={event=>{event.preventDefault();const text=draft.trim();if(!text||items.length>=12)return;if(save([...items,{id:crypto.randomUUID(),text,done:false}])){setDraft('');input.current?.focus();}}}>
      <label htmlFor="daily-plan-input" className="sr-only">Add a task to today’s plan</label><input ref={input} id="daily-plan-input" className="input min-w-0 text-sm" value={draft} maxLength={120} disabled={items.length>=12} onChange={event=>setDraft(event.target.value)} placeholder={items.length>=12?'Today’s plan is full':'What will you work on?'} required/>
      <Button type="submit" disabled={!draft.trim()||items.length>=12} aria-label="Add task"><Plus size={18}/></Button>
    </form>
    <div className="flex justify-between gap-3 items-center mt-2"><p className="text-[11px] text-gray-600 dark:text-gray-400">Saved in this browser · New plan each day</p>{done>0&&<button type="button" className="inline-flex items-center gap-1 min-h-11 text-xs text-primary-700 dark:text-primary-200" onClick={()=>save(items.filter(item=>!item.done))}><Check size={13}/>Clear completed</button>}</div>
    {message&&<p role="alert" className="text-xs text-red-700 dark:text-red-300 mt-2">{message}</p>}
  </section>;
}
