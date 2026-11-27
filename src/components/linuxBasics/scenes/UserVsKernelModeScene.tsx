import React, { useState } from 'react';
import { 
  Shield, 
  ShieldAlert, 
  ShieldCheck, 
  Cpu, 
  Terminal, 
  AlertTriangle, 
  CheckCircle2, 
  Lock,
  Unlock,
  Sparkles
} from 'lucide-react';
import { AnimationStep } from '../../../data/linuxBasics/types';

interface SceneProps {
  currentStep: AnimationStep;
  currentStepIndex: number;
  onSelectComponent: (componentId: string) => void;
}

export function UserVsKernelModeScene({
  currentStep,
  currentStepIndex,
  onSelectComponent
}: SceneProps) {
  // Steps:
  // 0: The Two Privilege Worlds (Overview)
  // 1: User Mode (Ring 3) deep dive
  // 2: Kernel Mode (Ring 0) deep dive
  // 3: Unauthorized Operation Attempt (General Protection Fault / Segfault)

  const [simulatedAttempt, setSimulatedAttempt] = useState<string | null>(null);

  const isUnauthorizedStep = currentStepIndex === 3 || simulatedAttempt === 'raw_hardware';

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between p-4 sm:p-6 select-none overflow-y-auto lb-panel-scroll">
      {/* Title */}
      <div className="w-full flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Shield size={16} className="text-primary-400" />
          <span className="text-xs font-mono uppercase tracking-wider text-gray-400">
            CPU Privilege Ring Architecture
          </span>
        </div>
        <span className="text-xs text-primary-400 font-bold">
          Hardware Enforced Security Boundary
        </span>
      </div>

      {/* Main Split-Screen Comparison: User Mode (Left) vs Kernel Mode (Right) */}
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-5 my-auto">
        {/* LEFT: USER MODE (RING 3) */}
        <div className={`
          p-6 rounded-3xl border-2 transition-all duration-300 space-y-4 text-left
          ${currentStepIndex === 1
            ? 'bg-emerald-950/40 border-emerald-400 shadow-2xl shadow-emerald-950/40 lb-node-active'
            : 'bg-gray-900/70 border-emerald-500/30'
          }
        `}>
          <div className="flex items-center justify-between border-b border-emerald-500/20 pb-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                Restricted Sandbox
              </span>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                User Mode (Ring 3)
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              CPL = 3
            </span>
          </div>

          <p className="text-xs text-gray-300 leading-relaxed">
            Where user processes, web browsers, background workers, and shells execute. Applications are completely isolated from each other.
          </p>

          <div className="space-y-2">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Rules & Boundaries</h4>
            <ul className="space-y-2 text-xs text-gray-300">
              <li className="flex items-start gap-2 bg-black/40 p-2.5 rounded-xl border border-gray-800">
                <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                <span>Private virtual memory only (0x0 to 0x7fffffffffff).</span>
              </li>
              <li className="flex items-start gap-2 bg-black/40 p-2.5 rounded-xl border border-gray-800">
                <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                <span>Cannot execute privileged CPU opcodes (cli, hlt, in, out).</span>
              </li>
              <li className="flex items-start gap-2 bg-black/40 p-2.5 rounded-xl border border-gray-800">
                <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                <span>Must request hardware operations via System Calls.</span>
              </li>
              <li className="flex items-start gap-2 bg-black/40 p-2.5 rounded-xl border border-gray-800">
                <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                <span>A crash here (segfault) kills only the offending program!</span>
              </li>
            </ul>
          </div>
        </div>

        {/* RIGHT: KERNEL MODE (RING 0) */}
        <div className={`
          p-6 rounded-3xl border-2 transition-all duration-300 space-y-4 text-left
          ${currentStepIndex === 2
            ? 'bg-rose-950/40 border-rose-400 shadow-2xl shadow-rose-950/40 lb-node-active'
            : 'bg-gray-900/70 border-rose-500/30'
          }
        `}>
          <div className="flex items-center justify-between border-b border-rose-500/20 pb-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">
                Supreme Privilege
              </span>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                Kernel Mode (Ring 0)
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
              CPL = 0
            </span>
          </div>

          <p className="text-xs text-gray-300 leading-relaxed">
            Where the core Linux kernel, memory manager, interrupt handlers, and hardware device drivers execute with zero barriers.
          </p>

          <div className="space-y-2">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-rose-400">Full Hardware Authority</h4>
            <ul className="space-y-2 text-xs text-gray-300">
              <li className="flex items-start gap-2 bg-black/40 p-2.5 rounded-xl border border-gray-800">
                <CheckCircle2 size={14} className="text-rose-400 shrink-0 mt-0.5" />
                <span>Can read and write any physical memory address in RAM.</span>
              </li>
              <li className="flex items-start gap-2 bg-black/40 p-2.5 rounded-xl border border-gray-800">
                <CheckCircle2 size={14} className="text-rose-400 shrink-0 mt-0.5" />
                <span>Directly services hardware interrupts from NICs and disks.</span>
              </li>
              <li className="flex items-start gap-2 bg-black/40 p-2.5 rounded-xl border border-gray-800">
                <CheckCircle2 size={14} className="text-rose-400 shrink-0 mt-0.5" />
                <span>Reprograms Page Tables and Memory Management Unit (MMU).</span>
              </li>
              <li className="flex items-start gap-2 bg-black/40 p-2.5 rounded-xl border border-gray-800">
                <AlertTriangle size={14} className="text-amber-400 shrink-0 mt-0.5" />
                <span>A crash here is a Kernel Panic: the entire server freezes!</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Interactive Simulation: Attempt Privileged Operation */}
      <div className="w-full max-w-4xl p-4 rounded-2xl bg-gray-900/90 border border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div>
          <strong className="text-gray-100 block">Interactive Hardware Protection Test</strong>
          <span className="text-gray-400">See what happens when a User Mode app tries to bypass the system call gate.</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setSimulatedAttempt('raw_hardware')}
            className="px-3.5 py-1.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/40 font-mono transition-colors"
          >
            Execute `cli` (Clear Interrupts) in Ring 3
          </button>
          <button
            onClick={() => setSimulatedAttempt('syscall')}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 font-mono transition-colors"
          >
            Execute Syscall `getpid()`
          </button>
        </div>
      </div>

      {/* Simulation Result Output */}
      {simulatedAttempt === 'raw_hardware' && (
        <div className="w-full max-w-4xl p-3.5 bg-rose-950/80 border border-rose-500/60 rounded-xl text-xs text-rose-200 flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-2">
            <ShieldAlert size={18} className="text-rose-400 shrink-0" />
            <span><strong>HARDWARE FAULT:</strong> CPU detected Ring 3 attempting privileged opcode `cli`. CPU Vector 13 (#GP General Protection Fault). Process killed with SIGSEGV. Operating system intact!</span>
          </div>
          <button onClick={() => setSimulatedAttempt(null)} className="text-[10px] underline text-rose-300">Reset</button>
        </div>
      )}

      {simulatedAttempt === 'syscall' && (
        <div className="w-full max-w-4xl p-3.5 bg-emerald-950/80 border border-emerald-500/60 rounded-xl text-xs text-emerald-200 flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-emerald-400 shrink-0" />
            <span><strong>VALID TRANSITION:</strong> Executed `syscall`. CPU atomically elevated to Ring 0, kernel read PID 4892 from `current-&gt;pid`, executed `sysret`, returned safely to Ring 3.</span>
          </div>
          <button onClick={() => setSimulatedAttempt(null)} className="text-[10px] underline text-emerald-300">Reset</button>
        </div>
      )}
    </div>
  );
}
