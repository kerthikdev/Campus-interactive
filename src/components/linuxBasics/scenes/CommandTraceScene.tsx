import React from 'react';
import { 
  Terminal, 
  ArrowDown, 
  ArrowUp, 
  CheckCircle2, 
  Sparkles,
  Search,
  FileCode,
  HardDrive
} from 'lucide-react';
import { AnimationStep } from '../../../data/linuxBasics/types';

interface SceneProps {
  currentStep: AnimationStep;
  currentStepIndex: number;
  onSelectComponent: (componentId: string) => void;
}

export function CommandTraceScene({
  currentStep,
  currentStepIndex,
  onSelectComponent
}: SceneProps) {
  // 8 steps of `ls -la /home/ubuntu`
  const layers = [
    { id: 'user_term', name: 'User Terminal (/dev/pts/0)', activeSteps: [0, 7], ring: 'User Space' },
    { id: 'shell_parse', name: 'Bash Shell Parser & $PATH', activeSteps: [0, 1, 2, 3], ring: 'User Space' },
    { id: 'fork_exec', name: 'Process Manager (fork & execve)', activeSteps: [3, 4], ring: 'SCI / Kernel' },
    { id: 'glibc_vfs', name: 'glibc & Syscall Interface (getdents64)', activeSteps: [5], ring: 'SCI' },
    { id: 'vfs_ext4', name: 'Linux VFS & ext4 Filesystem Driver', activeSteps: [5, 6], ring: 'Ring 0 Kernel' },
    { id: 'nvme_disk', name: 'NVMe Physical Storage (Inodes & Blocks)', activeSteps: [6], ring: 'Hardware' }
  ];

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between p-4 sm:p-6 select-none overflow-y-auto lb-panel-scroll">
      {/* Top Header */}
      <div className="w-full flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Terminal size={16} className="text-primary-400" />
          <span className="text-xs font-mono font-bold text-white bg-black/60 px-3 py-1 rounded-xl border border-primary-500/30">
            $ ls -la /home/ubuntu
          </span>
        </div>
        <span className="text-xs font-mono text-primary-400">
          Trace Step {currentStepIndex + 1} of 8
        </span>
      </div>

      {/* Main Command Execution Pipeline Flow */}
      <div className="w-full max-w-xl my-auto space-y-2.5">
        {layers.map((layer, idx) => {
          const isLayerActive = layer.activeSteps.includes(currentStepIndex);

          return (
            <div
              key={layer.id}
              className={`
                p-3.5 rounded-2xl border transition-all duration-300 flex items-center justify-between
                ${isLayerActive
                  ? 'bg-primary-950/80 border-primary-400 shadow-xl shadow-primary-500/30 lb-node-active'
                  : 'bg-gray-900/60 border-gray-800/80 opacity-60'
                }
              `}
            >
              <div className="flex items-center gap-3">
                <span className={`w-3 h-3 rounded-full ${isLayerActive ? 'bg-primary-400 animate-ping' : 'bg-gray-700'}`} />
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">{layer.name}</h4>
                  <span className="text-[10px] text-gray-400">{layer.ring}</span>
                </div>
              </div>

              {isLayerActive && (
                <span className="text-[10px] font-mono font-bold bg-primary-600/30 text-primary-300 border border-primary-400/40 px-2 py-0.5 rounded">
                  Processing Step #{currentStepIndex + 1}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Dynamic Command Trace Output Box */}
      <div className="w-full max-w-xl p-3.5 bg-black/80 rounded-2xl border border-gray-800 text-xs font-mono">
        <div className="flex items-center justify-between text-gray-500 text-[10px] border-b border-gray-900 pb-1.5 mb-1.5">
          <span>Active Kernel Operation</span>
          <span>Return code: 0</span>
        </div>
        <div className="text-emerald-400 font-semibold truncate">
          {currentStep.title}
        </div>
        <div className="text-gray-400 text-[11px] truncate mt-0.5">
          {currentStep.shortDesc}
        </div>
      </div>
    </div>
  );
}
