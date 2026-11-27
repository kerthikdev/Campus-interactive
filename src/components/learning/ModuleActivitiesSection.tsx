import React, { useState, useEffect } from 'react';
import {
  ClipboardList,
  CheckCircle2,
  Clock,
  Terminal,
  FolderGit2,
  Check,
  Send,
  Upload,
  X,
  AlertCircle,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  Wrench,
  Copy,
  Sparkles
} from 'lucide-react';
import {
  linuxAssignmentPack,
  linuxSubmissionRequirements,
  type LinuxAssignment
} from '../../data/linuxAssignmentsData';
import {
  linuxPracticalWorkbook,
  type PracticalTask
} from '../../data/linuxPracticalTasksData';
import {
  getUserCompletedTasks,
  saveUserCompletedTasks,
  getUserSubmittedAssignments,
  saveUserSubmittedAssignments
} from '../../lib/userProgress';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { getTrackActivities } from '../../data/trackActivitiesRegistry';

interface ModuleActivitiesSectionProps {
  courseId?: string;
  courseTitle?: string;
  moduleNumber: number;
  moduleTitle: string;
  userId: string;
  readOnly?: boolean;
  defaultTab?: 'assignments' | 'tasks';
  initialTab?: 'assignments' | 'tasks';
}

export function ModuleActivitiesSection({
  courseId = 'c1',
  courseTitle = 'DevOps',
  moduleNumber,
  moduleTitle,
  userId,
  readOnly = false,
  defaultTab = 'assignments',
  initialTab,
}: ModuleActivitiesSectionProps) {
  const [activeTab, setActiveTab] = useState<'assignments' | 'tasks'>(initialTab || defaultTab);

  // Retrieve assignments and tasks for this specific module across any course track
  const activities = getTrackActivities(courseId, moduleNumber, moduleTitle, courseTitle);
  const moduleAssignments = activities.assignments;
  const moduleTasks = activities.tasks;

  // Completed practical tasks
  const [completedTaskIds, setCompletedTaskIds] = useState<Set<string>>(() => getUserCompletedTasks(userId));

  // Submitted assignments
  const [submittedIds, setSubmittedIds] = useState<Set<string>>(() => getUserSubmittedAssignments(userId));

  useEffect(() => {
    setCompletedTaskIds(getUserCompletedTasks(userId));
    setSubmittedIds(getUserSubmittedAssignments(userId));
  }, [userId, moduleNumber]);

  // Submission modal state
  const [submittingAssignment, setSubmittingAssignment] = useState<LinuxAssignment | null>(null);
  const [githubUrl, setGithubUrl] = useState('');
  const [terminalOutput, setTerminalOutput] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const [deliverablesChecked, setDeliverablesChecked] = useState<Record<string, boolean>>({
    'README.md': false,
    'commands.md': false,
    'output.txt': false,
    'screenshots/': false,
    'troubleshooting.md': false
  });

  const toggleTask = (taskId: string) => {
    if (readOnly) return;
    const next = new Set(completedTaskIds);
    if (next.has(taskId)) next.delete(taskId);
    else next.add(taskId);
    setCompletedTaskIds(next);
    saveUserCompletedTasks(userId, next);
  };

  const handleOpenSubmit = (asgn: LinuxAssignment) => {
    setSubmittingAssignment(asgn);
    setGithubUrl('');
    setTerminalOutput('');
    setSubmitSuccess(false);
    setDeliverablesChecked({
      'README.md': false,
      'commands.md': false,
      'output.txt': false,
      'screenshots/': false,
      'troubleshooting.md': false
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submittingAssignment || readOnly) return;

    const next = new Set(submittedIds);
    next.add(submittingAssignment.id);
    setSubmittedIds(next);
    saveUserSubmittedAssignments(userId, next);
    setSubmitSuccess(true);
    setTimeout(() => {
      setSubmittingAssignment(null);
      setSubmitSuccess(false);
    }, 1200);
  };

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const diffColors = {
    easy: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    medium: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    hard: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
  };

  return (
    <div className="module-activities-container space-y-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-900/40 p-4 sm:p-5 mt-4">
      {/* Activity Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-200 dark:border-gray-800">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('assignments')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'assignments'
                ? 'bg-primary-600 text-white shadow-xs'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            <ClipboardList size={14} />
            Assignments ({moduleAssignments.length})
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20">
              {moduleAssignments.filter(a => submittedIds.has(a.id)).length}/{moduleAssignments.length} done
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tasks')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'tasks'
                ? 'bg-primary-600 text-white shadow-xs'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            <Wrench size={14} />
            Practical Tasks ({moduleTasks.length})
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20">
              {moduleTasks.filter(t => completedTaskIds.has(t.id)).length}/{moduleTasks.length} checked
            </span>
          </button>
        </div>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          Module {moduleNumber} Practical Deliverables
        </span>
      </div>

      {/* ─── TAB 1: MODULE ASSIGNMENTS ────────────────────────────────────── */}
      {activeTab === 'assignments' && (
        <div className="space-y-4">
          {moduleAssignments.length === 0 ? (
            <p className="text-sm text-gray-400 italic py-4">No specific assignments configured for this module yet.</p>
          ) : (
            <div className="grid gap-4">
              {moduleAssignments.map(asgn => {
                const isSubmitted = submittedIds.has(asgn.id);
                return (
                  <div
                    key={asgn.id}
                    className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-850/60 shadow-xs space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-primary-50 dark:bg-primary-950 text-primary-700 dark:text-primary-300 border border-primary-200/60 dark:border-primary-800/60">
                          {asgn.code}
                        </span>
                        <h4 className="text-sm font-bold text-gray-900 dark:text-white">{asgn.title}</h4>
                        <span className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full border ${diffColors[asgn.difficulty]}`}>
                          {asgn.difficulty}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {isSubmitted ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800">
                            <Check size={14} /> Submitted
                          </span>
                        ) : (
                          <Button
                            size="sm"
                            disabled={readOnly}
                            onClick={() => handleOpenSubmit(asgn)}
                            className="text-xs h-8 inline-flex items-center gap-1.5"
                          >
                            <Upload size={13} /> Submit Assignment
                          </Button>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed bg-gray-50/60 dark:bg-gray-800/40 p-2.5 rounded-lg border border-gray-100 dark:border-gray-800">
                      <strong>Scenario:</strong> {asgn.scenario}
                    </p>

                    <div className="space-y-1.5">
                      <p className="text-[11px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                        Required Tasks:
                      </p>
                      <ul className="grid sm:grid-cols-2 gap-1 text-xs text-gray-600 dark:text-gray-400">
                        {asgn.tasks.map((t, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="w-4 h-4 rounded-full bg-primary-100 dark:bg-primary-900/60 text-primary-700 dark:text-primary-300 flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <span>{t}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100 dark:border-gray-800 text-[11px] text-gray-500">
                      <span className="flex items-center gap-1">
                        <FolderGit2 size={13} /> Mandatory: README.md, commands.md, output.txt, screenshots/, troubleshooting.md
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={13} /> Window: {asgn.dueWindow || '7 days'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ─── TAB 2: PRACTICAL WORKBOOK TASKS ──────────────────────────────── */}
      {activeTab === 'tasks' && (
        <div className="space-y-4">
          {moduleTasks.length === 0 ? (
            <p className="text-sm text-gray-400 italic py-4">No practical tasks configured for this module yet.</p>
          ) : (
            <div className="grid gap-4">
              {moduleTasks.map(task => {
                const isChecked = completedTaskIds.has(task.id);
                return (
                  <div
                    key={task.id}
                    className={`p-4 rounded-xl border transition-all ${
                      isChecked
                        ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60'
                        : 'bg-white dark:bg-gray-850/60 border-gray-200 dark:border-gray-800 shadow-xs'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          disabled={readOnly}
                          onClick={() => toggleTask(task.id)}
                          className="mt-0.5 shrink-0 focus:outline-none"
                          aria-label={`Mark task ${task.title} as ${isChecked ? 'incomplete' : 'complete'}`}
                        >
                          <span
                            className={`w-5 h-5 rounded-[5px] border flex items-center justify-center transition-all ${
                              isChecked
                                ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                                : 'border-gray-400 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-primary-500'
                            }`}
                          >
                            {isChecked && <Check size={13} strokeWidth={2.5} />}
                          </span>
                        </button>
                        <div>
                          <h4 className={`text-sm font-bold ${isChecked ? 'line-through text-gray-500' : 'text-gray-900 dark:text-white'}`}>
                            {task.title}
                          </h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                            {task.scenario}
                          </p>
                        </div>
                      </div>

                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        isChecked ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                      }`}>
                        {isChecked ? 'Verified Done' : 'In Progress'}
                      </span>
                    </div>

                    {/* Requirements checklist */}
                    {task.requirements && task.requirements.length > 0 && (
                      <div className="mt-3 pl-8 space-y-1">
                        <p className="text-[11px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                          Requirements:
                        </p>
                        <ul className="list-disc list-inside text-xs text-gray-600 dark:text-gray-400 space-y-0.5">
                          {task.requirements.map((req, rIdx) => (
                            <li key={rIdx}>{req}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Expected Output Snippet */}
                    {task.expectedOutput && (
                      <div className="mt-3 pl-8">
                        <div className="flex items-center justify-between text-[11px] font-mono text-gray-500 dark:text-gray-400 mb-1">
                          <span className="flex items-center gap-1 font-sans font-semibold">
                            <Terminal size={12} /> Expected Verification Output:
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(task.expectedOutput)}
                            className="text-xs text-primary-600 hover:underline flex items-center gap-1"
                          >
                            {copiedCode === task.expectedOutput ? <Check size={12} /> : <Copy size={12} />}
                            {copiedCode === task.expectedOutput ? 'Copied' : 'Copy'}
                          </button>
                        </div>
                        <div className="rounded-lg bg-gray-950 text-gray-200 p-3 font-mono text-xs overflow-x-auto">
                          <pre>{task.expectedOutput}</pre>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ─── SUBMISSION MODAL ──────────────────────────────────────────────── */}
      {submittingAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
              <div>
                <span className="text-xs font-mono font-bold text-primary-600">{submittingAssignment.code}</span>
                <h3 className="text-base font-bold text-gray-900 dark:text-white">{submittingAssignment.title}</h3>
              </div>
              <button
                onClick={() => setSubmittingAssignment(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1"
              >
                <X size={20} />
              </button>
            </div>

            {submitSuccess ? (
              <div className="text-center py-8 space-y-2">
                <CheckCircle2 size={40} className="text-emerald-500 mx-auto" />
                <h4 className="text-lg font-bold text-gray-900 dark:text-white">Assignment Submitted!</h4>
                <p className="text-xs text-gray-500">Your evidence and repository link have been recorded.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                    GitHub Repository Link *
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://github.com/your-username/linux-module-labs"
                    value={githubUrl}
                    onChange={e => setGithubUrl(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                    Terminal Verification Output (output.txt summary) *
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Paste your verified terminal output or command logs..."
                    value={terminalOutput}
                    onChange={e => setTerminalOutput(e.target.value)}
                    className="w-full text-xs font-mono p-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300">
                    Deliverables Checklist:
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {Object.keys(deliverablesChecked).map(key => (
                      <label key={key} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={deliverablesChecked[key]}
                          onChange={e => setDeliverablesChecked({ ...deliverablesChecked, [key]: e.target.checked })}
                          className="rounded text-primary-600 focus:ring-primary-500"
                        />
                        <span className="font-mono text-gray-700 dark:text-gray-300">{key}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                  <Button type="button" variant="secondary" onClick={() => setSubmittingAssignment(null)}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    Submit to Trainer <Send size={14} className="ml-1" />
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
