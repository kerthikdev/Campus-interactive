import React, { useState } from 'react';
import { Bell, CheckCheck, Trash2, ClipboardList, BookOpen, FileText, Megaphone, Star, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { mockNotifications } from '../data/mockData';
import { formatRelativeTime, cn } from '../lib/utils';
import type { Notification } from '../types';

const typeIcons: Record<string, React.ReactNode> = {
  assignment: <ClipboardList className="w-4 h-4 text-orange-600" />,
  course: <BookOpen className="w-4 h-4 text-primary-600" />,
  blog: <FileText className="w-4 h-4 text-teal-600" />,
  announcement: <Megaphone className="w-4 h-4 text-purple-600" />,
  grade: <Star className="w-4 h-4 text-yellow-600" />,
  reminder: <Clock className="w-4 h-4 text-red-600" />,
};

const typeBg: Record<string, string> = {
  assignment: 'bg-orange-100 dark:bg-orange-900/30',
  course: 'bg-primary-100 dark:bg-primary-900/30',
  blog: 'bg-teal-100 dark:bg-teal-900/30',
  announcement: 'bg-purple-100 dark:bg-purple-900/30',
  grade: 'bg-yellow-100 dark:bg-yellow-900/30',
  reminder: 'bg-red-100 dark:bg-red-900/30',
};

export function NotificationsPage() {
  const { user } = useAuth();
  const [filter, setFilter] = useState('all');
  const [notifications, setNotifications] = useState<Notification[]>(
    mockNotifications.filter(n => n.userId === user?.id)
  );

  const filtered = filter === 'all'
    ? notifications
    : filter === 'unread'
    ? notifications.filter(n => !n.isRead)
    : notifications.filter(n => n.type === filter);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAllRead = () => setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  const markRead = (id: string) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  const deleteNotification = (id: string) => setNotifications(prev => prev.filter(n => n.id !== id));

  const filters = [
    { value: 'all', label: 'All' },
    { value: 'unread', label: `Unread (${unreadCount})` },
    { value: 'assignment', label: 'Assignments' },
    { value: 'grade', label: 'Grades' },
    { value: 'reminder', label: 'Reminders' },
    { value: 'blog', label: 'Blog' },
    { value: 'announcement', label: 'Announcements' },
  ];

  return (
    <div className="space-y-6 max-w-3xl animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">In-App Notification Center</h1>
            {unreadCount > 0 && <Badge variant="danger">{unreadCount} new</Badge>}
          </div>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
            Real-time updates on assignments, grades, blogs, and approaching deadlines
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="secondary" onClick={markAllRead}>
            <CheckCheck className="w-4 h-4" /> Mark all as read
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {filters.map(f => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={cn(
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all',
              filter === f.value
                ? 'bg-primary-600 text-white shadow-sm'
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <Bell className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-1">No notifications found</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">You're all caught up with your notifications!</p>
        </div>
      ) : (
        <Card>
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {filtered.map(notif => (
              <div
                key={notif.id}
                onClick={() => markRead(notif.id)}
                className={cn(
                  'flex items-start gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors cursor-pointer group',
                  !notif.isRead && 'bg-primary-50/50 dark:bg-primary-950/20'
                )}
              >
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', typeBg[notif.type] || 'bg-gray-100')}>
                  {typeIcons[notif.type] || <Bell className="w-4 h-4 text-gray-600" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {!notif.isRead && <span className="w-2 h-2 rounded-full bg-primary-600 flex-shrink-0" />}
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">{notif.title}</h4>
                    </div>
                    <span className="text-xs text-gray-400 whitespace-nowrap">{formatRelativeTime(notif.createdAt)}</span>
                  </div>

                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">{notif.message}</p>

                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs uppercase font-semibold text-gray-400 tracking-wider">
                      {notif.type}
                    </span>
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        deleteNotification(notif.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

