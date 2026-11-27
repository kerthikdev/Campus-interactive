import React, { useState, useMemo } from 'react';
import { WorkspaceLink as Link } from '../components/learning/WorkspaceLink';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Copy,
  Check,
  ExternalLink,
  Layers,
  Terminal,
  Search,
  Filter,
  ShieldCheck,
  Server,
  Network,
  Cpu,
  Lock,
  Cloud,
  Box,
  GitBranch,
  FileCode2,
  Activity,
  Workflow,
  Sparkles,
  Zap,
  HelpCircle,
  ChevronRight,
  ChevronDown
} from 'lucide-react';
import {
  whyLinuxSections,
  masterIndexLevels,
  sampleProgressionSteps,
  type MappingSection,
  type TechnologyMappingPair,
  type DevOpsTool
} from '../data/whyLinuxData';
import { whyLinuxMarkdown } from '../data/whyLinuxMarkdown';
import { MarkdownViewer } from '../components/ui/MarkdownViewer';
import { useAuth } from '../context/AuthContext';

type ActiveViewTab = 'map' | 'mastery' | 'deepdive' | 'reader';

export function WhyLinuxPage() {
  const { user } = useAuth();
  const uid = user?.id || 'guest';
  const [activeTab, setActiveTab] = useState<ActiveViewTab>('map');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeProgressionStep, setActiveProgressionStep] = useState<number>(1);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Master level checkboxes saved in localStorage
  const [checkedLevels, setCheckedLevels] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem(`orivian_whylinux_mastery_${uid}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const toggleLevelCheck = (level: number) => {
    const updated = checkedLevels.includes(level)
      ? checkedLevels.filter(l => l !== level)
      : [...checkedLevels, level];
    setCheckedLevels(updated);
    try {
      localStorage.setItem(`orivian_whylinux_mastery_${uid}`, JSON.stringify(updated));
    } catch {
      // safe fallback
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(text);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Filter sections by category and search
  const filteredSections = useMemo(() => {
    return whyLinuxSections.filter(section => {
      const matchesCategory = selectedCategory === 'all' || section.category === selectedCategory;
      if (!matchesCategory) return false;

      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase();
      const inTitle = section.title.toLowerCase().includes(q);
      const inFoundation = section.foundationSummary.toLowerCase().includes(q);
      const inMappings = section.mappings.some(
        m =>
          m.leftFoundation.toLowerCase().includes(q) ||
          m.rightTechnology.toLowerCase().includes(q) ||
          m.connection.toLowerCase().includes(q) ||
          m.practicalOutcome.toLowerCase().includes(q)
      );
      const inTools = section.tools.some(
        t =>
          t.name.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
      );

      return inTitle || inFoundation || inMappings || inTools;
    });
  }, [selectedCategory, searchQuery]);

  const categoryIcons: Record<string, React.ReactNode> = {
    all: <Layers size={15} />,
    containers: <Box size={15} />,
    networking: <Network size={15} />,
    observability: <Activity size={15} />,
    kernel: <Cpu size={15} />,
    security: <Lock size={15} />,
    cloud: <Cloud size={15} />,
    kubernetes: <Server size={15} />,
    cicd: <GitBranch size={15} />,
    iac: <FileCode2 size={15} />,
    mesh: <Workflow size={15} />,
    sre: <ShieldCheck size={15} />
  };

  const categoryLabels: Record<string, string> = {
    all: 'All Foundations (11 Modules)',
    containers: '1. Containers & OS',
    networking: '2. Linux Networking',
    observability: '3. Observability & Logs',
    kernel: '4. Kernel & eBPF',
    security: '5. Cloud Security',
    cloud: '6. AWS Infrastructure',
    kubernetes: '7. Kubernetes Core',
    cicd: '8. CI/CD & Automation',
    iac: '9. Infrastructure as Code',
    mesh: '10. Service Mesh & APIs',
    sre: '11. SRE & Performance'
  };

  return (
    <div className="why-linux-page max-w-7xl mx-auto pb-16">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="main-course-breadcrumb">
        <Link to="/courses">All courses</Link>
        <span aria-hidden="true">/</span>
        <Link to="/courses/devops">DevOps</Link>
        <span aria-hidden="true">/</span>
        <Link to="/courses/c1">Linux</Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-gray-900 dark:text-gray-100">Why Linux & DevOps Mapping</span>
      </nav>

      {/* Hero Header */}
      <header className="why-linux-hero workspace-panel">
        <div className="why-linux-hero-copy">
          <p className="workspace-eyebrow"><Sparkles size={14} /> Foundation map · DevOps</p>
          <h1>Why Linux is the base layer of DevOps</h1>
          <p>
              Every advanced DevOps tool—from Docker and Kubernetes to Cilium, Terraform, and Prometheus—is built on
              operating system, networking, and distributed systems fundamentals. Learn the underlying concept once, and
              instantly understand how each tool implements or builds upon it.
          </p>
          <div className="why-linux-proof"><span><Box size={16} />11 technology maps</span><span><Server size={16} />45+ production tools</span><span><CheckCircle2 size={16} />20 learning levels</span></div>
        </div>
        <div className="why-linux-hero-actions">
            <Link
              to="/courses/c1"
              className="why-linux-primary-action"
            >
              <Terminal size={16} /> Open Linux learning
            </Link>
            <Link
              to="/certifications?track=c1"
              className="why-linux-secondary-action"
            >
              Certification paths <ArrowRight size={15} />
            </Link>
        </div>
      </header>

      <section className="why-linux-path" aria-label="How to use this map">
        <div><span>01</span><strong>Choose a foundation</strong><p>Start with the Linux concept you are studying.</p></div>
        <div><span>02</span><strong>Follow the connection</strong><p>See the tool or platform that relies on it.</p></div>
        <div><span>03</span><strong>Practise with purpose</strong><p>Use the operational outcome to guide your lab work.</p></div>
      </section>

      {/* Main Mode Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-2">
        <div className="flex gap-2 p-1 bg-gray-100 dark:bg-gray-800/80 rounded-xl" role="tablist">
          <button
            role="tab"
            aria-selected={activeTab === 'map'}
            onClick={() => setActiveTab('map')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'map'
                ? 'bg-white dark:bg-gray-900 text-primary-700 dark:text-primary-300 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            <Layers size={16} /> Interactive Dependency Map
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'mastery'}
            onClick={() => setActiveTab('mastery')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'mastery'
                ? 'bg-white dark:bg-gray-900 text-primary-700 dark:text-primary-300 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            <CheckCircle2 size={16} /> 20-Level Master Progression
            <span className="text-xs px-1.5 py-0.5 rounded-full bg-primary-100 dark:bg-primary-900/60 text-primary-700 dark:text-primary-300">
              {checkedLevels.length}/20
            </span>
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'deepdive'}
            onClick={() => setActiveTab('deepdive')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'deepdive'
                ? 'bg-white dark:bg-gray-900 text-primary-700 dark:text-primary-300 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            <Zap size={16} /> Sample Unit: cgroups → K8s
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'reader'}
            onClick={() => setActiveTab('reader')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'reader'
                ? 'bg-white dark:bg-gray-900 text-primary-700 dark:text-primary-300 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            <BookOpen size={16} /> Complete Guide Reader
          </button>
        </div>

        {activeTab === 'map' && (
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="search"
              placeholder="Search concepts, tools, outcomes..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        )}
      </div>

      {/* VIEW 1: INTERACTIVE DEPENDENCY MAP */}
      {activeTab === 'map' && (
        <div className="space-y-8">
          {/* Category Filter Pills */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none" role="group" aria-label="Filter modules">
            {Object.entries(categoryLabels).map(([catKey, label]) => {
              const active = selectedCategory === catKey;
              return (
                <button
                  key={catKey}
                  onClick={() => setSelectedCategory(catKey)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all border ${
                    active
                      ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                      : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-primary-300'
                  }`}
                >
                  {categoryIcons[catKey]}
                  {label}
                </button>
              );
            })}
          </div>

          {/* Core Philosophy Banner */}
          <div className="p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-xl flex items-start gap-3 text-sm text-amber-900 dark:text-amber-200">
            <HelpCircle size={18} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <p>
              <strong>Core Engineering Mindset:</strong> Not every DevOps tool is built strictly on Linux or Networking.
              For example, Terraform depends heavily on cloud API state and declarative graphs, while GitHub Actions
              depends on Git trees, YAML runners, and shell scripts. We map all foundational layers without forcing a
              Linux-only relationship.
            </p>
          </div>

          {/* Sections List */}
          {filteredSections.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
              <Search size={32} className="mx-auto text-gray-400 mb-3" />
              <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">No matching mappings found</h3>
              <p className="text-sm text-gray-500 mt-1 mb-4">Try clearing your search query or selecting a different foundation filter.</p>
              <button
                onClick={() => { setSelectedCategory('all'); setSearchQuery(''); }}
                className="px-4 py-2 text-xs font-semibold bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded-lg"
              >
                Reset filters
              </button>
            </div>
          ) : (
            filteredSections.map((section,index) => (
              <SectionMappingCard key={section.id} section={section} initiallyExpanded={index===0} />
            ))
          )}
        </div>
      )}

      {/* VIEW 2: 20-LEVEL MASTER PROGRESSION */}
      {activeTab === 'mastery' && (
        <div className="space-y-6">
          <div className="workspace-panel p-6 border border-gray-200 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-900">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Master Progression: Beginner to Advanced</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  The recommended step-by-step engineering sequence from foundational Linux to advanced SRE and Chaos Engineering.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-primary-700 dark:text-primary-300">
                  {Math.round((checkedLevels.length / masterIndexLevels.length) * 100)}% Mastered
                </span>
                <div className="w-32 bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-primary-600 h-2.5 rounded-full transition-all duration-300"
                    style={{ width: `${(checkedLevels.length / masterIndexLevels.length) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-3">
              {masterIndexLevels.map(item => {
                const isChecked = checkedLevels.includes(item.level);
                return (
                  <div
                    key={item.level}
                    onClick={() => toggleLevelCheck(item.level)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                      isChecked
                        ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/60'
                        : 'bg-gray-50/50 dark:bg-gray-800/40 border-gray-200 dark:border-gray-700 hover:border-primary-300'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        aria-label={`Toggle level ${item.level}`}
                        className="text-gray-400 hover:text-emerald-600 focus:outline-none"
                      >
                        {isChecked ? (
                          <CheckCircle2 size={22} className="text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Circle size={22} className="text-gray-400 dark:text-gray-500" />
                        )}
                      </button>
                      <span className="w-8 h-8 rounded-lg bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 flex items-center justify-center font-bold text-xs text-gray-700 dark:text-gray-200 shrink-0">
                        {String(item.level).padStart(2, '0')}
                      </span>
                      <div>
                        <h4 className={`text-sm font-semibold ${isChecked ? 'line-through text-gray-500' : 'text-gray-900 dark:text-white'}`}>
                          {item.foundation}
                        </h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                          {item.technologies}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded-md bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 shrink-0 capitalize">
                      {item.phase}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: SAMPLE PROGRESSION UNIT (CGROUPS -> K8S) */}
      {activeTab === 'deepdive' && (
        <div className="space-y-6">
          <div className="workspace-panel p-6 sm:p-8 border border-gray-200 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-900">
            <div className="max-w-3xl space-y-2 mb-8">
              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-sky-100 dark:bg-sky-900/60 text-sky-800 dark:text-sky-200">
                Multi-Layer Hands-On Blueprint
              </span>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Sample Learning Unit: Linux cgroups → Docker → Kubernetes
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                Rather than treating tools as isolated products, learn the underlying Linux cgroup memory controller once,
                and trace the exact same mechanism through Docker container limits and Kubernetes Pod resource enforcement.
              </p>
            </div>

            {/* Stepper Tabs */}
            <div className="grid sm:grid-cols-7 gap-2 mb-6">
              {sampleProgressionSteps.map(step => (
                <button
                  key={step.step}
                  onClick={() => setActiveProgressionStep(step.step)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    activeProgressionStep === step.step
                      ? 'bg-primary-50 dark:bg-primary-950/60 border-primary-500 text-primary-900 dark:text-primary-100 ring-2 ring-primary-500/20'
                      : 'bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold mb-1">
                    <span>Step {step.step}</span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600">
                      {step.level}
                    </span>
                  </div>
                  <p className="text-xs font-medium line-clamp-1">{step.action}</p>
                </button>
              ))}
            </div>

            {/* Active Step Showcase */}
            {(() => {
              const currentStep = sampleProgressionSteps.find(s => s.step === activeProgressionStep)!;
              return (
                <div className="p-6 rounded-xl border border-primary-200 dark:border-primary-800/70 bg-gray-50/70 dark:bg-gray-800/40 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-primary-600 text-white font-bold flex items-center justify-center text-sm">
                        {currentStep.step}
                      </span>
                      <div>
                        <h3 className="text-base font-bold text-gray-900 dark:text-white">{currentStep.action}</h3>
                        <span className="text-xs text-primary-700 dark:text-primary-300 font-medium">Layer: {currentStep.level}</span>
                      </div>
                    </div>
                    {currentStep.command && (
                      <button
                        onClick={() => handleCopy(currentStep.command!)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg hover:border-primary-400 transition-colors"
                      >
                        {copiedCode === currentStep.command ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                        {copiedCode === currentStep.command ? 'Copied' : 'Copy command'}
                      </button>
                    )}
                  </div>

                  <p className="text-sm text-gray-700 dark:text-gray-200">{currentStep.explanation}</p>

                  {currentStep.command && (
                    <div className="rounded-lg bg-gray-900 text-gray-100 p-4 font-mono text-xs overflow-x-auto">
                      <pre>{currentStep.command}</pre>
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-gray-700 text-xs">
                    <button
                      disabled={activeProgressionStep <= 1}
                      onClick={() => setActiveProgressionStep(v => v - 1)}
                      className="px-3 py-1.5 rounded border border-gray-200 dark:border-gray-600 disabled:opacity-40"
                    >
                      ← Previous step
                    </button>
                    <span className="text-gray-500">Step {activeProgressionStep} of 7</span>
                    <button
                      disabled={activeProgressionStep >= 7}
                      onClick={() => setActiveProgressionStep(v => v + 1)}
                      className="px-3 py-1.5 rounded bg-primary-600 text-white disabled:opacity-40"
                    >
                      Next step →
                    </button>
                  </div>
                </div>
              );
            })()}

            <div className="mt-8 p-4 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 rounded-xl">
              <h4 className="text-sm font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                <CheckCircle2 size={16} /> Expected Synthesis Outcome
              </h4>
              <p className="text-xs text-emerald-800 dark:text-emerald-300 mt-1 leading-relaxed">
                You now understand that when Kubernetes reports <code className="bg-emerald-100 dark:bg-emerald-900/60 px-1 py-0.5 rounded">OOMKilled (Exit Code 137)</code>,
                it is not a mystery of the container runtime—it is the Linux kernel’s Out-Of-Memory killer executing <code className="bg-emerald-100 dark:bg-emerald-900/60 px-1 py-0.5 rounded">SIGKILL (signal 9)</code>
                against a process group that exceeded its configured cgroup memory limit (<code className="bg-emerald-100 dark:bg-emerald-900/60 px-1 py-0.5 rounded">128 + 9 = 137</code>).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 4: COMPLETE GUIDE READER */}
      {activeTab === 'reader' && (
        <div className="workspace-panel p-6 sm:p-10 border border-gray-200 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-900">
          <div className="max-w-4xl mx-auto">
            <MarkdownViewer content={whyLinuxMarkdown} />
          </div>
        </div>
      )}
    </div>
  );
}

function SectionMappingCard({ section, initiallyExpanded }: { section: MappingSection; initiallyExpanded: boolean }) {
  const [expanded, setExpanded] = useState(initiallyExpanded);
  const [filterQuery, setFilterQuery] = useState<string>('');

  const displayMappings = useMemo(() => {
    if (!filterQuery.trim()) return section.mappings;
    const q = filterQuery.toLowerCase();
    return section.mappings.filter(
      m =>
        m.leftFoundation.toLowerCase().includes(q) ||
        m.rightTechnology.toLowerCase().includes(q) ||
        m.connection.toLowerCase().includes(q) ||
        m.practicalOutcome.toLowerCase().includes(q)
    );
  }, [section.mappings, filterQuery]);

  return (
    <article className="why-linux-section workspace-panel overflow-hidden">
      {/* Section Header */}
      <header>
        <button
        type="button"
        className="why-linux-section-toggle"
        aria-expanded={expanded}
        aria-controls={`why-linux-section-${section.id}`}
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3.5">
          <span className="w-9 h-9 rounded-xl bg-primary-100 dark:bg-primary-950/80 text-primary-700 dark:text-primary-300 font-bold flex items-center justify-center text-sm border border-primary-200 dark:border-primary-800 shrink-0">
            {section.sectionNumber}
          </span>
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              {section.title}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              <strong>Foundation:</strong> {section.foundationSummary}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700">
            {section.mappings.length} mappings
          </span>
          <ChevronDown size={20} className={`transform transition-transform ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
        </div>
        </button>
      </header>

      {expanded && (
        <div id={`why-linux-section-${section.id}`} className="p-5 sm:p-6 space-y-6">
          {/* Section Tools Showcase */}
          {section.tools.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold tracking-wider uppercase text-gray-400 dark:text-gray-500">
                Advanced Tools Built on This Foundation
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {section.tools.map(tool => (
                  <div
                    key={tool.name}
                    className="p-3.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/40 dark:bg-gray-850/30 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <h4 className="font-bold text-sm text-gray-900 dark:text-white">{tool.name}</h4>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-primary-50 dark:bg-primary-950 text-primary-700 dark:text-primary-300 border border-primary-200/60 dark:border-primary-800/60">
                          {tool.category}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-3 leading-relaxed">
                        {tool.description}
                      </p>
                    </div>
                    {tool.keyConcepts && tool.keyConcepts.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-3 pt-2 border-t border-gray-200/60 dark:border-gray-800">
                        {tool.keyConcepts.slice(0, 3).map(k => (
                          <span key={k} className="text-[10px] text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 px-1.5 py-0.5 rounded border border-gray-200 dark:border-gray-700">
                            {k}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Two-Column Mapping Table */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-xs font-bold tracking-wider uppercase text-gray-400 dark:text-gray-500">
                Foundation → Advanced Technology Pairings ({displayMappings.length})
              </h3>
              {section.mappings.length > 5 && (
                <div className="relative w-48">
                  <input
                    type="text"
                    placeholder="Filter pairings..."
                    value={filterQuery}
                    onChange={e => setFilterQuery(e.target.value)}
                    className="w-full text-xs px-2.5 py-1 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div className="overflow-x-auto border border-gray-200 dark:border-gray-800 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 dark:bg-gray-800/80 border-b border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="py-3 px-4 w-1/4">Underlying Foundation</th>
                    <th className="py-3 px-4 w-1/4">Advanced Technology</th>
                    <th className="py-3 px-4 w-1/4">Why It Needs This Foundation</th>
                    <th className="py-3 px-4 w-1/4">Practical Outcome & Debugging</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 bg-white dark:bg-gray-900">
                  {displayMappings.map((pair, idx) => (
                    <tr key={idx} className="hover:bg-primary-50/30 dark:hover:bg-primary-950/20 transition-colors">
                      <td className="py-3 px-4 font-semibold text-gray-900 dark:text-gray-100">
                        {pair.leftFoundation}
                      </td>
                      <td className="py-3 px-4 font-semibold text-primary-700 dark:text-primary-300">
                        {pair.rightTechnology}
                      </td>
                      <td className="py-3 px-4 text-gray-600 dark:text-gray-300 leading-relaxed">
                        {pair.connection}
                      </td>
                      <td className="py-3 px-4 text-emerald-800 dark:text-emerald-300 font-medium leading-relaxed bg-emerald-50/20 dark:bg-emerald-950/10">
                        {pair.practicalOutcome}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section Practical Outcome Box */}
          <div className="p-4 bg-sky-50/60 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/60 rounded-xl flex items-start gap-3 text-xs">
            <CheckCircle2 size={16} className="text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-sky-900 dark:text-sky-200">Practical Outcome: </strong>
              <span className="text-sky-800 dark:text-sky-300">{section.practicalOutcome}</span>
              {section.importantDistinction && (
                <p className="mt-1.5 font-bold text-sky-950 dark:text-sky-100">
                  ⚡ {section.importantDistinction}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
