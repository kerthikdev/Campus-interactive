import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, ClipboardList, Clock, CheckCircle2, AlertCircle,
  FileText, Terminal, FolderGit2, Check, ExternalLink,
  ChevronDown, ChevronRight, Sparkles, Filter, Award,
  Send, Upload, X, Shield, BookOpen, Layers
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import {
  linuxAssignmentPack, linuxMiniProjects, linuxSubmissionRequirements,
  type LinuxAssignment, type MiniProject
} from '../data/linuxAssignmentsData';
import {
  getUserSubmittedAssignments,
  saveUserSubmittedAssignments,
  fetchUserProgressFromBackend
} from '../lib/userProgress';

export function AssignmentsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const currentUserId = user?.id || user?.email || 'guest';

  const [activeTab, setActiveTab] = useState<'pack' | 'projects' | 'guide'>('pack');
  const [selectedModule, setSelectedModule] = useState<number | 'all'>('all');
  const [search, setSearch] = useState('');
  
  // Submission modal state
  const [submittingAssignment, setSubmittingAssignment] = useState<LinuxAssignment | null>(null);
  const [terminalOutput, setTerminalOutput] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  
  // User-scoped submitted assignment IDs
  const [submittedIds, setSubmittedIds] = useState<Set<string>>(() => {
    return getUserSubmittedAssignments(currentUserId);
  });

  useEffect(() => {
    const local = getUserSubmittedAssignments(currentUserId);
    setSubmittedIds(local);

    if (currentUserId !== 'guest') {
      fetchUserProgressFromBackend(currentUserId).then(backendProgress => {
        const backendAssignments = backendProgress?.submittedAssignments || backendProgress?.completedAssignments;
        if (backendAssignments) {
          const merged = new Set([...Array.from(local), ...backendAssignments]);
          setSubmittedIds(merged);
          saveUserSubmittedAssignments(currentUserId, merged);
        }
      }).catch(() => {});
    }
  }, [currentUserId]);

  const [deliverablesChecked, setDeliverablesChecked] = useState<{ [key: string]: boolean }>({
    'README.md': false,
    'commands.md': false,
    'output.txt': false,
    'screenshots/': false,
    'troubleshooting.md': false,
  });

  const handleOpenSubmit = (asgn: LinuxAssignment) => {
    setSubmittingAssignment(asgn);
    setTerminalOutput('');
    setGithubUrl('');
    setDeliverablesChecked({
      'README.md': false,
      'commands.md': false,
      'output.txt': false,
      'screenshots/': false,
      'troubleshooting.md': false,
    });
  };

  const handleConfirmSubmit = () => {
    if (!submittingAssignment) return;
    const next = new Set(submittedIds);
    next.add(submittingAssignment.id);
    setSubmittedIds(next);
    saveUserSubmittedAssignments(currentUserId, next);
    setSubmittingAssignment(null);
  };

  // Filter modules
  const filteredPack = linuxAssignmentPack
    .filter(mod => selectedModule === 'all' || mod.moduleNum === selectedModule)
    .map(mod => {
      const filteredAssignments = mod.assignments.filter(a => {
        const query = search.toLowerCase();
        return (
          a.title.toLowerCase().includes(query) ||
          a.scenario.toLowerCase().includes(query) ||
          a.tasks.some(t => t.toLowerCase().includes(query))
        );
      });
      return { ...mod, assignments: filteredAssignments };
    })
    .filter(mod => mod.assignments.length > 0);

  const totalAssignments = 48;
  const submittedCount = submittedIds.size;
  const progressPct = Math.round((submittedCount / totalAssignments) * 100);

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl mx-auto">
      {/* ─── INTEGRATION NOTICE: ASSIGNMENTS MOVED INTO RESPECTIVE MODULES ─── */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/30 border border-blue-200 dark:border-blue-800/60 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 mt-0.5">
              <Layers size={20} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                  Assignments are now integrated inside each curriculum module
                </h2>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                  Integrated
                </span>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 max-w-2xl leading-relaxed">
                For a direct learning-by-doing experience, each module (e.g. <em>Module 1: User & Group Management</em>) now contains its 3 assignments directly in its curriculum view. You can practice inside the course or manage your submissions here.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/courses/c1')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-primary-600 text-white hover:bg-primary-700 shadow-sm transition-all"
            >
              <span>Open Course Curriculum</span>
              <ExternalLink size={13} />
            </button>
          </div>
        </div>

        {/* Reserved Content Placeholder for user's upcoming content */}
        <div className="mt-4 pt-4 border-t border-blue-200/60 dark:border-blue-800/40 flex items-center justify-between gap-3 text-xs text-gray-500 dark:text-gray-400">
          <span className="flex items-center gap-1.5">
            <Sparkles size={13} className="text-amber-500" />
            <span>Reserved for custom content — this page is prepared and ready for your new content.</span>
          </span>
          <span className="text-[11px] font-mono text-gray-400">c1 · 16 modules</span>
        </div>
      </div>

      {/* ─── 1. HERO HEADER ─── */}
      <div className="bg-gradient-to-r from-gray-900 via-primary-950 to-indigo-950 rounded-2xl p-6 sm:p-8 text-white shadow-sm relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="text-xs bg-orange-500/20 text-orange-300 font-bold px-3 py-1 rounded-full border border-orange-400/30 flex items-center gap-1.5">
                <span>🐧</span> Complete Assignment Pack
              </span>
              <span className="text-xs bg-indigo-500/30 text-indigo-200 font-bold px-3 py-1 rounded-full border border-indigo-400/30">
                16 Modules · 48 Assignments · 4 Mini Projects
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold mb-2 leading-tight">
              Linux System Administration Assignment Pack
            </h1>
            <p className="text-gray-300 text-sm max-w-3xl leading-relaxed">
              Complete every practical requirement using an Ubuntu Linux terminal. Submit execution outputs, commands, and verified explanations. Do not simply copy commands without understanding them.
            </p>
          </div>

          <div className="flex flex-col gap-3 flex-shrink-0 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 w-full lg:w-auto lg:min-w-[240px]">
            <div>
              <div className="flex items-center justify-between text-xs text-gray-300 mb-1">
                <span>Total Completion</span>
                <span className="font-bold text-white">{submittedCount} / {totalAssignments} ({progressPct}%)</span>
              </div>
              <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-orange-400 to-green-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
            <p className="text-[11px] text-gray-300">
              Role: <strong className="text-white capitalize">{user?.role}</strong> · All tasks ready
            </p>
          </div>
        </div>
      </div>

      {/* ─── 2. MAIN TABS ─── */}
      <div className="flex border-b border-gray-200 dark:border-gray-800 gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('pack')}
          className={`pb-3 px-4 text-sm font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'pack'
              ? 'border-primary-600 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>All 48 Assignments (Module by Module)</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-primary-100 dark:bg-primary-950/60 text-primary-700 font-bold">
            48
          </span>
        </button>

        <button
          onClick={() => setActiveTab('projects')}
          className={`pb-3 px-4 text-sm font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'projects'
              ? 'border-primary-600 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>4 Mini Projects</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 font-bold">
            4
          </span>
        </button>

        <button
          onClick={() => setActiveTab('guide')}
          className={`pb-3 px-4 text-sm font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'guide'
              ? 'border-primary-600 text-primary-600 dark:text-primary-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Submission Requirements & Rules</span>
        </button>
      </div>

      {/* ─── TAB 1: ALL 48 ASSIGNMENTS ─── */}
      {activeTab === 'pack' && (
        <div className="space-y-6">
          {/* Search & Module Filter Strip */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <Input
                  placeholder="Search assignments by task, keyword (e.g. 'fdisk', 'systemctl', 'chattr', 'cron', 'iptables')..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  leftIcon={<Search className="w-4 h-4 text-gray-400" />}
                />
              </div>
            </div>

            {/* Module Filter Pills */}
            <div className="flex gap-1.5 overflow-x-auto pb-2 scrollbar-none text-xs">
              <button
                onClick={() => setSelectedModule('all')}
                className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                  selectedModule === 'all'
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50'
                }`}
              >
                All Modules (48)
              </button>
              {linuxAssignmentPack.map(m => (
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

          {/* Module-by-Module Accordion / Listing */}
          <div className="space-y-8">
            {filteredPack.map(mod => (
              <div key={mod.moduleNum} className="space-y-4">
                {/* Module Section Header */}
                <div className="flex items-center justify-between pb-2 border-b border-gray-200 dark:border-gray-800">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-primary-100 dark:bg-primary-950/60 text-primary-600 flex items-center justify-center font-bold text-sm">
                      {mod.moduleNum}
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {mod.moduleTitle}
                      </h2>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        3 practical assignments included
                      </p>
                    </div>
                  </div>
                </div>

                {/* 3 Assignments Grid */}
                <div className="grid md:grid-cols-3 gap-4">
                  {mod.assignments.map(asgn => {
                    const isSubmitted = submittedIds.has(asgn.id);
                    return (
                      <Card
                        key={asgn.id}
                        className={`border transition-all flex flex-col justify-between hover:shadow-md ${
                          isSubmitted
                            ? 'border-green-300 dark:border-green-900/60 bg-green-50/20 dark:bg-green-950/10'
                            : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800'
                        }`}
                      >
                        <CardBody className="p-5 flex-1 flex flex-col justify-between">
                          <div>
                            {/* Card Top Badges */}
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span className="text-xs font-mono font-semibold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/50 px-2 py-0.5 rounded-md">
                                #{asgn.code}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                  asgn.difficulty === 'easy'
                                    ? 'bg-green-100 text-green-700'
                                    : asgn.difficulty === 'medium'
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'bg-red-100 text-red-700'
                                }`}>
                                  {asgn.difficulty}
                                </span>
                                {isSubmitted && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-800 flex items-center gap-1">
                                    <Check className="w-3 h-3" /> Submitted
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Title */}
                            <h3 className="font-semibold text-sm sm:text-base text-gray-900 dark:text-white leading-snug mb-2">
                              {asgn.title}
                            </h3>

                            {/* Scenario */}
                            {asgn.scenario && (
                              <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-100 dark:border-gray-800 text-xs text-gray-600 dark:text-gray-300 mb-3 italic">
                                <strong>Scenario:</strong> {asgn.scenario}
                              </div>
                            )}

                            {/* Tasks List */}
                            <div className="space-y-1.5 mb-4">
                              <p className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                                Required Tasks ({asgn.tasks.length}):
                              </p>
                              <ol className="space-y-1 text-xs text-gray-600 dark:text-gray-300 pl-4 list-decimal">
                                {asgn.tasks.map((task, tidx) => (
                                  <li key={tidx} className="leading-tight">
                                    {task}
                                  </li>
                                ))}
                              </ol>
                            </div>
                          </div>

                          {/* Footer Action */}
                          <div className="pt-3 border-t border-gray-100 dark:border-gray-700/60 flex items-center justify-between">
                            <span className="text-[11px] text-gray-400 font-medium">
                              100 Points · Ubuntu
                            </span>
                            <button
                              onClick={() => handleOpenSubmit(asgn)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                                isSubmitted
                                  ? 'bg-primary-600 hover:bg-primary-700 text-white'
                                  : 'bg-primary-600 hover:bg-primary-700 text-white shadow-sm'
                              }`}
                            >
                              <Terminal className="w-3.5 h-3.5" />
                              <span>{isSubmitted ? 'View Submission' : 'Submit Lab'}</span>
                            </button>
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

      {/* ─── TAB 2: 4 MINI PROJECTS ─── */}
      {activeTab === 'projects' && (
        <div className="space-y-6">
          <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 text-xs text-indigo-900 dark:text-indigo-200">
            <strong>Capstone Notice:</strong> After completing all 16 modules, students must complete these four integrated end-to-end practical mini projects.
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {linuxMiniProjects.map(proj => (
              <Card key={proj.id} className="border border-gray-200 dark:border-gray-800 shadow-sm">
                <CardHeader className="bg-gray-50/50 dark:bg-gray-800/40 border-b border-gray-100 dark:border-gray-800">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Award className="w-5 h-5 text-indigo-600" />
                      <h3 className="font-semibold text-base text-gray-900 dark:text-white">
                        {proj.title}
                      </h3>
                    </div>
                    <Badge variant="purple">Capstone Project</Badge>
                  </div>
                </CardHeader>
                <CardBody className="p-5 space-y-4">
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                      Objective
                    </p>
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                      {proj.objective}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                      Technical Scope
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-300">
                      {proj.scope}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                      Deliverables Required
                    </p>
                    <ul className="space-y-1 text-xs text-gray-600 dark:text-gray-300">
                      {proj.deliverables.map((d, didx) => (
                        <li key={didx} className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-2">
                    <Button
                      onClick={() => navigate('/projects')}
                      className="w-full justify-center"
                    >
                      <FolderGit2 className="w-4 h-4" /> Go to Projects to Submit Deliverables
                    </Button>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* ─── TAB 3: SUBMISSION DELIVERABLES GUIDE ─── */}
      {activeTab === 'guide' && (
        <Card className="border border-gray-200 dark:border-gray-800">
          <CardHeader>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary-600" />
              Student Submission Requirements & Evaluation Standards
            </h2>
          </CardHeader>
          <CardBody className="p-6 space-y-6 text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 font-medium text-xs sm:text-sm">
              <strong>Mandatory Rule:</strong> Students must demonstrate the working result in terminal, not just provide written answers. Every assignment must contain the following 5 deliverables in their GitHub repository submission.
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {linuxSubmissionRequirements.map((req, ridx) => (
                <div key={ridx} className="p-4 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/40">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="font-mono font-bold text-sm text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/60 px-2.5 py-0.5 rounded-lg border border-primary-200/50">
                      {req.file}
                    </span>
                    <span className="text-xs text-green-600 font-semibold">✓ Mandatory</span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-300">
                    {req.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-3 pt-4 border-t border-gray-100 dark:border-gray-800">
              <h3 className="font-bold text-gray-900 dark:text-white">Recommended Submission Folder Structure:</h3>
              <pre className="p-4 rounded-2xl bg-gray-900 text-gray-100 font-mono text-xs overflow-x-auto leading-relaxed">
{`assignment-1.1-company-user-management/
├── README.md             # High-level architecture and task breakdown
├── commands.md           # Step-by-step commands executed
├── output.txt            # Raw stdout / stderr from terminal
├── screenshots/          # Terminal verification screenshots
│   ├── 01-user-created.png
│   └── 02-id-tester1.png
└── troubleshooting.md    # Issues faced (e.g. UID collision, sudoers syntax)`}
              </pre>
            </div>
          </CardBody>
        </Card>
      )}

      {/* ─── 4. INTERACTIVE SUBMISSION MODAL ─── */}
      {submittingAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSubmittingAssignment(null)}
          />
          <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-lg w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-fade-in border border-gray-200 dark:border-gray-800">
            {/* Header */}
            <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50 dark:bg-gray-800/80">
              <div>
                <span className="text-xs font-mono font-bold text-primary-600 dark:text-primary-400">
                  Submit #{submittingAssignment.code}
                </span>
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                  {submittingAssignment.title}
                </h3>
              </div>
              <button
                onClick={() => setSubmittingAssignment(null)}
                className="p-1.5 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs sm:text-sm">
              {/* Tasks to verify */}
              <div>
                <p className="font-bold text-gray-900 dark:text-white mb-2">
                  Verify Completed Tasks ({submittingAssignment.tasks.length}):
                </p>
                <div className="space-y-1.5 bg-gray-50 dark:bg-gray-800/40 p-3 rounded-2xl border border-gray-100 dark:border-gray-800 text-xs">
                  {submittingAssignment.tasks.map((task, idx) => (
                    <label key={idx} className="flex items-start gap-2 cursor-pointer">
                      <input type="checkbox" defaultChecked className="mt-0.5 rounded text-primary-600" />
                      <span className="text-gray-700 dark:text-gray-300">{task}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* GitHub Repo */}
              <div>
                <label className="block font-bold text-gray-900 dark:text-white mb-1.5">
                  GitHub Repository URL
                </label>
                <Input
                  value={githubUrl}
                  onChange={e => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/username/linux-assignments"
                  leftIcon={<FolderGit2 className="w-4 h-4 text-gray-400" />}
                />
              </div>

              {/* Terminal Output Log */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-bold text-gray-900 dark:text-white flex items-center gap-1.5 text-xs sm:text-sm">
                    <Terminal className="w-4 h-4 text-emerald-500" />
                    Terminal Command Output (Paste <code className="text-xs bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-primary-600">output.txt</code>)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setTerminalOutput(
                        `$ sudo useradd -m -s /bin/bash dev1\n$ id dev1\nuid=1001(dev1) gid=1001(dev1) groups=1001(dev1),1002(developers)\n$ ps aux | grep app.py\nuser  2456  0.0  0.1  15240  4096 pts/0  S+  12:00  0:00 python3 app.py\n$ echo "Test completed successfully with exit code 0"`
                      );
                    }}
                    className="text-[11px] text-primary-600 dark:text-primary-400 hover:underline font-semibold"
                  >
                    Load Sample CLI Log
                  </button>
                </div>
                <div className="rounded-2xl border border-gray-800 overflow-hidden bg-[#0b0f17] shadow-md">
                  <div className="px-3.5 py-2 bg-[#131924] border-b border-gray-800 flex items-center justify-between text-gray-400">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56] inline-block" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e] inline-block" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f] inline-block" />
                      <span className="text-[10px] font-mono text-gray-400 ml-2">bash — output.txt verification stream</span>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400">● LIVE BUFFER</span>
                  </div>
                  <textarea
                    value={terminalOutput}
                    onChange={e => setTerminalOutput(e.target.value)}
                    rows={5}
                    className="w-full px-4 py-3 bg-transparent text-emerald-400 font-mono text-xs focus:outline-none resize-none leading-relaxed placeholder-gray-600"
                    placeholder="$ sudo useradd -m developer1&#10;$ id developer1&#10;uid=1001(developer1) gid=1001(developers) groups=1001(developers)..."
                  />
                </div>
              </div>

              {/* Deliverable Verification Checkboxes */}
              <div>
                <p className="font-bold text-gray-900 dark:text-white mb-1.5">
                  Mandatory Submission Deliverables:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {linuxSubmissionRequirements.map((req, idx) => (
                    <label key={idx} className="flex items-center gap-2 p-2 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={deliverablesChecked[req.file] || false}
                        onChange={e => setDeliverablesChecked({ ...deliverablesChecked, [req.file]: e.target.checked })}
                        className="rounded text-primary-600"
                      />
                      <span className="font-mono font-bold text-gray-800 dark:text-gray-200">{req.file}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50 dark:bg-gray-800/80">
              <Button variant="ghost" onClick={() => setSubmittingAssignment(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleConfirmSubmit}
                className="flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>Submit Assignment for Grading</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
