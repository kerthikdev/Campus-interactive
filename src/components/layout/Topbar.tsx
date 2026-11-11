import React, { useState } from 'react';
import { Bell, Sun, Moon, Search, ChevronDown, Lock, Shield, X, AlertCircle, Flame, Clock, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useFocusTimer } from '../../context/FocusTimerContext';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { mockNotifications } from '../../data/mockData';
import { cn } from '../../lib/utils';
import type { UserRole } from '../../types';

interface TopbarProps {
  title?: string;
  onOpenMobileMenu?: () => void;
}

export function Topbar({ title, onOpenMobileMenu }: TopbarProps) {
  const { user, logout, switchRole } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const { timerSeconds, isTimerRunning, formatTimer, currentStreak } = useFocusTimer();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Password verification modal for role switching to trainer/admin
  const [roleToSwitch, setRoleToSwitch] = useState<UserRole | null>(null);
  const [switchPassword, setSwitchPassword] = useState('');
  const [switchError, setSwitchError] = useState('');

  const unreadCount = mockNotifications.filter(n => n.userId === user?.id && !n.isRead).length;

  const handleRoleClick = (role: UserRole) => {
    setShowUserMenu(false);
    if (role === 'student') {
      switchRole('student');
      return;
    }
    // For trainer and admin, prompt for password
    setRoleToSwitch(role);
    setSwitchPassword('');
    setSwitchError('');
  };

  const confirmRoleSwitch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleToSwitch) return;
    const res = switchRole(roleToSwitch, switchPassword);
    if (res.success) {
      setRoleToSwitch(null);
      setSwitchPassword('');
      setSwitchError('');
    } else {
      setSwitchError(res.error || 'Incorrect password.');
    }
  };

  return (
    <header className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex-shrink-0 relative z-20">
      <div className="h-14 sm:h-16 flex items-center gap-2 sm:gap-4 px-3 sm:px-6">
        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="md:hidden p-2 -ml-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-gray-600 dark:text-gray-300 transition-colors flex-shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Page title */}
        {title && (
          <h1 className="text-sm sm:text-lg font-semibold text-gray-900 dark:text-white truncate max-w-[140px] sm:max-w-xs">
            {title}
          </h1>
        )}

        {/* Search (Desktop/Tablet) */}
        <div className="hidden sm:block flex-1 max-w-md">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (searchQuery.trim()) {
                navigate('/courses');
              }
            }}
            className="relative"
          >
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search courses, assignments, blogs..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all dark:text-gray-100 placeholder-gray-400"
            />
          </form>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 ml-auto">
          {/* Mobile Search Toggle */}
          <button
            type="button"
            onClick={() => setShowMobileSearch(prev => !prev)}
            aria-label="Toggle search"
            className="sm:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors text-gray-500 dark:text-gray-400"
          >
            {showMobileSearch ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
          </button>

          {/* Streak Pill */}
          <button
            onClick={() => navigate('/dashboard')}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-orange-200 dark:border-orange-900/40 bg-orange-50/80 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400 text-xs font-bold transition-transform hover:scale-105"
            title={`Active Learning Streak: ${currentStreak} days`}
          >
            <Flame className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
            <span>{currentStreak}d streak</span>
          </button>

          {/* Automatic Active Learning Time Pill */}
          <button
            onClick={() => navigate('/dashboard')}
            className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl border text-[11px] sm:text-xs font-bold transition-all ${
              isTimerRunning
                ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 shadow-xs'
                : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
            }`}
            title={isTimerRunning ? 'Actively learning: Time is being counted automatically as you read and scroll' : 'Idle: Resume reading or scrolling to continue tracking time'}
          >
            <span className={`w-2 h-2 rounded-full ${isTimerRunning ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`} />
            <Clock className="w-3.5 h-3.5 hidden sm:block" />
            <span className="font-mono">{formatTimer(timerSeconds)}</span>
            <span className="hidden lg:inline text-[10px] font-normal opacity-80">
              {isTimerRunning ? 'Active' : 'Idle'}
            </span>
          </button>

          {/* Theme toggle */}
          <button onClick={toggleTheme} aria-label="Toggle theme" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors text-gray-500 dark:text-gray-400">
            {isDark ? <Sun className="w-4 h-4 sm:w-5 sm:h-5" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>

          {/* Notifications */}
          <div className="relative">
            <button onClick={() => { setShowNotifications(!showNotifications); setShowUserMenu(false); }} aria-label="Notifications" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors text-gray-500 dark:text-gray-400 relative">
              <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] sm:text-xs rounded-full flex items-center justify-center font-medium">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="fixed left-2 right-2 top-16 sm:top-12 sm:left-auto sm:right-0 sm:absolute sm:w-80 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden z-30">
                <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Notifications</h3>
                  <Badge variant="info">{unreadCount} new</Badge>
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {mockNotifications.filter(n => n.userId === user?.id).slice(0, 5).map(n => (
                    <div key={n.id} className={cn('p-3 border-b border-gray-50 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer', !n.isRead && 'bg-primary-50/30 dark:bg-primary-900/10')}>
                      <div className="flex items-start gap-2">
                        {!n.isRead && <div className="w-2 h-2 bg-primary-600 rounded-full mt-1.5 flex-shrink-0" />}
                        <div className={!n.isRead ? '' : 'ml-4'}>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{n.title}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">{n.message}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <button onClick={() => { navigate('/notifications'); setShowNotifications(false); }} className="w-full p-3 text-sm text-primary-600 dark:text-primary-400 hover:bg-gray-50 dark:hover:bg-gray-700 text-center font-medium transition-colors">
                  View all notifications
                </button>
              </div>
            )}
          </div>

          {/* User menu */}
          <div className="relative">
            <button onClick={() => { setShowUserMenu(!showUserMenu); setShowNotifications(false); }} className="flex items-center gap-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg p-1 sm:p-1.5 transition-colors">
              <Avatar src={user?.avatar} name={user?.name || ''} size="sm" />
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium text-gray-900 dark:text-white leading-tight">{user?.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{user?.role}</p>
              </div>
              <ChevronDown className="w-4 h-4 text-gray-400 hidden md:block" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-12 w-60 max-w-[calc(100vw-1rem)] bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden z-30">
                <div className="p-3 border-b border-gray-100 dark:border-gray-700">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user?.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email}</p>
                </div>
                <div className="p-1">
                  <p className="px-3 py-1.5 text-xs text-gray-400 dark:text-gray-500 font-medium uppercase tracking-wide">Switch Workspace Role</p>
                  {(['student', 'trainer', 'admin'] as const).map(role => (
                    <button
                      key={role}
                      onClick={() => handleRoleClick(role)}
                      className={cn(
                        'w-full flex items-center justify-between text-left px-3 py-2 text-sm rounded-lg transition-colors capitalize',
                        user?.role === role
                          ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-medium'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                      )}
                    >
                      <span>{role}</span>
                      {role !== 'student' && <Lock className="w-3.5 h-3.5 text-gray-400" />}
                    </button>
                  ))}
                </div>
                <div className="p-1 border-t border-gray-100 dark:border-gray-700">
                  <button onClick={() => { logout(); navigate('/login'); setShowUserMenu(false); }} className="w-full text-left px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Mobile Search Bar */}
      {showMobileSearch && (
        <div className="sm:hidden px-3 pb-3 border-t border-gray-100 dark:border-gray-800 pt-2.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (searchQuery.trim()) {
                navigate('/courses');
                setShowMobileSearch(false);
              }
            }}
            className="relative"
          >
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              autoFocus
              placeholder="Search courses, assignments, blogs..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all dark:text-gray-100 placeholder-gray-400"
            />
          </form>
        </div>
      )}

      {/* Role Switch Password Modal */}
      {roleToSwitch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setRoleToSwitch(null)} />
          <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-fade-in border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-950/40 flex items-center justify-center text-primary-600">
                  <Shield className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white capitalize">
                  Switch to {roleToSwitch}
                </h3>
              </div>
              <button onClick={() => setRoleToSwitch(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
              Password verification is required to access the {roleToSwitch.toUpperCase()} dashboard.
            </p>

            {switchError && (
              <div className="flex items-center gap-2 p-2.5 mb-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-lg text-xs text-red-700 dark:text-red-300">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{switchError}</span>
              </div>
            )}

            <form onSubmit={confirmRoleSwitch} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1">
                  Password
                </label>
                <input
                  type="password"
                  autoFocus
                  value={switchPassword}
                  onChange={e => setSwitchPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2 justify-end">
                <Button type="button" variant="secondary" size="sm" onClick={() => setRoleToSwitch(null)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  Verify & Enter
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Click outside to close */}
      {(showNotifications || showUserMenu) && (
        <div className="fixed inset-0 z-[-1]" onClick={() => { setShowNotifications(false); setShowUserMenu(false); }} />
      )}
    </header>
  );
}
