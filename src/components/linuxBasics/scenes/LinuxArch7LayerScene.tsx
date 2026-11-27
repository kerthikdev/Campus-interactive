import React from 'react';
import { 
  User, 
  AppWindow, 
  Terminal, 
  Layers, 
  ShieldCheck, 
  Cpu, 
  HardDrive, 
  ArrowUp,
  Sparkles 
} from 'lucide-react';
import { AnimationStep } from '../../../data/linuxBasics/types';

interface SceneProps {
  currentStep: AnimationStep;
  currentStepIndex: number;
  onSelectComponent: (componentId: string) => void;
}

export function LinuxArch7LayerScene({
  currentStep,
  currentStepIndex,
  onSelectComponent
}: SceneProps) {
  // 7 layers bottom to top:
  // Step 0: Layer 1 Hardware
  // Step 1: Layer 2 Linux Kernel
  // Step 2: Layer 3 System Call Interface
  // Step 3: Layer 4 System Libraries (glibc)
  // Step 4: Layer 5 System Utilities & Shell
  // Step 5: Layer 6 User Applications
  // Step 6: Layer 7 Human User

  const archLayers = [
    { num: 7, id: 'layer_user', name: 'Layer 7: Human User & Consumers', desc: 'DevOps engineers, terminal users, external API clients', icon: User, color: 'border-blue-400 bg-blue-950/30 text-blue-300' },
    { num: 6, id: 'layer_apps', name: 'Layer 6: User Applications', desc: 'Web servers (Nginx), databases (PostgreSQL), Docker', icon: AppWindow, color: 'border-emerald-400 bg-emerald-950/30 text-emerald-300' },
    { num: 5, id: 'layer_shell_utils', name: 'Layer 5: System Utilities & Shell', desc: 'GNU Coreutils (ls, grep), Bash shell interpreter, systemd', icon: Terminal, color: 'border-amber-400 bg-amber-950/30 text-amber-300' },
    { num: 4, id: 'layer_libraries', name: 'Layer 4: System Libraries (glibc)', desc: 'Standard C library (libc.so.6), POSIX functions, dynamic linker', icon: Layers, color: 'border-cyan-400 bg-cyan-950/30 text-cyan-300' },
    { num: 3, id: 'layer_sci', name: 'Layer 3: System Call Interface (SCI)', desc: 'Hardware privilege gate (Ring 3 → Ring 0), ~450 syscall dispatchers', icon: ShieldCheck, color: 'border-purple-400 bg-purple-950/30 text-purple-300' },
    { num: 2, id: 'layer_kernel', name: 'Layer 2: The Linux Kernel Core', desc: 'CFS Scheduler, Virtual Memory, VFS Filesystem, Network, Drivers', icon: Cpu, color: 'border-rose-400 bg-rose-950/30 text-rose-300' },
    { num: 1, id: 'layer_hardware', name: 'Layer 1: Physical Hardware Substrate', desc: 'CPU, DDR5 RAM, NVMe SSD, 100GbE NIC, PCIe Bus, Motherboard', icon: HardDrive, color: 'border-yellow-400 bg-yellow-950/30 text-yellow-300' }
  ];

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between p-4 sm:p-6 select-none overflow-y-auto lb-panel-scroll">
      {/* Top Banner */}
      <div className="w-full flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Layers size={16} className="text-primary-400" />
          <span className="text-xs font-mono uppercase tracking-wider text-gray-400">
            Complete 7-Layer Architecture
          </span>
        </div>
        <span className="text-xs text-primary-400 font-bold">
          Building Layer {currentStepIndex + 1} of 7
        </span>
      </div>

      {/* Vertical 7-Layer Stack (Rendered from 7 down to 1) */}
      <div className="w-full max-w-xl space-y-2 my-auto">
        {archLayers.map((layer) => {
          // Layer index in currentStepIndex (0 = Layer 1, 6 = Layer 7)
          const layerIndex = layer.num - 1;
          const isVisible = layerIndex <= currentStepIndex;
          const isCurrent = layerIndex === currentStepIndex;

          return (
            <div
              key={layer.id}
              onClick={() => isVisible && onSelectComponent(layer.id)}
              className={`
                p-3 sm:p-3.5 rounded-2xl border transition-all duration-300 flex items-center justify-between
                ${!isVisible
                  ? 'opacity-20 border-dashed border-gray-800 scale-95'
                  : isCurrent
                    ? `${layer.color} shadow-xl scale-102 lb-node-active cursor-pointer`
                    : 'bg-gray-900/60 border-gray-800 text-gray-300 hover:border-gray-700 cursor-pointer'
                }
              `}
            >
              <div className="flex items-center gap-3">
                <span className="p-2 rounded-xl bg-black/40 border border-white/10 shrink-0">
                  <layer.icon size={18} />
                </span>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">{layer.name}</h4>
                  <p className="text-[11px] text-gray-400">{layer.desc}</p>
                </div>
              </div>

              {isVisible && (
                <span className="text-[10px] font-mono font-bold text-gray-400 bg-black/40 px-2 py-0.5 rounded border border-white/10 shrink-0">
                  Ring {layer.num <= 2 ? '0' : '3'}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 bg-gray-950/70 px-4 py-2 rounded-full border border-gray-800">
        <Sparkles size={14} className="text-primary-400" />
        <span>Every request travels downwards through the layers to hardware and returns back to the user.</span>
      </div>
    </div>
  );
}
