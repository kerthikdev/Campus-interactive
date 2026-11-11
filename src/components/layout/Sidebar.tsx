import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, ClipboardList, CheckSquare, FileText,
  FolderKanban, Calendar, BarChart3, Bell, User, Settings,
  Users, GraduationCap, ChevronLeft, ChevronRight, LogOut,
  Shield, BookMarked, Terminal, X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../ui/Avatar';
import { OrivianLogo } from '../ui/OrivianLogo';
import { cn, getInitials } from '../../lib/utils';

const studentNav = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/courses', icon: BookOpen, label: 'My Courses' },
  { to: '/sandbox', icon: Terminal, label: 'Ubuntu Sandbox' },
  { to: '/assignments', icon: ClipboardList, label: 'Assignments' },
  { to: '/tasks', icon: CheckSquare, label: 'Tasks' },
  { to: '/blog', icon: FileText, label: 'Blog & Knowledge' },
  { to: '/projects', icon: FolderKanban, label: 'Projects' },
  { to: '/calendar', icon: Calendar, label: 'Calendar' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
  { to: '/profile', icon: User, label: 'My Profile' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

const trainerNav = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/courses', icon: BookOpen, label: 'My Courses' },
  { to: '/sandbox', icon: Terminal, label: 'Ubuntu Sandbox' },
  { to: '/assignments', icon: ClipboardList, label: 'Assignments' },
  { to: '/tasks', icon: CheckSquare, label: 'Tasks' },
  { to: '/blog', icon: FileText, label: 'Blog & Knowledge' },
  { to: '/projects', icon: FolderKanban, label: 'Projects' },
  { to: '/calendar', icon: Calendar, label: 'Calendar' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/students', icon: GraduationCap, label: 'My Students' },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
  { to: '/profile', icon: User, label: 'Profile' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

const adminNav = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/users', icon: Users, label: 'User Management' },
  { to: '/courses', icon: BookOpen, label: 'Courses' },
  { to: '/sandbox', icon: Terminal, label: 'Ubuntu Sandbox' },
  { to: '/assignments', icon: ClipboardList, label: 'Assignments' },
  { to: '/blog', icon: FileText, label: 'Blog & Knowledge' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

const navByRole = { student: studentNav, trainer: trainerNav, admin: adminNav };
const roleColors: Record<string, string> = {
  admin: 'text-red-600 bg-red-100',
  trainer: 'text-green-600 bg-green-100',
  student: 'text-blue-600 bg-blue-100',
};
const roleIcons: Record<string, React.ReactNode> = {
  admin: <Shield className="w-3 h-3" />,
  trainer: <BookMarked className="w-3 h-3" />,
  student: <GraduationCap className="w-3 h-3" />,
};

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function Sidebar({ mobileOpen = false, onCloseMobile }: SidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  if (!user) return null;

  const navItems = navByRole[user.role];

  const renderSidebarBody = (isDrawer: boolean) => {
    const isCollapsed = isDrawer ? false : collapsed;
    return (
      <>
        {/* Logo */}
        <div className="flex items-center gap-3 px-3.5 py-4 border-b border-gray-100 dark:border-gray-800">
          <OrivianLogo size="sm" collapsed={isCollapsed} showSubtitle={!isCollapsed} />
          {isDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="ml-auto p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              className={cn('ml-auto p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors', collapsed && 'mx-auto ml-auto')}
            >
              {collapsed ? <ChevronRight className="w-4 h-4 text-gray-500" /> : <ChevronLeft className="w-4 h-4 text-gray-500" />}
            </button>
          )}
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-2 py-4 overflow-y-auto space-y-0.5">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => { if (isDrawer) onCloseMobile?.(); }}
              className={({ isActive }) => cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative',
                isActive
                  ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-medium'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100',
                isCollapsed && 'justify-center'
              )}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && <span className="text-sm">{item.label}</span>}
              {isCollapsed && (
                <div className="absolute left-14 bg-gray-900 text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                  {item.label}
                </div>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User Info */}
        <div className="border-t border-gray-100 dark:border-gray-800 p-3">
          {!isCollapsed ? (
            <div className="flex items-center gap-3">
              <Avatar src={user.avatar} name={user.name} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user.name}</p>
                <div className={cn('inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full font-medium', roleColors[user.role])}>
                  {roleIcons[user.role]}
                  {user.role}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onCloseMobile?.();
                  logout();
                  navigate('/login');
                }}
                className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-gray-500 hover:text-red-500 transition-colors"
                aria-label="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex justify-center">
              <Avatar src={user.avatar} name={user.name} size="sm" />
            </div>
          )}
        </div>
      </>
    );
  };

  return (
    <>
      {/* Desktop persistent collapsible sidebar */}
      <aside className={cn(
        'hidden md:flex h-[100dvh] flex-col bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 transition-all duration-300 flex-shrink-0',
        collapsed ? 'w-16' : 'w-64'
      )}>
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-72 max-w-[82vw] h-[100dvh] flex flex-col bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 shadow-2xl animate-fade-in">
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}
    </>
  );
}
