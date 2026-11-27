import React, { useState, useEffect } from 'react';
import {
  Plus, Search, LayoutGrid, List, CheckSquare,
  Clock, CheckCircle2, MoreHorizontal, Terminal,
  BookOpen, Layers, Check, Wrench, Bug, FileText,
  ShieldCheck, AlertTriangle, ArrowRight, Sparkles, Filter
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Progress } from '../components/ui/Progress';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { mockTasks } from '../data/mockData';
import {
  linuxPracticalWorkbook, type PracticalTask, type ModulePracticalTasks
} from '../data/linuxPracticalTasksData';
import {
  getUserCompletedTasks,
  saveUserCompletedTasks,
  fetchUserProgressFromBackend
} from '../lib/userProgress';
import { formatDate, getPriorityColor, cn } from '../lib/utils';
import type { Task, TaskStatus } from '../types';

const priorityColors: Record<string, string> = {
  low: 'bg-gray-300 dark:bg-gray-600',
  medium: 'bg-blue-500',
  high: 'bg-orange-500',
  urgent: 'bg-red-500',
};

const columns: { id: TaskStatus; label: string; color: string }[] = [
  { id: 'todo', label: 'To Do', color: 'border-gray-300 dark:border-gray-600' },
  { id: 'in_progress', label: 'In Progress', color: 'border-yellow-400' },
  { id: 'review', label: 'Review', color: 'border-purple-400' },
  { id: 'completed', label: 'Completed', color: 'border-green-400' },
];

