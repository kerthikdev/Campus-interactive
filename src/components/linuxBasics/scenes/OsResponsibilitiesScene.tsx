import React from 'react';
import { 
  Layers, 
  Cpu, 
  HardDrive, 
  FolderTree, 
  Wrench, 
  Network, 
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { AnimationStep } from '../../../data/linuxBasics/types';

interface SceneProps {
  currentStep: AnimationStep;
  currentStepIndex: number;
  onSelectComponent: (componentId: string) => void;
}

export function OsResponsibilitiesScene({
  currentStep,
  currentStepIndex,
  onSelectComponent
}: SceneProps) {
  // Steps:
  // 0: Overview (all 6 visible)
  // 1: Process Management
  // 2: Memory Management
  // 3: File System Management
  // 4: Device Management
  // 5: Networking
  // 6: Security

  const responsibilities = [
    {
      id: 'process',
      title: 'Process Management',
      subtitle: 'CFS Scheduler & Threads',
      icon: Cpu,
      stepIdx: 1,
      color: 'blue',
      pos: 'top-left'
    },
    {
      id: 'memory',
      title: 'Memory Management',
      subtitle: 'MMU, Virtual RAM & Page Tables',
      icon: Layers,
      stepIdx: 2,
      color: 'cyan',
      pos: 'top-right'
    },
    {
      id: 'filesystem',
      title: 'File System Management',
      subtitle: 'VFS, Inodes & Directory Trees',
      icon: FolderTree,
      stepIdx: 3,
      color: 'amber',
      pos: 'middle-left'
    },
    {
      id: 'devices',
      title: 'Device Drivers & I/O',
      subtitle: 'Block & Character Devices (/dev)',
      icon: Wrench,
      stepIdx: 4,
      color: 'purple',
      pos: 'middle-right'
    },
    {
      id: 'network',
      title: 'Networking Subsystem',
      subtitle: 'TCP/IP Stack & Sockets',
      icon: Network,
      stepIdx: 5,
      color: 'emerald',
      pos: 'bottom-left'
    },
    {
      id: 'security',
      title: 'Security & Access Control',
      subtitle: 'UID/GID, Capabilities, SELinux',
      icon: ShieldCheck,
      stepIdx: 6,
      color: 'rose',
      pos: 'bottom-right'
    }
  ];

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-4 sm:p-8 select-none">
      {/* Title info */}
      <div className="absolute top-4 left-6 z-20 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
        <span className="text-xs font-mono uppercase tracking-wider text-gray-400">
          OS Core Responsibilities Radar
        </span>
      </div>

      {/* Radial 6-Node Grid with Central Kernel */}
      <div className="relative w-full max-w-3xl min-h-[460px] sm:min-h-[520px] flex items-center justify-center">
        {/* SVG Spoke Connections */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" xmlns="http://www.w3.org/2000/svg">
          {responsibilities.map((r) => {
            const isHighlight = currentStepIndex === r.stepIdx || currentStepIndex === 0;
            return (
              <line
                key={r.id}
                x1="50%"
                y1="50%"
                x2={r.pos.includes('left') ? '22%' : '78%'}
                y2={r.pos.includes('top') ? '20%' : r.pos.includes('middle') ? '50%' : '80%'}
                stroke={isHighlight ? '#3b82f6' : '#374151'}
                strokeWidth={isHighlight ? '2.5' : '1'}
                strokeDasharray="6 6"
                className={isHighlight ? 'lb-flowing-path' : ''}
              />
            );
          })}
        </svg>

        {/* Central Core OS Hub */}
        <button
          onClick={() => onSelectComponent('os_core')}
          className="z-10 p-6 rounded-3xl bg-gray-900/95 border-2 border-rose-500/60 shadow-2xl shadow-rose-950/60 flex flex-col items-center justify-center text-center lb-node-card cursor-pointer w-44 sm:w-52"
        >
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500/20 to-indigo-500/20 text-rose-400 border border-rose-500/40 flex items-center justify-center mb-2">
            <Layers size={28} />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">Kernel Hub</span>
          <h3 className="text-base font-bold text-white">Linux OS Core</h3>
          <p className="text-[11px] text-gray-400 mt-1">Resource Coordinator</p>
        </button>

        {/* 6 Satellite Responsibility Nodes */}
        {responsibilities.map((r) => {
          const isActive = currentStepIndex === r.stepIdx;
          const isOverview = currentStepIndex === 0;

          // Position styles
          let posClass = '';
          if (r.pos === 'top-left') posClass = 'top-4 left-2 sm:left-6';
          if (r.pos === 'top-right') posClass = 'top-4 right-2 sm:right-6';
          if (r.pos === 'middle-left') posClass = 'top-1/2 -translate-y-1/2 left-2 sm:left-4';
          if (r.pos === 'middle-right') posClass = 'top-1/2 -translate-y-1/2 right-2 sm:right-4';
          if (r.pos === 'bottom-left') posClass = 'bottom-4 left-2 sm:left-6';
          if (r.pos === 'bottom-right') posClass = 'bottom-4 right-2 sm:right-6';

          return (
            <button
              key={r.id}
              onClick={() => onSelectComponent(r.id)}
              className={`
                absolute ${posClass} z-10 w-48 sm:w-56 p-3.5 rounded-2xl border transition-all duration-300 text-left lb-node-card cursor-pointer
                ${isActive
                  ? 'bg-blue-950/90 border-blue-400 shadow-xl shadow-blue-500/30 scale-105 lb-node-active'
                  : isOverview
                    ? 'bg-gray-900/80 border-gray-700/80 hover:border-blue-400'
                    : 'bg-gray-950/50 border-gray-800 opacity-60 hover:opacity-100 hover:border-gray-700'
                }
              `}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <span className="p-1.5 rounded-lg bg-primary-500/10 text-primary-400 border border-primary-500/20">
                  <r.icon size={16} />
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-primary-400">
                  Duty #{r.stepIdx}
                </span>
              </div>
              <h4 className="text-xs sm:text-sm font-bold text-white leading-tight">
                {r.title}
              </h4>
              <p className="text-[11px] text-gray-400 mt-1 line-clamp-1">
                {r.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* Bottom prompt */}
      <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 bg-gray-950/70 px-4 py-2 rounded-full border border-gray-800">
        <Sparkles size={14} className="text-primary-400" />
        <span>Click any of the 6 responsibility nodes to view real-world examples and CLI diagnostics.</span>
      </div>
    </div>
  );
}
