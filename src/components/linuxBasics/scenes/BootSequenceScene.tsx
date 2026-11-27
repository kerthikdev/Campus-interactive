import React from 'react';
import { 
  Power, 
  Cpu, 
  HardDrive, 
  Layers, 
  Server, 
  Terminal, 
  CheckCircle2, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { AnimationStep } from '../../../data/linuxBasics/types';

interface SceneProps {
  currentStep: AnimationStep;
  currentStepIndex: number;
  onSelectComponent: (componentId: string) => void;
}

export function BootSequenceScene({
  currentStep,
  currentStepIndex,
  onSelectComponent
}: SceneProps) {
  // 10 boot sequence steps:
  const bootSteps = [
    { num: 1, title: 'Power On', desc: 'PSU stabilizes DC voltages; CPU Reset released', icon: Power, stage: 'Hardware' },
    { num: 2, title: 'BIOS / UEFI POST', desc: 'Firmware trains RAM and probes PCIe buses', icon: Cpu, stage: 'Firmware' },
    { num: 3, title: 'Boot Device Selection', desc: 'Reads NVRAM boot order and locates ESP partition', icon: HardDrive, stage: 'Firmware' },
    { num: 4, title: 'GRUB2 Bootloader', desc: 'Parses grub.cfg and presents OS boot menu', icon: Layers, stage: 'Bootloader' },
    { num: 5, title: 'Kernel Loaded in RAM', desc: 'vmlinuz & initrd read into memory; execution begins', icon: Cpu, stage: 'Kernel' },
    { num: 6, title: 'Subsystem Init', desc: 'Page tables configured, MMU active, secondary CPUs online', icon: Cpu, stage: 'Kernel' },
    { num: 7, title: 'initramfs Temporary Root', desc: 'Loads RAID/LVM/NVMe drivers to unlock real root /', icon: Layers, stage: 'Early User' },
    { num: 8, title: 'PID 1 Born (systemd)', desc: 'Kernel executes /sbin/init; User Space officially begins', icon: Server, stage: 'systemd' },
    { num: 9, title: 'Targets & Services', desc: 'Parallel starts SSH, Docker, networking, filesystems', icon: Server, stage: 'systemd' },
    { num: 10, title: 'Login Prompt Ready', desc: 'getty/login on tty or graphical display manager', icon: Terminal, stage: 'Ready' }
  ];

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between p-4 sm:p-6 select-none overflow-y-auto lb-panel-scroll">
      {/* Top Banner */}
      <div className="w-full flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Power size={16} className="text-emerald-400" />
          <span className="text-xs font-mono uppercase tracking-wider text-gray-400">
            Complete 10-Step Boot Pipeline
          </span>
        </div>
        <span className="text-xs font-mono font-bold text-emerald-400">
          Step {currentStepIndex + 1} of 10: {bootSteps[currentStepIndex]?.title}
        </span>
      </div>

      {/* Main 10-Step Pipeline Grid */}
      <div className="w-full max-w-4xl grid grid-cols-2 sm:grid-cols-5 gap-3 my-auto">
        {bootSteps.map((step, idx) => {
          const isPassed = idx < currentStepIndex;
          const isCurrent = idx === currentStepIndex;

          return (
            <div
              key={step.num}
              className={`
                p-3.5 rounded-2xl border transition-all duration-300 flex flex-col justify-between text-left
                ${isCurrent
                  ? 'bg-emerald-950/80 border-emerald-400 shadow-xl shadow-emerald-500/30 scale-105 lb-node-active'
                  : isPassed
                    ? 'bg-gray-900/80 border-emerald-500/30 text-gray-300'
                    : 'bg-gray-950/40 border-gray-800 opacity-40'
                }
              `}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`w-6 h-6 rounded-lg text-xs font-bold font-mono flex items-center justify-center ${
                    isCurrent 
                      ? 'bg-emerald-500 text-black' 
                      : isPassed 
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' 
                        : 'bg-gray-800 text-gray-500'
                  }`}>
                    {step.num}
                  </span>
                  <span className="text-[9px] uppercase tracking-wider text-gray-400 font-mono">
                    {step.stage}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-white leading-tight">
                  {step.title}
                </h4>
              </div>

              <p className="text-[10px] text-gray-400 mt-2 leading-relaxed line-clamp-2">
                {step.desc}
              </p>
            </div>
          );
        })}
      </div>

      {/* Dynamic Active Step Highlight Banner */}
      <div className="w-full max-w-4xl p-4 rounded-2xl bg-black/80 border border-emerald-500/30 text-xs text-left space-y-1.5 mt-3 animate-fade-in">
        <div className="flex items-center justify-between border-b border-gray-800 pb-2">
          <span className="text-emerald-400 font-bold">Active Stage: {currentStep.title}</span>
          <span className="text-gray-400 font-mono text-[11px]">{currentStep.badge}</span>
        </div>
        <p className="text-gray-300 leading-relaxed text-xs">
          {currentStep.explanation}
        </p>
      </div>
    </div>
  );
}
