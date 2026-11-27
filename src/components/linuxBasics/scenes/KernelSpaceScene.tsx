import React from 'react';
import { 
  Cpu, 
  Layers, 
  Terminal, 
  HardDrive, 
  ShieldCheck, 
  Sparkles,
  ArrowDown
} from 'lucide-react';
import { AnimationStep } from '../../../data/linuxBasics/types';

interface SceneProps {
  currentStep: AnimationStep;
  currentStepIndex: number;
  onSelectComponent: (componentId: string) => void;
}

export function KernelSpaceScene({
  currentStep,
  currentStepIndex,
  onSelectComponent
}: SceneProps) {
  // 5 layers:
  // 0: Hardware (Layer 1)
  // 1: Linux Kernel (Layer 2)
  // 2: System Calls Gateway (Layer 3)
  // 3: User Space Libraries & Shell (Layer 4)
  // 4: User Applications (Layer 5)

  const showHardware = currentStepIndex >= 0;
  const showKernel = currentStepIndex >= 1;
  const showSci = currentStepIndex >= 2;
  const showLibs = currentStepIndex >= 3;
  const showApps = currentStepIndex >= 4;

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-4 sm:p-8 select-none">
      <div className="absolute top-4 left-6 z-20 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
        <span className="text-xs font-mono uppercase tracking-wider text-gray-400">
          Privilege Stack Layer {currentStepIndex + 1} of 5
        </span>
      </div>

      <div className="w-full max-w-xl space-y-3 my-auto">
        {/* Layer 5: User Applications */}
        <div className="relative">
          {showApps ? (
            <button
              onClick={() => onSelectComponent('user_apps')}
              className={`
                w-full p-4 rounded-2xl border transition-all duration-500 flex items-center justify-between text-left lb-node-card cursor-pointer
                ${currentStepIndex === 4
                  ? 'bg-emerald-950/70 border-emerald-400 shadow-xl shadow-emerald-500/20 lb-node-active'
                  : 'bg-gray-900/80 border-gray-800'
                }
              `}
            >
              <div className="flex items-center gap-3">
                <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  <Terminal size={18} />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">User Space</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-mono">Ring 3</span>
                  </div>
                  <h4 className="text-sm font-bold text-white">User Applications</h4>
                  <p className="text-[11px] text-gray-400">Nginx, Python, Node.js, Vim, Docker</p>
                </div>
              </div>
              <span className="text-[10px] font-mono text-emerald-400/80 bg-emerald-500/10 px-2 py-1 rounded">
                Restricted Privileges
              </span>
            </button>
          ) : (
            <div className="h-16 w-full border border-dashed border-gray-800 rounded-2xl flex items-center justify-center text-xs text-gray-700">
              User Space Applications (Awaiting...)
            </div>
          )}
        </div>

        {/* Layer 4: System Libraries & Shell */}
        <div className="relative">
          {showLibs ? (
            <button
              onClick={() => onSelectComponent('glibc_libs')}
              className={`
                w-full p-3.5 rounded-2xl border transition-all duration-500 flex items-center justify-between text-left lb-node-card cursor-pointer
                ${currentStepIndex === 3
                  ? 'bg-blue-950/70 border-blue-400 shadow-xl shadow-blue-500/20 lb-node-active'
                  : 'bg-gray-900/80 border-gray-800'
                }
              `}
            >
              <div className="flex items-center gap-3">
                <span className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/30">
                  <Layers size={18} />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400">User Space</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-300 font-mono">Ring 3</span>
                  </div>
                  <h4 className="text-sm font-bold text-white">Shell / Utilities / System Libraries (glibc)</h4>
                  <p className="text-[11px] text-gray-400">POSIX C wrappers, libc.so.6, Bash interpreter</p>
                </div>
              </div>
            </button>
          ) : (
            <div className="h-14 w-full border border-dashed border-gray-800 rounded-2xl flex items-center justify-center text-xs text-gray-700">
              System Libraries & Shell (Awaiting...)
            </div>
          )}
        </div>

        {/* Layer 3: System Calls Gateway (Hardware Boundary) */}
        <div className="relative">
          {showSci ? (
            <button
              onClick={() => onSelectComponent('syscall_interface')}
              className={`
                w-full p-3.5 rounded-2xl border-2 transition-all duration-500 flex items-center justify-between text-left lb-node-card cursor-pointer
                ${currentStepIndex === 2
                  ? 'bg-purple-950/80 border-purple-400 shadow-xl shadow-purple-500/30 lb-node-active'
                  : 'bg-gray-900/90 border-purple-500/50'
                }
              `}
            >
              <div className="flex items-center gap-3">
                <span className="p-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/40">
                  <ShieldCheck size={20} />
                </span>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400">Hardware Privilege Gateway</span>
                  <h4 className="text-sm font-bold text-white">System Call Interface (SCI)</h4>
                  <p className="text-[11px] text-gray-400">CPU `syscall` instruction · Switches Ring 3 → Ring 0</p>
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold text-purple-300 bg-purple-500/20 px-2.5 py-1 rounded-full border border-purple-500/30">
                Gatekeeper
              </span>
            </button>
          ) : (
            <div className="h-14 w-full border border-dashed border-gray-800 rounded-2xl flex items-center justify-center text-xs text-gray-700">
              System Call Interface Gateway (Awaiting...)
            </div>
          )}
        </div>

        {/* Layer 2: Linux Kernel Space */}
        <div className="relative">
          {showKernel ? (
            <button
              onClick={() => onSelectComponent('kernel_subsystems')}
              className={`
                w-full p-5 rounded-2xl border-2 transition-all duration-500 flex items-center justify-between text-left lb-node-card cursor-pointer
                ${currentStepIndex === 1
                  ? 'bg-rose-950/80 border-rose-400 shadow-2xl shadow-rose-500/30 lb-node-active'
                  : 'bg-gray-900/90 border-rose-500/50'
                }
              `}
            >
              <div className="flex items-center gap-3.5">
                <span className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/40">
                  <Layers size={22} />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">Supervisor Space</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 font-mono">Ring 0</span>
                  </div>
                  <h4 className="text-base font-bold text-white">Linux Kernel Core</h4>
                  <p className="text-[11px] text-gray-300 mt-0.5">CFS Scheduler · Virtual Memory · VFS · Network · Drivers</p>
                </div>
              </div>
              <span className="text-[10px] font-mono text-rose-300 bg-rose-500/20 px-2 py-1 rounded">
                Unrestricted
              </span>
            </button>
          ) : (
            <div className="h-20 w-full border border-dashed border-gray-800 rounded-2xl flex items-center justify-center text-xs text-gray-700">
              Linux Kernel Space (Awaiting...)
            </div>
          )}
        </div>

        {/* Layer 1: Hardware */}
        <div className="relative">
          {showHardware ? (
            <button
              onClick={() => onSelectComponent('hardware_layer')}
              className={`
                w-full p-4 rounded-2xl border transition-all duration-500 flex items-center justify-between text-left lb-node-card cursor-pointer
                ${currentStepIndex === 0
                  ? 'bg-amber-950/70 border-amber-400 shadow-xl shadow-amber-500/20 lb-node-active'
                  : 'bg-gray-900/80 border-gray-800'
                }
              `}
            >
              <div className="flex items-center gap-3">
                <span className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
                  <HardDrive size={18} />
                </span>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Layer 1</span>
                  <h4 className="text-sm font-bold text-white">Physical Hardware</h4>
                  <p className="text-[11px] text-gray-400">CPU (MMU) · RAM · NVMe SSD · NIC · Motherboard</p>
                </div>
              </div>
              <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-1 rounded">
                Silicon
              </span>
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 bg-gray-950/70 px-4 py-2 rounded-full border border-gray-800">
        <Sparkles size={14} className="text-primary-400" />
        <span>Hardware MMU and CPU privilege rings physically prevent applications from bypassing the kernel.</span>
      </div>
    </div>
  );
}
