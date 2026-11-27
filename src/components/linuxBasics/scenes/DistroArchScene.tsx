import React from 'react';
import { 
  Layers, 
  Cpu, 
  Package, 
  Terminal, 
  Server, 
  AppWindow, 
  Sparkles 
} from 'lucide-react';
import { AnimationStep } from '../../../data/linuxBasics/types';

interface SceneProps {
  currentStep: AnimationStep;
  currentStepIndex: number;
  onSelectComponent: (componentId: string) => void;
}

export function DistroArchScene({
  currentStep,
  currentStepIndex,
  onSelectComponent
}: SceneProps) {
  const layers = [
    { id: 'linux_kernel', name: '1. Linux Kernel Core', desc: 'Hardware arbitration, scheduler, memory, VFS', icon: Cpu, color: 'border-rose-500/50 bg-rose-950/20 text-rose-300' },
    { id: 'glibc_libs', name: '2. System C Libraries (glibc / musl)', desc: 'Standard POSIX C runtime & syscall wrappers', icon: Layers, color: 'border-blue-500/50 bg-blue-950/20 text-blue-300' },
    { id: 'gnu_tools', name: '3. GNU Utilities & Shell', desc: 'Coreutils (ls, cp, grep), Bash, compilation tools', icon: Terminal, color: 'border-amber-500/50 bg-amber-950/20 text-amber-300' },
    { id: 'init_system', name: '4. Init System (systemd / PID 1)', desc: 'Service supervision, background daemons, logging', icon: Server, color: 'border-purple-500/50 bg-purple-950/20 text-purple-300' },
    { id: 'distro_packaging', name: '5. Package Manager (APT / DNF / Pacman)', desc: 'Dependency resolution, repositories, updates', icon: Package, color: 'border-cyan-500/50 bg-cyan-950/20 text-cyan-300' },
    { id: 'user_apps', name: '6. User Applications & Workloads', desc: 'Nginx, PostgreSQL, Docker containers, Desktop GUI', icon: AppWindow, color: 'border-emerald-500/50 bg-emerald-950/20 text-emerald-300' }
  ];

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-4 sm:p-8 select-none">
      {/* Title */}
      <div className="absolute top-4 left-6 z-20 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cyan-500 animate-ping" />
        <span className="text-xs font-mono uppercase tracking-wider text-gray-400">
          Distribution Composition Stack: Layer {currentStepIndex + 1} of 6
        </span>
      </div>

      {/* Layered Vertical Stack */}
      <div className="w-full max-w-xl space-y-3 my-auto">
        {layers.map((layer, idx) => {
          const isVisible = idx <= currentStepIndex;
          const isCurrent = idx === currentStepIndex;

          return (
            <div
              key={layer.id}
              onClick={() => isVisible && onSelectComponent(layer.id)}
              className={`
                p-4 rounded-2xl border transition-all duration-500 flex items-center justify-between
                ${!isVisible 
                  ? 'opacity-20 border-dashed border-gray-800 scale-95' 
                  : isCurrent
                    ? `${layer.color} shadow-xl scale-100 lb-node-active cursor-pointer`
                    : 'bg-gray-900/60 border-gray-800 text-gray-300 hover:border-gray-700 cursor-pointer'
                }
              `}
            >
              <div className="flex items-center gap-3.5">
                <span className="p-2.5 rounded-xl bg-black/40 border border-white/10 shrink-0">
                  <layer.icon size={20} />
                </span>
                <div>
                  <h4 className="text-sm font-bold text-white">{layer.name}</h4>
                  <p className="text-xs text-gray-400">{layer.desc}</p>
                </div>
              </div>

              {isVisible && (
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-black/40 border border-white/10 text-gray-400">
                  Layer {idx + 1}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom prompt */}
      <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 bg-gray-950/70 px-4 py-2 rounded-full border border-gray-800">
        <Sparkles size={14} className="text-primary-400" />
        <span>A complete Linux distribution is the combination of the kernel + GNU userland + package manager.</span>
      </div>
    </div>
  );
}
