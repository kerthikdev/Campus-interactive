import React, { useState } from 'react';
import { 
  AppWindow, 
  Terminal, 
  CheckCircle2, 
  XCircle, 
  Zap, 
  Sparkles, 
  Play,
  RotateCcw
} from 'lucide-react';
import { AnimationStep } from '../../../data/linuxBasics/types';

interface SceneProps {
  currentStep: AnimationStep;
  currentStepIndex: number;
  onSelectComponent: (componentId: string) => void;
}

export function CliVsGuiCompareScene({
  currentStep,
  currentStepIndex,
  onSelectComponent
}: SceneProps) {
  const [scriptRunning, setScriptRunning] = useState(false);
  const [scriptLogs, setScriptLogs] = useState<string[]>([]);

  const runDemoScript = () => {
    setScriptRunning(true);
    setScriptLogs(['$ ./archive_logs.sh', 'Starting batch rotation across 500 files...']);
    setTimeout(() => {
      setScriptLogs(prev => [...prev, '✓ Scanning /var/log/*.log (found 500 files)', '✓ Compressing with gzip -9...']);
    }, 600);
    setTimeout(() => {
      setScriptLogs(prev => [...prev, '✓ Created backup_2026-11-22.tar.gz (saved 1.2 GB)', '✓ Operation completed in 0.84 seconds!']);
      setScriptRunning(false);
    }, 1400);
  };

  const dimensions = [
    { title: '1. Ease of Initial Use', gui: 'High: Visual discoverability, menus & buttons', cli: 'Moderate: Requires memorizing commands & flags', winner: 'gui' },
    { title: '2. Programmability & Automation', gui: 'Poor: Cannot easily pipe or script mouse clicks', cli: 'Supreme: Native pipes, redirects, loops, and scripts', winner: 'cli' },
    { title: '3. Remote Server Access', gui: 'Slow: High bandwidth video streaming (VNC/RDP)', cli: 'Instant: Lightweight encrypted text over SSH (~50Kbps)', winner: 'cli' },
    { title: '4. Memory & Resource Footprint', gui: 'Heavy: Consumes 1GB – 2GB RAM just idling', cli: 'Minimal: Runs on ~5MB – 15MB RAM', winner: 'cli' },
    { title: '5. Repetitive Tasks', gui: 'Tedious: Requires thousands of manual mouse clicks', cli: 'Trivial: Batch process 10,000 files in one command', winner: 'cli' },
    { title: '6. Administration at Scale', gui: 'Impossible: Cannot manage 500 servers with a mouse', cli: 'Standard: Infrastructure as Code, Ansible, Kubernetes', winner: 'cli' }
  ];

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between p-4 sm:p-6 select-none overflow-y-auto lb-panel-scroll">
      {/* Top Banner */}
      <div className="w-full flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Zap size={16} className="text-amber-400" />
          <span className="text-xs font-mono uppercase tracking-wider text-gray-400">
            Split-Screen Architecture Comparison
          </span>
        </div>
        <span className="text-xs text-amber-400 font-bold">
          GUI vs CLI across 6 Engineering Dimensions
        </span>
      </div>

      {/* Split Comparison Cards Grid */}
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-4 my-auto">
        {/* LEFT COLUMN: GUI */}
        <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-700/80 space-y-3 text-left">
          <div className="flex items-center gap-2.5 border-b border-slate-800 pb-2.5">
            <span className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <AppWindow size={20} />
            </span>
            <div>
              <h3 className="text-sm font-bold text-white">Graphical User Interface (GUI)</h3>
              <span className="text-[10px] text-gray-400">Desktop Workstations · Visual Discovery</span>
            </div>
          </div>

          <div className="space-y-2">
            {dimensions.map((d, i) => (
              <div key={i} className="p-2.5 rounded-xl bg-black/40 border border-gray-800 text-xs">
                <span className="text-[10px] font-bold text-gray-400 block">{d.title}</span>
                <span className="text-gray-200 mt-0.5 block">{d.gui}</span>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN: CLI */}
        <div className="p-5 rounded-3xl bg-gray-900/90 border-2 border-emerald-500/40 shadow-xl shadow-emerald-950/20 space-y-3 text-left">
          <div className="flex items-center gap-2.5 border-b border-gray-800 pb-2.5">
            <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Terminal size={20} />
            </span>
            <div>
              <h3 className="text-sm font-bold text-white">Command Line Interface (CLI)</h3>
              <span className="text-[10px] text-emerald-400">Production Cloud Servers · DevOps Automation</span>
            </div>
          </div>

          <div className="space-y-2">
            {dimensions.map((d, i) => (
              <div key={i} className="p-2.5 rounded-xl bg-black/50 border border-emerald-500/20 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-emerald-400">{d.title}</span>
                  <span className="text-[9px] uppercase px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                    DevOps Choice
                  </span>
                </div>
                <span className="text-white mt-0.5 block">{d.cli}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Script Automation Demo */}
      <div className="w-full max-w-4xl p-4 rounded-2xl bg-black/80 border border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs mt-3">
        <div>
          <strong className="text-gray-100 block">Interactive Shell Script Automation Demo</strong>
          <span className="text-gray-400 font-mono">./archive_logs.sh — Automating 500 file operations</span>
        </div>

        <button
          onClick={runDemoScript}
          disabled={scriptRunning}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center gap-2 shrink-0 transition-colors disabled:opacity-50"
        >
          <Play size={13} className="fill-white" />
          <span>{scriptRunning ? 'Running Script...' : 'Run Automation Script'}</span>
        </button>
      </div>

      {/* Script Execution Output */}
      {scriptLogs.length > 0 && (
        <div className="w-full max-w-4xl p-3.5 bg-black rounded-xl border border-emerald-500/30 text-xs font-mono text-emerald-300 space-y-1 text-left mt-2 animate-fade-in">
          {scriptLogs.map((log, i) => (
            <div key={i}>{log}</div>
          ))}
        </div>
      )}
    </div>
  );
}
