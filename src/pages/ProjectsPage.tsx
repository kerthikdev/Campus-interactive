import React, { useState, useEffect } from 'react';
import {
  FolderKanban,
  Terminal,
  CheckCircle2,
  AlertTriangle,
  Award,
  FileCode,
  FolderGit2,
  Github,
  ExternalLink,
  ShieldAlert,
  Layers,
  Activity,
  Check,
  Copy,
  Plus,
  Server,
  Zap,
  HardDrive,
  Users,
  Clock,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Progress } from '../components/ui/Progress';
import {
  linuxEightMiniProjects,
  practicalEvaluationRubric,
  finalSubmissionTree,
  MiniProjectTask
} from '../data/linuxPracticalTasksData';
import {
  getUserSubmittedProjects,
  saveUserSubmittedProjects,
  fetchUserProgressFromBackend
} from '../lib/userProgress';
import { cn } from '../lib/utils';

export function ProjectsPage() {
  const { user } = useAuth();
  const currentUserId = user?.id || user?.email || 'guest';

  const [activeTab, setActiveTab] = useState<'mini-projects' | 'rubric' | 'repo-structure'>('mini-projects');
  const [levelFilter, setLevelFilter] = useState<'all' | 'Beginner' | 'Intermediate' | 'Advanced'>('all');
  const [copiedTree, setCopiedTree] = useState(false);
  const [copiedCli, setCopiedCli] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [targetProject, setTargetProject] = useState<MiniProjectTask | null>(null);
  const [submissionRepo, setSubmissionRepo] = useState('');
  
  // User-scoped submitted projects
  const [submittedProjects, setSubmittedProjects] = useState<Record<string, { repo: string; date: string }>>(() => {
    return getUserSubmittedProjects(currentUserId);
  });

  useEffect(() => {
    const local = getUserSubmittedProjects(currentUserId);
    setSubmittedProjects(local);

    if (currentUserId !== 'guest') {
      fetchUserProgressFromBackend(currentUserId).then(backendProgress => {
        if (backendProgress?.submittedProjects) {
          const merged = { ...local, ...backendProgress.submittedProjects };
          setSubmittedProjects(merged);
          saveUserSubmittedProjects(currentUserId, merged);
        }
      }).catch(() => {});
    }
  }, [currentUserId]);

  const handleCopyTree = () => {
    navigator.clipboard.writeText(finalSubmissionTree);
    setCopiedTree(true);
    setTimeout(() => setCopiedTree(false), 2000);
  };

  const handleOpenSubmit = (proj: MiniProjectTask) => {
    setTargetProject(proj);
    setSubmissionRepo(submittedProjects[proj.id]?.repo || '');
    setShowSubmitModal(true);
  };

  const handleSubmitProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetProject) return;
    const updated = {
      ...submittedProjects,
      [targetProject.id]: {
        repo: submissionRepo,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      }
    };
    setSubmittedProjects(updated);
    saveUserSubmittedProjects(currentUserId, updated);
    setShowSubmitModal(false);
  };

  const filteredProjects = linuxEightMiniProjects.filter(p => {
    if (levelFilter === 'all') return true;
    if (levelFilter === 'Intermediate') return p.level.includes('Intermediate');
    return p.level.includes(levelFilter);
  });

  const completedCount = Object.keys(submittedProjects).length;

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-gradient-to-r from-gray-900 via-indigo-950 to-slate-900 p-6 rounded-2xl text-white shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              DevOps Production Labs
            </span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white/10 text-gray-300">
              100 Marks Practical Evaluation
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white flex items-center gap-2.5">
            <Server className="w-7 h-7 text-emerald-400" />
            8 Real-World Linux Mini Projects
          </h1>
          <p className="text-sm text-gray-300 max-w-2xl leading-relaxed">
            Production-oriented implementations covering system deployment, user provisioning automation, server monitoring, incident resolution, security hardening, and modular administration toolkits.
          </p>
        </div>

        <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-2 bg-white/5 border border-white/10 p-3.5 rounded-xl">
          <div className="text-left md:text-right">
            <span className="text-xs uppercase tracking-wider text-gray-400 font-semibold">Deliverables Status</span>
            <div className="text-xl font-semibold text-emerald-400">{completedCount} of 8 Completed</div>
          </div>
          <div className="w-28 bg-gray-700/60 h-2 rounded-full overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${(completedCount / 8) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-800 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('mini-projects')}
          className={cn(
            'flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-t-lg border-b-2 transition-all whitespace-nowrap',
            activeTab === 'mini-projects'
              ? 'border-primary-600 text-primary-600 dark:border-primary-400 dark:text-primary-400 bg-primary-50/50 dark:bg-primary-950/20'
              : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          )}
        >
          <FolderKanban className="w-4 h-4" />
          8 Real-World Mini Projects
          <span className="text-xs bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300 px-1.5 py-0.2 rounded-full">
            8
          </span>
        </button>

        <button
          onClick={() => setActiveTab('rubric')}
          className={cn(
            'flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-t-lg border-b-2 transition-all whitespace-nowrap',
            activeTab === 'rubric'
              ? 'border-primary-600 text-primary-600 dark:border-primary-400 dark:text-primary-400 bg-primary-50/50 dark:bg-primary-950/20'
              : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          )}
        >
          <Award className="w-4 h-4" />
          Practical Evaluation Rubric
          <span className="text-xs bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-300 px-1.5 py-0.2 rounded-full">
            100 Marks
          </span>
        </button>

        <button
          onClick={() => setActiveTab('repo-structure')}
          className={cn(
            'flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-t-lg border-b-2 transition-all whitespace-nowrap',
            activeTab === 'repo-structure'
              ? 'border-primary-600 text-primary-600 dark:border-primary-400 dark:text-primary-400 bg-primary-50/50 dark:bg-primary-950/20'
              : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
          )}
        >
          <FolderGit2 className="w-4 h-4" />
          Git Submission Repository Structure
        </button>
      </div>

      {/* Tab 1: 8 Real-World Mini Projects */}
      {activeTab === 'mini-projects' && (
        <div className="space-y-6">
          {/* Level Filter */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-gray-800 p-3 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mr-2">Filter Level:</span>
              {(['all', 'Beginner', 'Intermediate', 'Advanced'] as const).map(lvl => (
                <button
                  key={lvl}
                  onClick={() => setLevelFilter(lvl)}
                  className={cn(
                    'px-3 py-1 text-xs font-medium rounded-lg transition-colors capitalize',
                    levelFilter === lvl
                      ? 'bg-primary-600 text-white shadow-sm'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  )}
                >
                  {lvl === 'all' ? 'All (8 Projects)' : lvl}
                </button>
              ))}
            </div>

            <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              Showing {filteredProjects.length} of 8 Production Projects
            </div>
          </div>

          {/* Grid of Mini Projects */}
          <div className="grid grid-cols-1 gap-6">
            {filteredProjects.map((proj) => {
              const isSubmitted = !!submittedProjects[proj.id];
              return (
                <Card
                  key={proj.id}
                  className={cn(
                    'border transition-all shadow-sm hover:shadow-md',
                    isSubmitted
                      ? 'border-emerald-400/60 dark:border-emerald-500/50 bg-emerald-50/20 dark:bg-emerald-950/10'
                      : 'border-gray-200 dark:border-gray-700'
                  )}
                >
                  <CardBody className="p-6">
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-4">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={cn(
                            'text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full',
                            proj.level.includes('Beginner')
                              ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                              : proj.level.includes('Intermediate')
                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                              : 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
                          )}>
                            {proj.level}
                          </span>
                          <span className="text-xs font-mono font-medium text-gray-500 dark:text-gray-400">
                            ID: {proj.id}
                          </span>
                          {isSubmitted ? (
                            <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Submitted on {submittedProjects[proj.id]?.date}
                            </span>
                          ) : (
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                              Pending Submission
                            </span>
                          )}
                        </div>

                        <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                          <Server className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                          {proj.title}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-300 italic">
                          "{proj.scenario}"
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          variant={isSubmitted ? 'secondary' : 'primary'}
                          onClick={() => handleOpenSubmit(proj)}
                          className="flex items-center gap-2 text-sm"
                        >
                          <Github className="w-4 h-4" />
                          {isSubmitted ? 'Update GitHub Link' : 'Submit Project Work'}
                        </Button>
                      </div>
                    </div>

                    {/* Requirements Checklist */}
                    <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                      <div className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2.5 flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-emerald-500" />
                        Implementation Requirements Checklist:
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {proj.requirements.map((req, i) => (
                          <div
                            key={i}
                            className="flex items-start gap-2 text-xs text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/60 p-2.5 rounded-lg border border-gray-100 dark:border-gray-700/60"
                          >
                            <span className="w-4 h-4 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center flex-shrink-0 text-[10px]">
                              {i + 1}
                            </span>
                            <span>{req}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Special section for Mini Project 7: 10 Failure Incidents */}
                    {proj.incidents && proj.incidents.length > 0 && (
                      <div className="mt-5 p-4 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                            <h4 className="font-bold text-gray-900 dark:text-white text-sm">
                              The 10 Production Failure Incident Scenarios:
                            </h4>
                          </div>
                          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-300">
                            10 Live Break/Fix Cases
                          </span>
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-rose-100/60 dark:bg-rose-900/40 text-gray-800 dark:text-gray-200 font-bold uppercase tracking-wider">
                              <tr>
                                <th className="p-2.5 rounded-l-lg">#</th>
                                <th className="p-2.5">Simulated Failure Condition</th>
                                <th className="p-2.5">Observed Production Symptom</th>
                                <th className="p-2.5 rounded-r-lg text-right">Required Resolution</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-rose-100 dark:divide-rose-900/30">
                              {proj.incidents.map((inc) => (
                                <tr key={inc.id} className="hover:bg-rose-100/40 dark:hover:bg-rose-900/20 transition-colors">
                                  <td className="p-2.5 font-bold text-rose-700 dark:text-rose-400">Incident {inc.id}</td>
                                  <td className="p-2.5 font-semibold text-gray-900 dark:text-white">{inc.problem}</td>
                                  <td className="p-2.5 text-gray-600 dark:text-gray-300 italic">{inc.symptom}</td>
                                  <td className="p-2.5 text-right font-medium text-emerald-600 dark:text-emerald-400">
                                    Root Cause + Fix Runbook
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Special section for Mini Project 8: ASCII CLI Terminal Interface */}
                    {proj.cliInterface && (
                      <div className="mt-5 rounded-2xl overflow-hidden border border-gray-800 bg-[#0b0f17] shadow-sm">
                        <div className="flex items-center justify-between px-4 py-2.5 bg-[#131924] border-b border-gray-800">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56] inline-block" />
                            <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e] inline-block" />
                            <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f] inline-block" />
                            <span className="ml-2 font-mono text-[11px] text-gray-300 font-semibold flex items-center gap-1.5">
                              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                              linux-admin-tool/main.sh (Bash CLI Architecture)
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(proj.cliInterface || '');
                              setCopiedCli(true);
                              setTimeout(() => setCopiedCli(false), 2000);
                            }}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-[11px] font-sans font-medium transition-colors border border-gray-700/60"
                          >
                            {copiedCli ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span className="text-emerald-400 font-semibold">Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy CLI Menu</span>
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="text-xs font-mono text-emerald-300 bg-transparent p-4 sm:p-5 overflow-x-auto leading-relaxed">
                          {proj.cliInterface}
                        </pre>
                      </div>
                    )}

                    {/* Final Deliverable banner */}
                    <div className="mt-4 flex items-center justify-between flex-wrap gap-2 pt-3 border-t border-gray-100 dark:border-gray-700/60">
                      <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                        <span className="font-bold text-gray-900 dark:text-gray-200 uppercase tracking-wider">Final Deliverable:</span>
                        <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 font-semibold text-gray-800 dark:text-gray-200">
                          {proj.finalDeliverable}
                        </span>
                      </div>

                      {isSubmitted && (
                        <a
                          href={submittedProjects[proj.id].repo}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
                        >
                          <ExternalLink className="w-3.5 h-3.5" /> View Submitted Repository
                        </a>
                      )}
                    </div>
                  </CardBody>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: Practical Evaluation Rubric */}
      {activeTab === 'rubric' && (
        <div className="space-y-6">
          <Card className="border border-indigo-200 dark:border-indigo-900 shadow-sm bg-gradient-to-br from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-gray-900">
            <CardBody className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 rounded-xl bg-indigo-600 text-white">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    Practical Evaluation System (100 Marks Total)
                  </h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Grading rubric utilized by technical trainers and hiring leads to evaluate Linux &amp; DevOps competence.
                  </p>
                </div>
              </div>

              {/* Rubric Breakdown Table */}
              <div className="overflow-x-auto mt-4">
                <table className="w-full text-left text-sm">
                  <thead className="bg-indigo-100/70 dark:bg-indigo-900/50 text-gray-900 dark:text-gray-100 font-bold uppercase tracking-wider text-xs">
                    <tr>
                      <th className="p-3 rounded-l-lg">Criteria</th>
                      <th className="p-3">Weight</th>
                      <th className="p-3">Expectation &amp; Verification Focus</th>
                      <th className="p-3 rounded-r-lg text-right">Maximum Marks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-indigo-100 dark:divide-indigo-900/30 text-xs">
                    {practicalEvaluationRubric.map((item, idx) => {
                      const details: Record<string, string> = {
                        'Understanding the requirement': 'Accurately grasping the scenario, edge cases, scope, and user expectations before writing commands.',
                        'Implementation': 'Clean execution of requested architecture, services, users, storage, or automation without omissions.',
                        'Correct command usage': 'Adherence to modern Linux system administration tools, flags, POSIX compliance, and standard conventions.',
                        'Troubleshooting': 'Methodical root-cause investigation (logs, systemd journal, networking tools) during simulated failures.',
                        'Automation': 'Writing robust, defensive Bash scripts with input validation, modular functions, and error handling (set -euo pipefail).',
                        'Documentation': 'Comprehensive README.md, command explanations, execution screenshots/terminal output logs, and architecture diagrams.',
                        'Verification': 'Proving configuration resilience post-reboot and service state validation via automated test commands.'
                      };

                      return (
                        <tr key={idx} className="hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20 transition-colors">
                          <td className="p-3 font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 text-xs font-bold flex items-center justify-center">
                              {idx + 1}
                            </span>
                            {item.criteria}
                          </td>
                          <td className="p-3 font-semibold text-indigo-700 dark:text-indigo-300">
                            {item.marks}%
                          </td>
                          <td className="p-3 text-gray-600 dark:text-gray-300">
                            {details[item.criteria] || 'Thorough technical compliance.'}
                          </td>
                          <td className="p-3 text-right font-semibold text-emerald-600 dark:text-emerald-400 text-sm">
                            {item.marks} Marks
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="bg-emerald-50 dark:bg-emerald-950/40 font-bold text-sm">
                      <td colSpan={3} className="p-3 text-gray-900 dark:text-white rounded-l-lg uppercase tracking-wider">
                        Total Practical Assessment Score
                      </td>
                      <td className="p-3 text-right text-emerald-600 dark:text-emerald-400 rounded-r-lg font-semibold text-base">
                        100 Marks
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Engineering Sequence */}
              <div className="mt-6 p-4 rounded-xl bg-white dark:bg-gray-800 border border-indigo-100 dark:border-indigo-900">
                <h4 className="font-bold text-sm text-gray-900 dark:text-white mb-2">
                  The Mandatory 5-Step Engineering Sequence for All Labs:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900">
                    <span className="font-semibold text-blue-700 dark:text-blue-300 block mb-1">1. Build</span>
                    Implement the requested configuration or server component.
                  </div>
                  <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-300 block mb-1">2. Verify</span>
                    Prove that the system works with live diagnostic commands.
                  </div>
                  <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900">
                    <span className="font-semibold text-amber-700 dark:text-amber-300 block mb-1">3. Break</span>
                    Introduce the intentional failure condition or corruption.
                  </div>
                  <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900">
                    <span className="font-semibold text-rose-700 dark:text-rose-300 block mb-1">4. Debug</span>
                    Inspect logs, isolate root cause, and recover normal operation.
                  </div>
                  <div className="p-3 rounded-lg bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900">
                    <span className="font-semibold text-purple-700 dark:text-purple-300 block mb-1">5. Document</span>
                    Record commands, outputs, and post-mortem findings into git.
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      )}

      {/* Tab 3: Git Submission Repository Structure */}
      {activeTab === 'repo-structure' && (
        <div className="space-y-6">
          <Card className="border border-gray-200 dark:border-gray-700 shadow-sm">
            <CardBody className="p-6">
              <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <FolderGit2 className="w-5 h-5 text-emerald-600" />
                    Final Student Submission Structure
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    Students must organize their public or private GitHub repository according to this standard tree.
                  </p>
                </div>

                <Button
                  variant="secondary"
                  onClick={handleCopyTree}
                  className="flex items-center gap-2 text-xs"
                >
                  {copiedTree ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  {copiedTree ? 'Copied Structure!' : 'Copy Directory Tree'}
                </Button>
              </div>

              <div className="bg-gray-950 text-emerald-400 p-5 rounded-xl font-mono text-xs overflow-x-auto shadow-inner border border-gray-800 leading-relaxed">
                <pre>{finalSubmissionTree}</pre>
              </div>

              <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
                  <span className="font-bold text-gray-900 dark:text-white block mb-1">16 Module Folders</span>
                  Each module folder contains 4 practical task scripts, terminal outputs, and `README.md` documentation.
                </div>
                <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
                  <span className="font-bold text-gray-900 dark:text-white block mb-1">8 Mini Project Folders</span>
                  Each mini project folder contains the full codebase, configuration files, systemd services, and test evidence.
                </div>
                <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
                  <span className="font-bold text-gray-900 dark:text-white block mb-1">Root README.md</span>
                  A comprehensive overview linking all deliverables, test verification results, and environment setup notes.
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      )}

      {/* Project Submission Modal */}
      {showSubmitModal && targetProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowSubmitModal(false)} />
          <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg w-full max-w-lg p-6 animate-fade-in border border-gray-200 dark:border-gray-700">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
              Submit Practical Deliverable
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
              {targetProject.title} ({targetProject.level})
            </p>

            <form onSubmit={handleSubmitProject} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1.5">
                  GitHub Repository or Subfolder URL *
                </label>
                <input
                  type="url"
                  required
                  value={submissionRepo}
                  onChange={e => setSubmissionRepo(e.target.value)}
                  placeholder="https://github.com/username/linux-system-administration/tree/main/mini-project-..."
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg border border-emerald-200 dark:border-emerald-800/40 text-xs text-emerald-800 dark:text-emerald-300">
                <span className="font-bold">Required deliverable:</span> {targetProject.finalDeliverable}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={() => setShowSubmitModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white">
                  Confirm Submission
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
