import React from 'react';
import { 
  Terminal, 
  Clock, 
  Sparkles, 
  Check, 
  Layers, 
  AlertTriangle 
} from 'lucide-react';
import { AnimationStep } from '../../../data/linuxBasics/types';

interface SceneProps {
  currentStep: AnimationStep;
  currentStepIndex: number;
  onSelectComponent: (componentId: string) => void;
}

export function BootInspectionScene({
  currentStep,
  currentStepIndex,
  onSelectComponent
}: SceneProps) {
  const tools = [
    { name: 'systemd-analyze', desc: 'Overall boot time broken down by firmware, kernel, initrd, and userspace', stepIdx: 0 },
    { name: 'systemd-analyze blame', desc: 'Sorts every service by initialization time to identify slow startup culprits', stepIdx: 1 },
    { name: 'systemd-analyze critical-chain', desc: 'Visualizes the longest sequential dependency chain dictating boot duration', stepIdx: 2 },
    { name: 'journalctl -b', desc: 'Inspects all systemd and application logs recorded since the most recent boot', stepIdx: 3 },
    { name: 'dmesg', desc: 'Dumps the Kernel Ring Buffer to review raw hardware probing and driver setup', stepIdx: 4 }
  ];

  const currentTool = tools[currentStepIndex] || tools[0];

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between p-4 sm:p-6 select-none overflow-y-auto lb-panel-scroll">
      {/* Top Banner */}
      <div className="w-full flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Terminal size={16} className="text-cyan-400" />
          <span className="text-xs font-mono uppercase tracking-wider text-gray-400">
            Boot Inspection & Telemetry Toolchain
          </span>
        </div>
        <span className="text-xs text-cyan-400 font-bold">
          Tool {currentStepIndex + 1} of 5
        </span>
      </div>

      {/* Tool Navigation Cards */}
      <div className="w-full max-w-3xl grid grid-cols-2 sm:grid-cols-5 gap-2 my-2">
        {tools.map((t) => {
          const isActive = t.stepIdx === currentStepIndex;

          return (
            <div
              key={t.name}
              className={`
                p-2.5 rounded-xl border text-left transition-all
                ${isActive
                  ? 'bg-cyan-950/80 border-cyan-400 text-white shadow-md'
                  : 'bg-gray-900/60 border-gray-800 text-gray-400'
                }
              `}
            >
              <h5 className="font-mono text-xs font-bold truncate">{t.name}</h5>
              <span className="text-[10px] text-gray-400 truncate block mt-0.5">
                {isActive ? 'Active Diagnostic' : 'Diagnostic Tool'}
              </span>
            </div>
          );
        })}
      </div>

      {/* Simulated Live Diagnostic Terminal Box */}
      <div className="w-full max-w-3xl my-auto rounded-3xl bg-[#090d16] border border-cyan-500/30 shadow-2xl overflow-hidden font-mono text-xs text-left">
        <div className="px-4 py-2.5 bg-gray-950 border-b border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-rose-500/80" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
            <span className="text-xs font-semibold text-cyan-300 ml-2">$ {currentStep.commands?.[0]?.cmd}</span>
          </div>
          <span className="text-[10px] text-gray-500">Telemetry Stream</span>
        </div>

        <div className="p-5 space-y-3">
          <p className="text-gray-400 text-xs font-sans">
            {currentStep.explanation}
          </p>

          <div className="p-4 bg-black/70 rounded-2xl border border-gray-800 text-gray-300 whitespace-pre-wrap leading-relaxed text-[11px]">
            {currentStep.commands?.[0]?.output}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 bg-gray-950/70 px-4 py-2 rounded-full border border-gray-800">
        <Sparkles size={14} className="text-cyan-400" />
        <span>Use `systemd-analyze critical-chain` to isolate sequential dependencies delaying boot.</span>
      </div>
    </div>
  );
}