export function TasksPage() {
  const { user } = useAuth();
  const [view, setView] = useState<'workbook' | 'kanban' | 'list'>('workbook');
  const [selectedModule, setSelectedModule] = useState<number | 'all'>('all');
  const [search, setSearch] = useState('');

  const currentUserId = user?.id || user?.email || 'guest';

  // 64 Practical Tasks completion tracking - dynamically scoped to current user
  const [completedTaskIds, setCompletedTaskIds] = useState<Set<string>>(() => {
    return getUserCompletedTasks(currentUserId);
  });

  // Re-sync when user changes or logs in
  useEffect(() => {
    const local = getUserCompletedTasks(currentUserId);
    setCompletedTaskIds(local);

    if (currentUserId !== 'guest') {
      fetchUserProgressFromBackend(currentUserId).then(backendProgress => {
        if (backendProgress?.completedTasks) {
          const merged = new Set([...Array.from(local), ...backendProgress.completedTasks]);
          setCompletedTaskIds(merged);
          saveUserCompletedTasks(currentUserId, merged);
        }
      }).catch(() => {});
    }
  }, [currentUserId]);

  const togglePracticalTask = (taskId: string) => {
    setCompletedTaskIds(prev => {
      const next = new Set(prev);
      if (next.has(taskId)) {
        next.delete(taskId);
      } else {
        next.add(taskId);
      }
      saveUserCompletedTasks(currentUserId, next);
      return next;
    });
  };

  // Kanban tasks
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem('learnhub_custom_tasks');
      if (saved) {
        const parsed: Task[] = JSON.parse(saved);
        const existingIds = new Set(mockTasks.map(t => t.id));
        return [...parsed.filter(t => !existingIds.has(t.id)), ...mockTasks];
      }
    } catch {}
    return mockTasks;
  });
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'medium' as Task['priority'], dueDate: '' });

  const myTasks = tasks.filter(t => 
    t.userId === user?.id || 
    t.userId === currentUserId ||
    (user?.role !== 'student' && t.assignedBy === user?.id) ||
    // If student has no specifically assigned tasks, show general student cohort tasks
    (user?.role === 'student' && t.userId === 'u1')
  );

  const filteredKanbanTasks = myTasks.filter(t => {
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase());
    const matchPriority = priorityFilter === 'all' || t.priority === priorityFilter;
    return matchSearch && matchPriority;
  });

  // Filter 64 tasks workbook
  const filteredWorkbook = linuxPracticalWorkbook
    .filter(mod => selectedModule === 'all' || mod.moduleNum === selectedModule)
    .map(mod => {
      const filteredTasks = mod.tasks.filter(t => {
        const query = search.toLowerCase();
        return (
          t.title.toLowerCase().includes(query) ||
          t.scenario.toLowerCase().includes(query) ||
          t.requirements.some(r => r.toLowerCase().includes(query)) ||
          t.expectedOutput.toLowerCase().includes(query)
        );
      });
      return { ...mod, tasks: filteredTasks };
    })
    .filter(mod => mod.tasks.length > 0);

  const totalWorkbookTasks = 64;
  const completedWorkbookCount = completedTaskIds.size;
  const workbookProgressPct = Math.round((completedWorkbookCount / totalWorkbookTasks) * 100);

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl mx-auto">
      {/* ─── INTEGRATION NOTICE: TASKS MOVED INTO RESPECTIVE MODULES ─── */}
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mt-0.5">
              <Layers size={20} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                  Practical Workbook Tasks are now integrated inside each curriculum module
                </h2>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                  Integrated
                </span>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 max-w-2xl leading-relaxed">
                Each topic (e.g. <em>Module 1: User & Group Management</em>) now contains its 4 practical verification tasks directly in its curriculum view. You can practice directly in the course or monitor your global 64-task workbook here.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/courses/c1"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm transition-all"
            >
              <span>Open Course Curriculum</span>
              <ArrowRight size={13} />
            </a>
          </div>
        </div>

        {/* Reserved Content Placeholder for user's upcoming content */}
        <div className="mt-4 pt-4 border-t border-emerald-200/60 dark:border-emerald-800/40 flex items-center justify-between gap-3 text-xs text-gray-500 dark:text-gray-400">
          <span className="flex items-center gap-1.5">
            <Sparkles size={13} className="text-amber-500" />
            <span>Reserved for custom content — this page is prepared and ready for your new content.</span>
          </span>
          <span className="text-[11px] font-mono text-gray-400">c1 · 64 tasks</span>
        </div>
      </div>

      {/* ─── 1. HERO HEADER ─── */}
      <div className="bg-gradient-to-r from-gray-900 via-primary-950 to-indigo-950 rounded-2xl p-6 sm:p-8 text-white shadow-sm relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="text-xs bg-orange-500/20 text-orange-300 font-bold px-3 py-1 rounded-full border border-orange-400/30 flex items-center gap-1.5">
                <span>🐧</span> Practical Engineering Tasks
              </span>
              <span className="text-xs bg-indigo-500/30 text-indigo-200 font-bold px-3 py-1 rounded-full border border-indigo-400/30">
                16 Modules · 64 Hands-on Tasks
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold mb-2 leading-tight">
              Linux System Administration Practical Workbook
            </h1>
            <p className="text-gray-300 text-sm max-w-3xl leading-relaxed">
              Unlike static reading, this workbook focuses on performing live tasks on a Linux server: building working configurations, intentionally introducing failures, and debugging root causes.
            </p>

            {/* 5-Step Methodology Badge */}
            <div className="flex flex-wrap items-center gap-2 mt-4 text-xs font-bold text-gray-200">
              <span className="text-gray-400 uppercase tracking-wider text-[11px]">Engineering Method:</span>
              <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/20">1. Build</span>
              <span>➔</span>
              <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/20">2. Verify</span>
              <span>➔</span>
              <span className="px-2.5 py-1 rounded-lg bg-red-500/20 border border-red-400/30 text-red-200">3. Break</span>
              <span>➔</span>
              <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-400/30 text-amber-200">4. Debug</span>
              <span>➔</span>
              <span className="px-2.5 py-1 rounded-lg bg-green-500/20 border border-green-400/30 text-green-200">5. Document</span>
            </div>
          </div>

          <div className="flex flex-col gap-3 flex-shrink-0 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 w-full lg:w-auto lg:min-w-[240px]">
            <div>
              <div className="flex items-center justify-between text-xs text-gray-300 mb-1">
                <span>Workbook Progress</span>
                <span className="font-bold text-white">{completedWorkbookCount} / {totalWorkbookTasks} ({workbookProgressPct}%)</span>
              </div>
              <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-orange-400 to-green-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${workbookProgressPct}%` }}
                />
              </div>
            </div>
            <p className="text-[11px] text-gray-300">
              Target OS: <strong className="text-white">Ubuntu Server 24.04 LTS</strong>
            </p>
          </div>
        </div>
      </div>

      {/* ─── 2. VIEW SWITCHER TABS ─── */}
      <div className="flex border-b border-gray-200 dark:border-gray-800 gap-2 overflow-x-auto">
        <button
          onClick={() => setView('workbook')}
          className={`pb-3 px-4 text-sm font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            view === 'workbook'
              ? 'border-primary-600 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          <Terminal className="w-4 h-4" />
          <span>64 Practical Tasks Workbook</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-primary-100 dark:bg-primary-950/60 text-primary-700 font-bold">
            64
          </span>
        </button>

        <button
          onClick={() => setView('kanban')}
          className={`pb-3 px-4 text-sm font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            view === 'kanban'
              ? 'border-primary-600 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          <span>Kanban Board</span>
        </button>

        <button
          onClick={() => setView('list')}
          className={`pb-3 px-4 text-sm font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            view === 'list'
              ? 'border-primary-600 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          <List className="w-4 h-4" />
          <span>Personal Task List</span>
        </button>
      </div>

      {/* ─── 3. VIEW: WORKBOOK (64 TASKS) ─── */}
      {view === 'workbook' && (
        <div className="space-y-6">
          {/* Search & Module Pills */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <Input
                  placeholder="Search practical tasks by title, command, requirement (e.g. 'chattr', 'LVM', 'systemd', 'UFW', 'Fail2ban', 'cron')..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  leftIcon={<Search className="w-4 h-4 text-gray-400" />}
                />
              </div>
            </div>

            {/* Module Pills */}
            <div className="flex gap-1.5 overflow-x-auto pb-2 scrollbar-none text-xs">
              <button
                onClick={() => setSelectedModule('all')}
                className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                  selectedModule === 'all'
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50'
                }`}
              >
                All Modules (64)
              </button>
              {linuxPracticalWorkbook.map(m => (
                <button
                  key={m.moduleNum}
                  onClick={() => setSelectedModule(m.moduleNum)}
                  className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                    selectedModule === m.moduleNum
                      ? 'bg-primary-600 text-white shadow-sm'
                      : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50'
                  }`}
                >
                  Mod {m.moduleNum}
                </button>
              ))}
            </div>
          </div>

          {/* Module-by-Module Practical Task Listings */}
          <div className="space-y-8">
            {filteredWorkbook.map(mod => (
              <div key={mod.moduleNum} className="space-y-4">
                {/* Module Header */}
                <div className="flex items-center justify-between pb-2 border-b border-gray-200 dark:border-gray-800">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-orange-100 dark:bg-orange-950/60 text-orange-600 flex items-center justify-center font-bold text-sm">
                      {mod.moduleNum}
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {mod.moduleTitle}
                      </h2>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        4 hands-on engineering tasks
                      </p>
                    </div>
                  </div>
                </div>

                {/* 4 Tasks Grid */}
                <div className="grid md:grid-cols-2 gap-4">
                  {mod.tasks.map(task => {
                    const isDone = completedTaskIds.has(task.id);
                    return (
                      <Card
                        key={task.id}
                        className={`border transition-all flex flex-col justify-between hover:shadow-md ${
                          isDone
                            ? 'border-green-300 dark:border-green-900/60 bg-green-50/20 dark:bg-green-950/10'
                            : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800'
                        }`}
                      >
                        <CardBody className="p-5 flex-1 flex flex-col justify-between">
                          <div>
                            {/* Card Top */}
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span className="text-xs font-mono font-semibold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/50 px-2 py-0.5 rounded-md">
                                #{mod.moduleNum}.{task.taskNum}
                              </span>
                              <button
                                onClick={() => togglePracticalTask(task.id)}
                                className={`text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 transition-all ${
                                  isDone
                                    ? 'bg-primary-100 text-primary-800 dark:bg-primary-950/60 dark:text-primary-300'
                                    : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 hover:bg-primary-50 hover:text-primary-600'
                                }`}
                              >
                                {isDone ? (
                                  <>
                                    <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                                    <span>Completed</span>
                                  </>
                                ) : (
                                  <>
                                    <div className="w-3.5 h-3.5 rounded-full border-2 border-gray-400" />
                                    <span>Mark Complete</span>
                                  </>
                                )}
                              </button>
                            </div>

                            {/* Title */}
                            <h3 className={cn(
                              'font-semibold text-base mb-2 leading-snug',
                              isDone ? 'line-through text-gray-500' : 'text-gray-900 dark:text-white'
                            )}>
                              {task.title}
                            </h3>

                            {/* Scenario */}
                            {task.scenario && (
                              <p className="text-xs text-gray-600 dark:text-gray-400 mb-3 italic">
                                {task.scenario}
                              </p>
                            )}

                            {/* Requirements */}
                            <div className="space-y-1.5 mb-3 bg-gray-50 dark:bg-gray-900/60 p-3 rounded-2xl border border-gray-100 dark:border-gray-800">
                              <p className="text-[11px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                Task Steps & Requirements:
                              </p>
                              <ul className="space-y-1 text-xs text-gray-600 dark:text-gray-300">
                                {task.requirements.map((req, ridx) => (
                                  <li key={ridx} className="flex items-start gap-1.5">
                                    <span className="text-primary-500 font-bold">•</span>
                                    <span>{req}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          {/* Expected Output */}
                          <div className="pt-2 border-t border-gray-100 dark:border-gray-700/60 flex items-center justify-between text-xs">
                            <span className="text-gray-500 text-[11px]">
                              <strong>Output:</strong> {task.expectedOutput}
                            </span>
                          </div>
                        </CardBody>
                      </Card>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─── 4. VIEW: KANBAN BOARD ─── */}
      {view === 'kanban' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900 dark:text-white">Active Task Board</h2>
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="w-4 h-4" /> Add Task
            </Button>
          </div>

          <div className="grid md:grid-cols-4 gap-4">
            {columns.map(col => {
              const colTasks = filteredKanbanTasks.filter(t => t.status === col.id);
              return (
                <div key={col.id} className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl p-4 border border-gray-200/60 dark:border-gray-800">
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-200 dark:border-gray-800">
                    <span className="font-semibold text-xs uppercase tracking-wider text-gray-700 dark:text-gray-300">
                      {col.label}
                    </span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700">
                      {colTasks.length}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {colTasks.length === 0 ? (
                      <div className="text-center py-8 text-xs text-gray-400">No tasks in {col.label}</div>
                    ) : (
                      colTasks.map(task => (
                        <Card key={task.id} className="cursor-pointer hover:shadow-sm">
                          <CardBody className="p-3.5 space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-bold text-gray-900 dark:text-white">
                                {task.title}
                              </p>
                              <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-bold uppercase', getPriorityColor(task.priority))}>
                                {task.priority}
                              </span>
                            </div>
                            {task.description && (
                              <p className="text-[11px] text-gray-500 line-clamp-2">
                                {task.description}
                              </p>
                            )}
                            <div className="pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-[11px] text-gray-400">
                              <span>{task.subtasks.length} subtasks</span>
                              <button
                                onClick={() => {
                                  setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: t.status === 'completed' ? 'todo' : 'completed' } : t));
                                }}
                                className="text-primary-600 font-bold hover:underline"
                              >
                                {task.status === 'completed' ? 'Reopen' : 'Done ✓'}
                              </button>
                            </div>
                          </CardBody>
                        </Card>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ─── 5. VIEW: PERSONAL LIST ─── */}
      {view === 'list' && (
        <Card className="border border-gray-200 dark:border-gray-800">
          <CardBody className="p-0 divide-y divide-gray-100 dark:divide-gray-800">
            {filteredKanbanTasks.map(task => (
              <div key={task.id} className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/40">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: t.status === 'completed' ? 'todo' : 'completed' } : t));
                    }}
                  >
                    {task.status === 'completed' ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-gray-300 dark:border-gray-600 hover:border-primary-500" />
                    )}
                  </button>
                  <div>
                    <p className={cn('text-sm font-bold', task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white')}>
                      {task.title}
                    </p>
                    <p className="text-xs text-gray-500">{task.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={cn('text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase', getPriorityColor(task.priority))}>
                    {task.priority}
                  </span>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowCreateModal(false)} />
          <div className="relative bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md shadow-lg space-y-4">
            <h3 className="font-semibold text-lg text-gray-900 dark:text-white">Create Custom Task</h3>
            <Input
              label="Task Title"
              value={newTask.title}
              onChange={e => setNewTask({ ...newTask, title: e.target.value })}
              placeholder="e.g. Test LVM volume extension"
            />
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Description</label>
              <textarea
                value={newTask.description}
                onChange={e => setNewTask({ ...newTask, description: e.target.value })}
                rows={3}
                className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs"
                placeholder="Task details..."
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" onClick={() => setShowCreateModal(false)}>Cancel</Button>
              <Button onClick={() => {
                if (!newTask.title) return;
                const created: Task = {
                  id: `t_${Date.now()}`,
                  title: newTask.title,
                  description: newTask.description,
                  userId: currentUserId,
                  status: 'todo',
                  priority: newTask.priority,
                  completionPercentage: 0,
                  subtasks: [],
                  createdAt: new Date().toISOString(),
                };
                const updatedList = [created, ...tasks];
                setTasks(updatedList);
                try {
                  const customOnly = updatedList.filter(t => !mockTasks.some(m => m.id === t.id));
                  localStorage.setItem('learnhub_custom_tasks', JSON.stringify(customOnly));
                } catch (e) {
                  console.warn('Failed to save tasks:', e);
                }
                setShowCreateModal(false);
                setNewTask({ title: '', description: '', priority: 'medium', dueDate: '' });
              }}>Save Task</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
