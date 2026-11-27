import React, { useEffect, useState } from 'react';
import { ClipboardCheck } from 'lucide-react';
import { Progress } from '../ui/Progress';
interface Lab {
  id: string; lessonId: string; title: string; tasks: string[];
}
interface LabChecklistProps {
  userId: string; lessonId: string; moduleNumber: number; labData: Lab[];
  getChecks: (userId: string) => Set<string>;
  saveChecks: (userId: string, ids: Set<string>) => void;
  showAll?: boolean;
}
export function PracticalLabChecklist({userId,lessonId,moduleNumber,labData,getChecks,saveChecks,showAll=false}:LabChecklistProps) {
  const [checks,setChecks]=useState(()=>getChecks(userId));
  const [error,setError]=useState('');
  useEffect(()=>{setChecks(getChecks(userId));setError('');},[userId,getChecks]);
  const labs=labData.filter(lab=>showAll||lab.lessonId===lessonId);
  if(!labs.length)return null;
  const total=labData.reduce((sum,lab)=>sum+lab.tasks.length,0);
  return <section className="mt-9 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/30 p-4 sm:p-5" aria-label={`Module ${moduleNumber} practical lab tracker`}>
    <div className="flex flex-wrap justify-between gap-3 items-center"><h3 className="font-semibold inline-flex items-center gap-2"><ClipboardCheck size={18} className="text-emerald-700 dark:text-emerald-300"/>Your practical checklist</h3><span className="text-sm font-medium tabular-nums">{checks.size} / {total} tasks</span></div>
    <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 mb-4">Check a task after you verify it in your VM. These are your confirmations, not automated lab results. Saved for your account in this browser.</p>
    <Progress value={checks.size} max={total} label={`Module ${moduleNumber} lab tasks`} color="success" size="sm"/>
    <div className="mt-4 space-y-3">{labs.map(lab=><details key={lab.id} open={!showAll} className="rounded-lg bg-white dark:bg-gray-900 border border-emerald-200 dark:border-emerald-800 p-3 sm:p-4"><summary className="text-sm font-semibold cursor-pointer min-h-8">{lab.title}<span className="ml-2 font-normal tabular-nums text-gray-600 dark:text-gray-400">{lab.tasks.filter((_,index)=>checks.has(`${lab.id}-${index}`)).length}/{lab.tasks.length}</span></summary><div className="mt-2">{lab.tasks.map((task,index)=>{
      const id=`${lab.id}-${index}`;
      return <label key={id} className="flex gap-3 items-start py-3 min-h-11 cursor-pointer text-sm leading-relaxed"><input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-emerald-700" checked={checks.has(id)} onChange={()=>{const updated=new Set(checks);updated.has(id)?updated.delete(id):updated.add(id);try{saveChecks(userId,updated);setChecks(updated);setError('');}catch{setError('Could not save your checklist. Check browser storage and try again.');}}}/><span className={checks.has(id)?'text-emerald-800 dark:text-emerald-200':'text-gray-800 dark:text-gray-200'}>{task}</span></label>;
    })}</div></details>)}</div>
    {error&&<p role="alert" className="text-sm text-red-700 dark:text-red-300 mt-3">{error}</p>}
  </section>;
}
