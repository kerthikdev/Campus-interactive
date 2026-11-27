import React from 'react';
import { 
  AppWindow, 
  Layers, 
  ShieldAlert, 
  ShieldCheck, 
  HardDrive, 
  CheckCircle2, 
  ArrowDown, 
  ArrowUp,
  Sparkles,
  Terminal
} from 'lucide-react';
import { AnimationStep } from '../../../data/linuxBasics/types';

interface SceneProps {
  currentStep: AnimationStep;
  currentStepIndex: number;
  onSelectComponent: (componentId: string) => void;
}

export function SyscallLifecycleScene({
  currentStep,
  currentStepIndex,
  onSelectComponent
}: SceneProps) {
  // 8 steps:
  // 0: App calls read() (Ring 3)
  // 1: glibc wrapper sets registers (Ring 3)
  // 2: CPU syscall instruction
  // 3: Kernel Mode Activated (Ring 0)
  // 4: Permission & Security checks
  // 5: VFS queries Page cache & NVMe driver
  // 6: Data copied to user buffer & sysret (Ring 0 -> Ring 3)
  // 7: App receives 1024 bytes and resumes

  const isRing0 = currentStepIndex >= 3 && currentStepIndex <= 5;
  const isTransitionDown = currentStepIndex === 2;
  const isTransitionUp = currentStepIndex === 6;

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between p-4 sm:p-6 select-none overflow-y-auto lb-panel-scroll">
      {/* Top Banner: Mode Indicator */}
      <div className="w-full flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Terminal size={16} className="text-primary-400" />
          <span className="text-xs font-mono uppercase tracking-wider text-gray-400">
            System Call Lifecycle: `read(fd, buffer, 1024)`
          </span>
        </div>

        {/* Current Active Mode Badge */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Active CPU Privilege:</span>
          <span className={`px-3 py-1 rounded-full text-xs font-mono font-bold border transition-colors ${
            isRing0 
              ? 'bg-rose-950/80 text-rose-300 border-rose-500/50 animate-pulse' 
              : 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50'
          }`}>
            {isRing0 ? 'Ring 0: Kernel Mode' : 'Ring 3: User Mode'}
          </span>
        </div>
      </div>

      {/* Two Privilege Zones Split View */}
      <div className="w-full max-w-2xl my-auto space-y-3">
        {/* UPPER ZONE: USER SPACE (RING 3) */}
        <div className={`
          p-5 rounded-3xl border-2 transition-all duration-500 space-y-3
          ${!isRing0 
            ? 'bg-emerald-950/20 border-emerald-500/50 shadow-xl shadow-emerald-950/20' 
            : 'bg-gray-900/40 border-gray-800 opacity-60'
          }
        `}>
          <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              User Space · Ring 3 (Unprivileged Sandbox)
            </span>
            <span className="text-[10px] font-mono text-gray-400">Limited Permissions</span>
          </div>

          {/* User Application Node */}
          <div className={`
            p-3.5 rounded-xl border transition-all flex items-center justify-between
            ${(currentStepIndex === 0 || currentStepIndex === 7)
              ? 'bg-emerald-950/60 border-emerald-400 text-white shadow-md lb-node-active'
              : 'bg-black/40 border-gray-800 text-gray-300'
            }
          `}>
            <div className="flex items-center gap-3">
              <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <AppWindow size={18} />
              </span>
              <div>
                <h4 className="text-xs font-bold text-white">Application Process (Python / C / Nginx)</h4>
                <p className="text-[11px] text-gray-400">Virtual address buffer `char buf[1024]`</p>
              </div>
            </div>
            {currentStepIndex === 0 && (
              <span className="text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-400/30">
                1. Call read()
              </span>
            )}
            {currentStepIndex === 7 && (
              <span className="text-[10px] font-mono font-bold bg-emerald-500 text-black px-2 py-0.5 rounded flex items-center gap-1">
                <CheckCircle2 size={12} />
                8. 1024 Bytes Received
              </span>
            )}
          </div>

          {/* glibc Wrapper Node */}
          <div className={`
            p-3.5 rounded-xl border transition-all flex items-center justify-between
            ${(currentStepIndex === 1 || currentStepIndex === 6)
              ? 'bg-blue-950/60 border-blue-400 text-white shadow-md lb-node-active'
              : 'bg-black/40 border-gray-800 text-gray-300'
            }
          `}>
            <div className="flex items-center gap-3">
              <span className="p-2 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                <Layers size={18} />
              </span>
              <div>
                <h4 className="text-xs font-bold text-white">glibc System Call Wrapper</h4>
                <p className="text-[11px] text-gray-400">Loads `%rax = 0 (sys_read)`, `%rdi = fd`, `%rsi = buf`</p>
              </div>
            </div>
            {currentStepIndex === 1 && (
              <span className="text-[10px] font-mono font-bold bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded border border-blue-400/30">
                2. Setup Registers
              </span>
            )}
          </div>
        </div>

        {/* MIDDLE BARRIER: THE PRIVILEGE TRANSITION */}
        <div className="relative py-1 flex items-center justify-center">
          <div className="w-full border-t-2 border-dashed border-purple-500/40" />
          <div className={`
            absolute px-4 py-1.5 rounded-full text-xs font-mono font-bold border transition-all flex items-center gap-2
            ${isTransitionDown
              ? 'bg-purple-600 text-white border-purple-300 shadow-lg shadow-purple-500/50 scale-110'
              : isTransitionUp
                ? 'bg-cyan-600 text-white border-cyan-300 shadow-lg shadow-cyan-500/50 scale-110'
                : 'bg-gray-900 text-purple-300 border-purple-500/30'
            }
          `}>
            {isTransitionDown ? (
              <>
                <ArrowDown size={14} className="animate-bounce" />
                <span>Step 3: CPU Instruction `syscall` (Ring 3 → Ring 0)</span>
              </>
            ) : isTransitionUp ? (
              <>
                <ArrowUp size={14} className="animate-bounce" />
                <span>Step 7: CPU Instruction `sysret` (Ring 0 → Ring 3)</span>
              </>
            ) : (
              <span>CPU Privilege Boundary (Hardware Enforced)</span>
            )}
          </div>
        </div>

        {/* LOWER ZONE: KERNEL SPACE (RING 0) */}
        <div className={`
          p-5 rounded-3xl border-2 transition-all duration-500 space-y-3
          ${isRing0 
            ? 'bg-rose-950/20 border-rose-500/50 shadow-xl shadow-rose-950/20' 
            : 'bg-gray-900/40 border-gray-800 opacity-60'
          }
        `}>
          <div className="flex items-center justify-between border-b border-rose-500/20 pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              Kernel Space · Ring 0 (Privileged Supervisor)
            </span>
            <span className="text-[10px] font-mono text-gray-400">Full Hardware Control</span>
          </div>

          {/* Kernel Dispatch & Security Check */}
          <div className={`
            p-3.5 rounded-xl border transition-all flex items-center justify-between
            ${(currentStepIndex === 3 || currentStepIndex === 4)
              ? 'bg-rose-950/60 border-rose-400 text-white shadow-md lb-node-active'
              : 'bg-black/40 border-gray-800 text-gray-300'
            }
          `}>
            <div className="flex items-center gap-3">
              <span className="p-2 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
                <ShieldCheck size={18} />
              </span>
              <div>
                <h4 className="text-xs font-bold text-white">sys_call_table & Security Verification</h4>
                <p className="text-[11px] text-gray-400">Dispatches `__x64_sys_read()`, checks file permissions & buffer validity</p>
              </div>
            </div>
            {currentStepIndex === 3 && (
              <span className="text-[10px] font-mono font-bold bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded border border-rose-400/30">
                4. Kernel Mode Active
              </span>
            )}
            {currentStepIndex === 4 && (
              <span className="text-[10px] font-mono font-bold bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded border border-rose-400/30">
                5. Permission OK
              </span>
            )}
          </div>

          {/* VFS & Storage Driver */}
          <div className={`
            p-3.5 rounded-xl border transition-all flex items-center justify-between
            ${currentStepIndex === 5
              ? 'bg-amber-950/60 border-amber-400 text-white shadow-md lb-node-active'
              : 'bg-black/40 border-gray-800 text-gray-300'
            }
          `}>
            <div className="flex items-center gap-3">
              <span className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <HardDrive size={18} />
              </span>
              <div>
                <h4 className="text-xs font-bold text-white">VFS / Page Cache / NVMe Driver</h4>
                <p className="text-[11px] text-gray-400">Fetches 1024 bytes from memory Page Cache or issues DMA to SSD</p>
              </div>
            </div>
            {currentStepIndex === 5 && (
              <span className="text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-400/30">
                6. Read Blocks
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Core Syscalls Pill Row */}
      <div className="w-full max-w-2xl mt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] font-mono">
        <span className="text-gray-500 font-sans">Key POSIX Syscalls:</span>
        <span className="px-2 py-0.5 rounded bg-gray-900 border border-gray-800 text-blue-400">open()</span>
        <span className="px-2 py-0.5 rounded bg-primary-600/30 border border-primary-500/40 text-primary-300 font-bold">read()</span>
        <span className="px-2 py-0.5 rounded bg-gray-900 border border-gray-800 text-amber-400">write()</span>
        <span className="px-2 py-0.5 rounded bg-gray-900 border border-gray-800 text-gray-400">close()</span>
        <span className="px-2 py-0.5 rounded bg-gray-900 border border-gray-800 text-purple-400">fork()</span>
        <span className="px-2 py-0.5 rounded bg-gray-900 border border-gray-800 text-rose-400">execve()</span>
      </div>
    </div>
  );
}
