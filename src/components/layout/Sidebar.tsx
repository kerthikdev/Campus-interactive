import {Avatar} from '../ui/Avatar';
import {avatarRoleFor} from '../../lib/avatarIdentity';
import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, BookOpen, ClipboardList, CheckSquare, FileText, FolderKanban, Calendar, BarChart3, Bell, Settings, Users, GraduationCap, ChevronLeft, ChevronRight, LogOut, Terminal, X, Command, Map, Award } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { OrivianLogo } from '../ui/OrivianLogo';
import { cn } from '../../lib/utils';
const groups = [
  { title: 'Learn', items: [{to:'/dashboard',icon:LayoutDashboard,label:'Dashboard'},{to:'/my-batches',icon:Users,label:'My batches'},{to:'/roadmap',icon:Map,label:'Roadmap'},{to:'/courses',icon:BookOpen,label:'Learning library'},{to:'/linux-basics',icon:Terminal,label:'Linux Basics (Visual)'},{to:'/classroom',icon:BookOpen,label:'Classroom'},{to:'/certifications',icon:Award,label:'Certifications'},{to:'/sandbox',icon:Terminal,label:'Practice terminal'},{to:'/assignments',icon:ClipboardList,label:'Assignments'},{to:'/learning-work',icon:GraduationCap,label:'My batch work'}] },
  { title: 'Organize', items: [{to:'/tasks',icon:CheckSquare,label:'Tasks'},{to:'/projects',icon:FolderKanban,label:'Projects'},{to:'/calendar',icon:Calendar,label:'Calendar'}] },
  { title: 'Explore', items: [{to:'/blog',icon:FileText,label:'Knowledge library'},{to:'/analytics',icon:BarChart3,label:'Insights'},{to:'/team',icon:Users,label:'Team & referrals'}] },
  { title: 'Account', items: [{to:'/notifications',icon:Bell,label:'Notifications'},{to:'/settings',icon:Settings,label:'Settings'}] },
];
export function Sidebar({ mobileOpen=false, onCloseMobile }: { mobileOpen?: boolean; onCloseMobile?: () => void }) {
  const { user, logout } = useAuth(); const navigate=useNavigate(); const {pathname}=useLocation();
  const [collapsed,setCollapsed]=useState(false); const drawer=useRef<HTMLElement>(null);
  useEffect(()=>{ onCloseMobile?.(); },[pathname]);
  useEffect(()=>{
    if(!mobileOpen) return;
    const previous=document.activeElement as HTMLElement; const overflow=document.body.style.overflow;document.body.style.overflow='hidden';
    drawer.current?.querySelector<HTMLButtonElement>('button')?.focus();
    const key=(event:KeyboardEvent)=>{
      if(event.key==='Escape') onCloseMobile?.();
      if(event.key==='Tab') {
        const elements=drawer.current?.querySelectorAll<HTMLElement>('a,button');if(!elements?.length)return;
        const first=elements[0],last=elements[elements.length-1];
        if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
        else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
      }
    };
    document.addEventListener('keydown',key);
    return()=>{document.removeEventListener('keydown',key);document.body.style.overflow=overflow;previous?.focus();};
  },[mobileOpen]);
  if(!user)return null;
  const body=(compact:boolean,mobile=false)=><>
    <div className={cn('flex items-center gap-3 h-[72px] shrink-0 px-5',compact&&'px-3 justify-center')}>
      <Link to="/dashboard" className={cn('rounded-lg', !compact && 'flex-1')} aria-label="OrivianCampus by OrivianLabs — overview"><OrivianLogo size={mobile ? 'sm' : 'md'} collapsed={compact} /></Link>
      {mobile&&<button className="icon-button" aria-label="Close navigation" onClick={onCloseMobile}><X className="w-5 h-5" /></button>}
    </div>
    <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
      {groups.map(group=>{
        const items=group.items.filter(item=>item.to!=='/students'||user.role==='trainer'||user.role==='admin').filter(item=>item.to!=='/team'||user.role==='trainer'||user.role==='admin');
        return <div key={group.title}>{!compact&&<p className="px-3 mb-2 text-[11px] uppercase tracking-[.1em] font-medium text-gray-500">{group.title}</p>}<div className="space-y-1">{items.map(item=><NavLink key={item.to} to={item.to} aria-label={item.label} title={compact?item.label:undefined} className={({isActive})=>cn('flex items-center gap-3 rounded-lg px-3 min-h-11 text-sm transition-colors',compact&&'justify-center',isActive?'bg-primary-50 text-primary-800 ring-1 ring-inset ring-primary-200/70 dark:bg-primary-900/60 dark:text-primary-100 font-medium':'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800')}><item.icon className="w-[18px] h-[18px] shrink-0" />{!compact&&item.label}</NavLink>)}</div></div>;
      })}
    </nav>
    <div className="border-t border-gray-200 dark:border-gray-800 p-3 space-y-1">
      <Link to="/profile" aria-label="Your profile" title={compact?user.name:undefined} className={cn('account-sidebar-profile',compact&&'account-sidebar-profile-compact')}><Avatar name={user.name} src={user.avatar} role={avatarRoleFor(user)} size="md"/>{!compact&&<span><strong>{user.name}</strong><small>{user.managementRole?'Management':user.role} account</small></span>}</Link>
      {!compact&&<div className="px-3 py-2"><p className="text-xs text-gray-500">A little progress, every day.</p></div>}
      {!mobile&&<button className="flex gap-3 items-center w-full min-h-10 px-3 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 text-xs" onClick={()=>setCollapsed(v=>!v)} aria-label={compact?'Expand navigation':'Collapse navigation'} aria-expanded={!compact}>{compact?<ChevronRight className="w-4 h-4" />:<ChevronLeft className="w-4 h-4" />}{!compact&&'Collapse navigation'}</button>}
      <button className="flex gap-3 items-center w-full min-h-10 px-3 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 text-xs" aria-label="Sign out" onClick={()=>{logout();navigate('/signed-out');}}><LogOut className="w-4 h-4" />{!compact&&'Sign out'}</button>
    </div>
  </>;
  return <>
    <aside className={cn('workspace-sidebar hidden md:flex h-[100dvh] flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 shrink-0',collapsed?'w-[76px]':'w-[256px]')}>{body(collapsed)}</aside>
    {mobileOpen&&<div className="fixed inset-0 z-50 md:hidden"><div className="absolute inset-0 bg-gray-950/40" onClick={onCloseMobile} /><aside ref={drawer} role="dialog" aria-modal="true" aria-label="Navigation" className="workspace-sidebar relative h-[100dvh] w-[280px] max-w-[88vw] bg-white dark:bg-gray-900 flex flex-col shadow-xl">{body(false,true)}</aside></div>}
  </>;
}
