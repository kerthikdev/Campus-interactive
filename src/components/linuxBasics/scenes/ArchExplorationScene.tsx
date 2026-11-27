import React, { useState } from 'react';
import { 
  Layers, 
  Terminal, 
  Cpu, 
  HardDrive, 
  ShieldCheck, 
  Sparkles,
  Info,
  CheckCircle2
} from 'lucide-react';
import { AnimationStep } from '../../../data/linuxBasics/types';

interface SceneProps {
  currentStep: AnimationStep;
  currentStepIndex: number;
  onSelectComponent: (componentId: string) => void;
}

export function ArchExplorationScene({
  currentStep,
  currentStepIndex,
  onSelectComponent
}: SceneProps) {
  const [selectedLayerId, setSelectedLayerId] = useState<string>('layer_kernel');

  const layers = [
    { id: 'layer_shell_utils', name: 'Shell & Core Utilities', role: 'Command parsing, pipeline redirection, variable expansion, process spawning', tool: 'bash, ps, top, grep, sed', diagnostic: 'echo $SHELL && echo $PATH' },
    { id: 'layer_libraries', name: 'System C Libraries (glibc)', role: 'Standard POSIX C wrapper functions, dynamic linker, user-space buffering', tool: 'glibc, musl, libpthread', diagnostic: 'ldd /bin/bash' },
    { id: 'layer_sci', name: 'System Call Interface (SCI)', role: 'Hardware privilege transition from Ring 3 to Ring 0, register decoding', tool: '~450 Linux syscalls', diagnostic: 'strace -c ls' },
    { id: 'layer_kernel', name: 'Linux Kernel Subsystems', role: 'CFS CPU scheduler, Virtual Memory, VFS, Netfilter firewall, Page Cache', tool: 'vmlinuz, loadable modules', diagnostic: 'uname -a && cat /proc/version' },
    { id: 'layer_drivers', name: 'Device Drivers & Sysfs', role: 'Standardized character and block device control exposed through /dev and /sys', tool: 'NVMe, ext4, e1000e, udev', diagnostic: 'lsmod && ls -l /dev/nvme0*' },
    { id: 'layer_hardware', name: 'Physical Hardware', role: 'CPUs with hardware MMU, DDR5 RAM, PCIe 5.0 lanes, NVMe flash memory', tool: 'x86_64, ARM64, APIC', diagnostic: 'lscpu && lsblk' }
  ];

  const activeLayer = layers.find(l => l.id === selectedLayerId) || layers[3];

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between p-4 sm:p-6 select-none overflow-y-auto lb-panel-scroll">
      {/* Top Banner */}
      <div className="w-full flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Layers size={16} className="text-primary-400" />
          <span className="text-xs font-mono uppercase tracking-wider text-gray-400">
            Interactive Architecture Deep-Dive Explorer
          </span>
        </div>
        <span className="text-xs text-primary-400 font-semibold">
          Click any layer to inspect
        </span>
      </div>

      {/* Interactive Layer Selector Buttons */}
      <div className="w-full max-w-2xl space-y-2 my-auto">
        {layers.map((layer, idx) => {
          const isSelected = layer.id === selectedLayerId;

          return (
            <button
              key={layer.id}
              onClick={() => setSelectedLayerId(layer.id)}
              className={`
                w-full p-3.5 rounded-2xl border transition-all duration-200 flex items-center justify-between text-left
                ${isSelected
                  ? 'bg-primary-950/80 border-primary-400 shadow-xl shadow-primary-500/30 scale-102 lb-node-active'
                  : 'bg-gray-900/60 border-gray-800 text-gray-300 hover:border-gray-700'
                }
              `}
            >
              <div className="flex items-center gap-3">
                <span className={`w-3 h-3 rounded-full ${isSelected ? 'bg-primary-400' : 'bg-gray-700'}`} />
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">{layer.name}</h4>
                  <span className="text-[10px] text-gray-400">{layer.tool}</span>
                </div>
              </div>

              {isSelected && (
                <span className="text-[10px] font-mono text-primary-300 bg-primary-500/20 px-2 py-0.5 rounded border border-primary-500/30">
                  Inspecting
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Layer Info Inspector */}
      <div className="w-full max-w-2xl p-4 rounded-2xl bg-black/80 border border-primary-500/30 text-xs text-left space-y-2 mt-3 animate-fade-in">
        <div className="flex items-center justify-between border-b border-gray-800 pb-2">
          <span className="font-bold text-white text-sm">{activeLayer.name}</span>
          <span className="font-mono text-[10px] text-primary-400">{activeLayer.tool}</span>
        </div>
        <p className="text-gray-300 leading-relaxed">
          <strong>Primary Operational Role:</strong> {activeLayer.role}
        </p>
        <div className="p-2 bg-gray-950 rounded-lg border border-gray-800 font-mono text-[11px] text-cyan-300 flex items-center justify-between">
          <span>$ {activeLayer.diagnostic}</span>
          <span className="text-gray-500 text-[10px]">Diagnostic</span>
        </div>
      </div>
    </div>
  );
}
