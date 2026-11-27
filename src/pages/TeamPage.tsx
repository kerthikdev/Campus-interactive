import React, { useCallback, useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Users, Ticket, Mail, Copy, Check, RefreshCw, ShieldCheck, GraduationCap, Search, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { mockCourses } from '../data/mockData';
import { courseProgress } from '../lib/courseProgress';
import { Button } from '../components/ui/Button';
import { Progress } from '../components/ui/Progress';

type Member = {id:string;name:string;email:string;role:'student'|'trainer';parentId:string;isActive:boolean;studentCount:number;completedLessons:string[];studyMinutes:number;streak:number;lastActivity:string|null};
type Invitation = {id:string;email:string;role:string;status:string;createdAt:string;expiresAt:string};
type Team = {role:string;canInvite:boolean;members:Member[]};
const totals = (member:Member) => {
  const completed=new Set(member.completedLessons);
  const results=mockCourses.map(course=>courseProgress(course,completed));
  const done=results.reduce((sum,item)=>sum+item.completed,0),total=results.reduce((sum,item)=>sum+item.total,0);
  return {done,total,percentage:total?Math.round(done/total*100):0};
};
async function responseData(response:Response) {
  const data=await response.json();
  if(!response.ok)throw new Error(typeof data.detail==='string'?data.detail:'Could not load your team. Try again.');
  return data;
}
export function TeamPage() {
  const {user}=useAuth();
  const admin=user?.role==='admin';
  const allowed=admin||user?.role==='trainer';
  const request = useRef<AbortController|null>(null);
  const [team,setTeam]=useState<Team|null>(null);
  const [invites,setInvites]=useState<Invitation[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [query,setQuery]=useState('');
  const [tab,setTab]=useState<'people'|'invitations'>('people');
  const [acceptCode,setAcceptCode]=useState('');
  const [email,setEmail]=useState('');
  const [busy,setBusy]=useState(false);
  const [fresh,setFresh]=useState<{code:string;email:string}|null>(null);
  const [copied,setCopied]=useState(false);
  const [notice,setNotice]=useState('');
  const load=useCallback(async()=>{
    if(!allowed){setLoading(false);return;}
    request.current?.abort();
    const controller=new AbortController();request.current=controller;
    setLoading(true);setError('');
    try{
      const data=await responseData(await apiFetch('/api/v3/team',{signal:controller.signal}));
      const rows=data.canInvite?await responseData(await apiFetch('/api/v3/invitations',{signal:controller.signal})):[];
      if(!controller.signal.aborted){setTeam(data);setInvites(rows);}
    }catch(error){if(!controller.signal.aborted){setError(error instanceof Error?error.message:'Could not load your team.');setTeam(null);}}
    finally{if(!controller.signal.aborted)setLoading(false);}
  },[allowed,user?.id]);
  useEffect(()=>{setTeam(null);setFresh(null);setInvites([]);void load();return()=>request.current?.abort();},[load]);
  const members=team?.members||[];
  const students=members.filter(person=>person.role==='student');
  const people=members.filter(person=>person.role===(admin?'trainer':'student'));
  const filtered=people.filter(person=>`${person.name} ${person.email}`.toLowerCase().includes(query.toLowerCase()));
  const createInvite=async(event:React.FormEvent)=>{
    event.preventDefault();setBusy(true);setNotice('');
    try{
      const data=await responseData(await apiFetch('/api/v3/invitations',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})}));
      setFresh({code:data.code,email:data.email});setCopied(false);setEmail('');setTab('invitations');await load();
    }catch(error){setNotice(error instanceof Error?error.message:'Could not create referral.');}
    finally{setBusy(false);}
  };
  const revoke=async(id:string)=>{
    setBusy(true);setNotice('');
    try{await responseData(await apiFetch(`/api/v3/invitations/${id}/revoke`,{method:'POST'}));if(fresh&&invites.find(row=>row.id===id)?.email===fresh.email)setFresh(null);await load();}
    catch(error){setNotice(error instanceof Error?error.message:'Could not revoke invitation.');}finally{setBusy(false);}
  };
  if(!allowed)return <div className="workspace-panel p-8"><h1 className="workspace-title">Team access is restricted</h1><p className="mt-3 text-sm text-gray-600 dark:text-gray-400">Your trainer can help with your account and progress.</p><Link to="/dashboard" className="inline-flex min-h-11 items-center text-primary-700 dark:text-primary-200 mt-4">Back to dashboard</Link></div>;
  return <div className="space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="workspace-eyebrow">OrivianCampus · Version 3</p><h1 className="workspace-title mt-2">{admin?'Trainer management':'Your student workspace'}</h1><p className="text-sm text-gray-600 dark:text-gray-400 mt-3">{admin?'Invite trainers and follow the progress of their student cohorts.':'Invite students, follow their learning and see who needs support.'}</p></div><Button variant="outline" onClick={load} disabled={loading||busy}><RefreshCw size={15}/>Refresh</Button></header>
    {error&&<div role="alert" className="workspace-panel p-5 text-red-700 dark:text-red-300">{error}<Button variant="ghost" onClick={load}>Try again</Button></div>}
    {notice&&<p role="alert" className="text-sm text-red-700 dark:text-red-300">{notice}</p>}
    {admin&&<details className="workspace-panel p-5"><summary className="cursor-pointer text-sm font-medium">Accept an additional organization invitation</summary><form className="flex flex-wrap items-end gap-3 mt-4" onSubmit={async event=>{event.preventDefault();setBusy(true);try{await responseData(await apiFetch('/api/organization/invitations/accept',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:acceptCode})}));setAcceptCode('');setNotice('Organization membership accepted.');await load();}catch(error){setNotice((error as Error).message);}finally{setBusy(false);}}}><label className="flex-1 min-w-[160px] text-xs">Organization invitation code<input className="input mt-2" required maxLength={100} value={acceptCode} onChange={event=>setAcceptCode(event.target.value)}/></label><Button type="submit" disabled={busy}>Accept invitation</Button></form></details>}
    {loading&&!team?<p role="status" className="workspace-panel p-8 text-sm">Loading your assigned team…</p>:team&&<>
      <section className="grid sm:grid-cols-3 gap-4" aria-label="Your team summary"><div className="workspace-panel p-5"><Users size={20} className="text-primary-700 dark:text-primary-200"/><p className="text-3xl font-semibold mt-3">{people.length}</p><p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{admin?'Your trainers':'Your students'}</p></div><div className="workspace-panel p-5"><GraduationCap size={20} className="text-emerald-700 dark:text-emerald-300"/><p className="text-3xl font-semibold mt-3">{admin?students.length:students.filter(person=>person.studyMinutes>0).length}</p><p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{admin?'Students in your trainer cohorts':'Students with recorded study time'}</p></div><div className="workspace-panel p-5"><Ticket size={20} className="text-amber-700 dark:text-amber-300"/><p className="text-3xl font-semibold mt-3">{invites.filter(row=>row.status==='pending').length}</p><p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Pending invitations</p></div></section>
      <section className="workspace-panel p-5 sm:p-6"><div className="flex items-start gap-3"><ShieldCheck size={23} className="text-primary-700 dark:text-primary-200 shrink-0"/><div><h2 className="font-semibold">Invite a {admin?'trainer / expert':'student'}</h2><p className="text-xs text-gray-600 dark:text-gray-400 mt-2 leading-relaxed">Codes are linked to the recipient’s email, work once, and expire after 7 days. {admin?'Your trainer will be able to invite their own students.':'Students who register with your code are assigned to you.'}</p></div></div>{team.canInvite?<form onSubmit={createInvite} className="flex flex-wrap items-end gap-3 mt-5"><div className="flex-1 min-w-[180px]"><label className="block text-xs font-medium mb-2" htmlFor="invite-email">Recipient email address</label><input className="input min-h-11" id="invite-email" type="email" maxLength={255} required value={email} disabled={busy} onChange={event=>setEmail(event.target.value)} placeholder="name@example.com"/></div><Button type="submit" isLoading={busy}>Generate referral code</Button></form>:<p className="text-sm mt-4 text-amber-800 dark:text-amber-200">This legacy account has not been linked to the V3 hierarchy. Contact oriviancampus@gmail.com for account setup. Existing learning data is preserved.</p>}</section>
      {fresh&&<section className="workspace-panel p-5 border-primary-300 dark:border-primary-700" aria-label="New referral code"><h2 className="font-semibold">Referral ready for {fresh.email}</h2><p className="text-xs text-gray-600 dark:text-gray-400 mt-2">Copy this code now. It is shown only in this session. Send it directly to the intended recipient.</p><code className="block p-3 bg-primary-50 dark:bg-primary-950 rounded-lg text-sm break-all mt-4 select-all">{fresh.code}</code><div className="flex flex-wrap gap-3 mt-4"><Button variant="outline" onClick={async()=>{try{await navigator.clipboard.writeText(fresh.code);setCopied(true);}catch{setNotice('Copy is unavailable. Select the code above and copy it manually.');}}}>{copied?<Check size={15}/>:<Copy size={15}/>} {copied?'Copied':'Copy code'}</Button><a className="inline-flex items-center gap-2 min-h-11 text-sm text-primary-700 dark:text-primary-200" href={`mailto:${encodeURIComponent(fresh.email)}?subject=${encodeURIComponent('Your OrivianCampus invitation')}&body=${encodeURIComponent(`You’re invited to OrivianCampus as a ${admin?'trainer / expert':'student'}.\n\nSign up at ${window.location.origin}/signup using ${fresh.email} and referral code:\n${fresh.code}\n\nThis code can be used once and expires in 7 days.`)}`}><Mail size={16}/>Compose invitation email</a><Button variant="ghost" onClick={()=>setFresh(null)}>Dismiss code</Button></div></section>}
      <div className="flex flex-wrap justify-between gap-3 items-center"><div className="dashboard-range" role="group" aria-label="Team workspace view"><button aria-pressed={tab==='people'} onClick={()=>setTab('people')}>{admin?'Trainers':'Students'}</button><button aria-pressed={tab==='invitations'} onClick={()=>setTab('invitations')}>Invitations</button></div>{tab==='people'&&<label className="relative"><span className="sr-only">Search your team</span><Search size={15} className="absolute top-3.5 left-3 text-gray-500"/><input className="input pl-9 text-sm" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search name or email"/></label>}</div>
      {tab==='people'?<section className="space-y-3" aria-label={admin?'Your trainers':'Your students'}>{!filtered.length?<div className="workspace-panel p-10 text-center"><Users className="mx-auto text-primary-600 dark:text-primary-300" size={28}/><h2 className="font-semibold mt-4">{query?'No matching team members':`Your first ${admin?'trainer':'student'} starts with an invitation.`}</h2><p className="text-sm text-gray-600 dark:text-gray-400 mt-2">{query?'Try another name or email.':'New accounts appear here after redeeming a referral code.'}</p></div>:filtered.map(person=>{
        const progress=totals(person);const cohort=students.filter(student=>student.parentId===person.id);
        return <details key={person.id} className="workspace-panel overflow-hidden"><summary className="p-5 cursor-pointer flex flex-wrap items-center gap-4 list-none"><span className="h-10 w-10 rounded-xl bg-primary-50 dark:bg-primary-950 text-primary-700 dark:text-primary-200 flex items-center justify-center font-semibold shrink-0">{person.name.charAt(0)}</span><span className="flex-1 min-w-0"><strong className="block text-sm">{person.name}</strong><span className="block text-xs text-gray-600 dark:text-gray-400 break-all mt-1">{person.email}</span></span><span className="text-xs text-gray-600 dark:text-gray-400">{admin?`${cohort.length} students · ${cohort.reduce((sum,s)=>sum+s.studyMinutes,0)} cohort study minutes`:`${progress.done} items · ${person.studyMinutes} study minutes`}</span><ChevronDown size={16}/></summary><div className="border-t border-gray-200 dark:border-gray-700 p-5"><p className="text-xs text-gray-600 dark:text-gray-400 mb-3">{person.isActive?'Active account':'Inactive account'} · Last recorded learning: {person.lastActivity?new Date(person.lastActivity).toLocaleString():'No activity recorded'}</p>{admin?<><h3 className="text-sm font-semibold mb-3">Assigned students</h3>{!cohort.length?<p className="text-xs text-gray-600 dark:text-gray-400">No students have joined this trainer yet.</p>:cohort.map(student=><MemberProgress key={student.id} person={student}/>)}</>:<MemberProgress person={person}/>}</div></details>;
      })}</section>:<section className="workspace-panel p-5" aria-label="Your invitations"><h2 className="font-semibold">Invitation history</h2><p className="text-xs text-gray-600 dark:text-gray-400 mt-2 mb-4">Only invitations you issued are shown here. Codes cannot be retrieved after dismissal.</p>{!invites.length?<p className="text-sm text-gray-600 dark:text-gray-400 py-6">No invitations yet.</p>:<ul className="divide-y divide-gray-100 dark:divide-gray-800">{invites.map(invite=><li key={invite.id} className="py-4 flex flex-wrap items-center gap-3"><div className="flex-1 min-w-0"><p className="text-sm font-medium break-all">{invite.email}</p><p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{invite.role} · Expires {new Date(invite.expiresAt).toLocaleDateString()}</p></div><span className="dashboard-pill capitalize">{invite.status}</span>{invite.status==='pending'&&<Button variant="ghost" size="sm" disabled={busy} onClick={()=>revoke(invite.id)}>Revoke</Button>}</li>)}</ul>}</section>}
    </>}
  </div>;
}
function MemberProgress({person}:{person:Member}) {
  const progress=totals(person);
  const completed=new Set(person.completedLessons);
  const courses=mockCourses.map(course=>({course,progress:courseProgress(course,completed)})).filter(item=>item.progress.completed>0);
  return <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800 mb-3"><div className="flex flex-wrap justify-between gap-2"><p className="text-sm font-medium">{person.name}</p><span className="text-xs text-gray-600 dark:text-gray-400">{person.studyMinutes} study minutes · {person.streak} day streak</span></div><p className="text-xs text-gray-600 dark:text-gray-400 mt-2">{progress.done} of {progress.total} current curriculum items complete</p><Progress className="mt-3" label={`${person.name} curriculum progress`} value={progress.percentage} size="sm"/>{courses.length>0&&<ul className="mt-3 space-y-2">{courses.map(item=><li key={item.course.id} className="flex justify-between gap-2 text-xs"><span>{item.course.title}</span><span>{item.progress.completed}/{item.progress.total}</span></li>)}</ul>}</div>;
}
