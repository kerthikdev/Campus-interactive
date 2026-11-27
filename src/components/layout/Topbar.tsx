import {avatarRoleFor} from '../../lib/avatarIdentity';
import React, { useEffect, useRef, useState } from 'react';
import { Bell, Sun, Moon, Search, ChevronDown, Menu, LogOut, User, Settings, Clock, Flame } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useFocusTimer } from '../../context/FocusTimerContext';
import { Avatar } from '../ui/Avatar';
import {NotificationBell} from './NotificationBell';
const pageNames: Record<string, string> = { team: 'Team & referrals', roadmap: 'DevOps roadmap', dashboard: 'Learning dashboard', courses: 'Learning library', certifications:'DevOps certifications', sandbox: 'Practice terminal', assignments: 'Assignments', tasks: 'Tasks', blog: 'Knowledge library', projects: 'Projects', calendar: 'Calendar', analytics: 'Learning insights', notifications: 'Notifications', profile: 'Your profile', settings: 'Settings', students: 'Students', users: 'People' };
export function Topbar({ title, onOpenMobileMenu }: { title?: string; onOpenMobileMenu?: () => void }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { todayMinutes, currentStreak } = useFocusTimer();
  const navigate = useNavigate(); const { pathname } = useLocation();
  const [search, setSearch] = useState(''); const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null); const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (!menuRef.current?.contains(event.target as Node)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener('pointerdown', outside); document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [open]);
  return <header className="workspace-topbar h-[72px] shrink-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center gap-3 px-4 sm:px-7 lg:px-7 relative z-30">
    <button className="icon-button md:hidden" onClick={onOpenMobileMenu} aria-label="Open navigation"><Menu className="w-5 h-5" /></button>
    <div className="min-w-0 flex-1"><p className="text-xs text-gray-500 hidden sm:block">OrivianCampus</p><p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{title || pageNames[pathname.split('/')[1]] || 'Workspace'}</p></div>
    <form className="hidden lg:flex items-center gap-2 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl px-3 w-64 h-11" onSubmit={event => { event.preventDefault(); navigate(`/courses?q=${encodeURIComponent(search.trim())}`); setSearch(''); }} role="search">
      <Search className="w-4 h-4 text-gray-500" /><input aria-label="Search courses and tracks" placeholder="Find a course or track" value={search} onChange={event => setSearch(event.target.value)} className="w-full min-w-0 bg-transparent border-0 focus:outline-none text-sm dark:text-gray-100" /><button type="submit" className="sr-only">Search</button>
    </form>
    <span className="hidden xl:inline-flex items-center gap-1.5 text-xs text-orange-800 dark:text-orange-200 bg-orange-50 dark:bg-orange-950/40 rounded-full px-3 py-2"><Flame size={15} />{currentStreak}-day streak</span>
    <span className="hidden xl:flex items-center gap-2 text-xs text-gray-500 border-l border-gray-200 dark:border-gray-700 pl-5 ml-2"><Clock className="w-4 h-4" />{todayMinutes} min today</span>
    <button onClick={toggleTheme} aria-label={isDark ? 'Use light theme' : 'Use dark theme'} className="icon-button">{isDark ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}</button>
    <NotificationBell/>
    <div ref={menuRef} className="relative border-l border-gray-200 dark:border-gray-700 pl-3">
      <button ref={trigger} onClick={() => setOpen(value => !value)} aria-label="Account options" aria-haspopup="true" aria-expanded={open} aria-controls="account-options" className="flex items-center gap-2 rounded-xl min-h-11 p-1"><Avatar name={user?.name||''} src={user?.avatar} role={avatarRoleFor(user)} size="md"/><ChevronDown className="w-3 h-3 text-gray-500 hidden sm:block" /></button>
      {open && <div id="account-options" className="absolute right-0 top-14 w-64 workspace-panel p-2 shadow-lg">
        <div className="px-3 py-3 border-b border-gray-200 dark:border-gray-700 mb-1"><p className="text-sm font-medium truncate">{user?.name}</p><p className="text-xs text-gray-500 truncate">{user?.email}</p><p className="text-xs text-gray-500 capitalize mt-1">{user?.role} account</p></div>
        <Link className="sidebar-link text-sm" to="/profile"><User className="w-4 h-4" />Your profile</Link>
        <Link className="sidebar-link text-sm" to="/settings"><Settings className="w-4 h-4" />Settings</Link>
        <button className="sidebar-link text-sm w-full" onClick={() => { logout(); navigate('/signed-out'); }}><LogOut className="w-4 h-4" />Sign out</button>
      </div>}
    </div>
  </header>;
}
