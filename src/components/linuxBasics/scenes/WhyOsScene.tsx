import React from 'react';
import { 
  User, 
  AppWindow, 
  Cpu, 
  HardDrive, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowDown, 
  ArrowUp, 
  Layers, 
  Sparkles,
  FileText
} from 'lucide-react';
import { AnimationStep } from '../../../data/linuxBasics/types';

interface SceneProps {
  currentStep: AnimationStep;
  currentStepIndex: number;
  onSelectComponent: (componentId: string) => void;
}

export function WhyOsScene({
  currentStep,
  currentStepIndex,
  onSelectComponent
}: SceneProps) {
  // 0: Direct access fail (collision)
  // 1: OS introduced as mediator
  // 2: User clicks Save in text editor
  // 3: App issues syscall to OS
  // 4: OS manages VFS and NVMe driver
  // 5: Storage commits and returns ACK

  const isFailedStep = currentStepIndex === 0;
  const showOsLayer = currentStepIndex >= 1;
  const isSaving = currentStepIndex >= 2;
  const isSyscall = currentStepIndex >= 3;
  const isDriverWrite = currentStepIndex >= 4;
  const isSuccessAck = currentStepIndex >= 5;

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-4 sm:p-8 select-none">
      {/* Failure Alert Banner for Step 0 */}
      {isFailedStep && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 max-w-lg w-full bg-rose-950/80 border-2 border-rose-500/70 p-4 rounded-2xl shadow-2xl shadow-rose-950/50 flex items-start gap-3 animate-bounce">
          <AlertTriangle size={24} className="text-rose-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-rose-200">Direct Hardware Access Collision</h4>
            <p className="text-xs text-rose-300 mt-1">
              "Applications cannot conveniently manage all hardware resources directly." Two programs writing to the same disk sector or memory address cause instant corruption.
            </p>
          </div>
        </div>
      )}

      {/* Main 4-Tier Architecture Column */}
      <div className="w-full max-w-xl space-y-4 my-auto">
        {/* Tier 1: User */}
        <div className="relative flex justify-center">
          <div className={`
            w-full max-w-md p-4 rounded-2xl border transition-all duration-300 flex items-center justify-between
            ${isSaving
              ? 'bg-blue-950/70 border-blue-400 shadow-lg shadow-blue-500/20 lb-node-active'
              : 'bg-gray-900/80 border-gray-800'
            }
          `}>
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/30">
                <User size={20} />
              </span>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400">Layer 1</span>
                <h4 className="text-sm font-bold text-white">Human User / Operator</h4>
                <p className="text-[11px] text-gray-400">Initiates file save in text editor</p>
              </div>
            </div>
            {isSaving && (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-400/40 animate-pulse">
                Click "Save"
              </span>
            )}
          </div>

          {/* Animated Connecting Arrow 1 -> 2 */}
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 z-20">
            <ArrowDown size={18} className={isSaving ? "text-blue-400 animate-bounce" : "text-gray-700"} />
          </div>
        </div>

        {/* Tier 2: User Application */}
        <div className="relative flex justify-center">
          <div className={`
            w-full max-w-md p-4 rounded-2xl border transition-all duration-300 flex items-center justify-between
            ${isSyscall
              ? 'bg-purple-950/70 border-purple-400 shadow-lg shadow-purple-500/20 lb-node-active'
              : 'bg-gray-900/80 border-gray-800'
            }
          `}>
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/30">
                <AppWindow size={20} />
              </span>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400">Layer 2</span>
                <h4 className="text-sm font-bold text-white">Application (e.g. Text Editor / VS Code)</h4>
                <p className="text-[11px] text-gray-400">Private Ring 3 User Space buffer</p>
              </div>
            </div>
            {isSyscall && (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-400/40 font-mono">
                write(fd, buf)
              </span>
            )}
          </div>

          {/* Animated Connecting Arrow 2 -> 3 */}
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 z-20">
            {isSuccessAck ? (
              <ArrowUp size={18} className="text-emerald-400 animate-bounce" />
            ) : (
              <ArrowDown size={18} className={isSyscall ? "text-purple-400 animate-bounce" : "text-gray-700"} />
            )}
          </div>
        </div>

        {/* Tier 3: Operating System (Introduced in Step 1) */}
        <div className="relative flex justify-center">
          {showOsLayer ? (
            <button
              onClick={() => onSelectComponent('os_core')}
              className={`
                group w-full max-w-md p-5 rounded-2xl border-2 transition-all duration-500 text-left cursor-pointer
                ${isDriverWrite
                  ? 'bg-rose-950/70 border-rose-400 shadow-xl shadow-rose-500/30 lb-node-active'
                  : 'bg-gray-900/90 border-rose-500/50 hover:border-rose-400'
                }
              `}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
                    <Layers size={20} />
                  </span>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">Layer 3 · The Mediator</span>
                    <h4 className="text-base font-bold text-white">Operating System (Linux Kernel)</h4>
                  </div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-mono">
                  Ring 0
                </span>
              </div>
              <p className="text-xs text-gray-300 mt-2 leading-relaxed">
                Manages VFS filesystem, Page Cache, security permissions, and schedules I/O commands to storage drivers.
              </p>
            </button>
          ) : (
            <div className="w-full max-w-md p-4 rounded-2xl border-2 border-dashed border-rose-500/30 bg-rose-950/10 flex items-center justify-center text-xs text-rose-400 font-semibold">
              Operating System Missing: No resource manager or security mediator!
            </div>
          )}

          {/* Animated Connecting Arrow 3 -> 4 */}
          {showOsLayer && (
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 z-20">
              {isSuccessAck ? (
                <ArrowUp size={18} className="text-emerald-400 animate-bounce" />
              ) : (
                <ArrowDown size={18} className={isDriverWrite ? "text-rose-400 animate-bounce" : "text-gray-700"} />
              )}
            </div>
          )}
        </div>

        {/* Tier 4: Hardware (Storage / Disk) */}
        <div className="relative flex justify-center">
          <div className={`
            w-full max-w-md p-4 rounded-2xl border transition-all duration-300 flex items-center justify-between
            ${isDriverWrite
              ? 'bg-amber-950/70 border-amber-400 shadow-lg shadow-amber-500/20 lb-node-active'
              : 'bg-gray-900/80 border-gray-800'
            }
          `}>
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
                <HardDrive size={20} />
              </span>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Layer 4 · Hardware</span>
                <h4 className="text-sm font-bold text-white">Physical Storage (NVMe SSD)</h4>
                <p className="text-[11px] text-gray-400">NAND Flash blocks committed via DMA</p>
              </div>
            </div>
            {isSuccessAck && (
              <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                <CheckCircle2 size={12} />
                Committed (ACK)
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Round trip lifecycle badge */}
      {isSuccessAck && (
        <div className="mt-4 flex items-center gap-2 text-xs text-emerald-300 bg-emerald-950/60 px-4 py-2 rounded-full border border-emerald-500/30 animate-fade-in">
          <CheckCircle2 size={15} />
          <span>Complete Request & Response Lifecycle Verified: User → App → OS → Disk → Success ACK</span>
        </div>
      )}
    </div>
  );
}
