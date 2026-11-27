import React, { useState } from 'react';
import { 
  AlertTriangle, 
  ShieldAlert, 
  Wrench, 
  Terminal, 
  HelpCircle, 
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { AnimationStep } from '../../../data/linuxBasics/types';

interface SceneProps {
  currentStep: AnimationStep;
  currentStepIndex: number;
  onSelectComponent: (componentId: string) => void;
}

export function BootFailureSimScene({
  currentStep,
  currentStepIndex,
  onSelectComponent
}: SceneProps) {
  const [selectedScenarioIdx, setSelectedScenarioIdx] = useState<number>(currentStepIndex);

  const scenarios = [
    {
      id: 'grub_corrupt',
      title: 'Scenario 1: GRUB Configuration Corrupted',
      stage: 'Step 4: Bootloader (GRUB)',
      symptom: 'Screen stuck at `error: normal.mod not found. grub rescue>`',
      cause: 'Partition UUID changed or boot blocks were overwritten during cloning',
      investigation: 'Use `ls` in grub rescue: `ls (hd0,gpt2)/`. Set prefix and root.',
      recovery: 'Boot live USB, chroot into root partition, run `sudo update-grub && sudo grub-install /dev/nvme0n1`.'
    },
    {
      id: 'kernel_panic',
      title: 'Scenario 2: Kernel Panic — Unable to Mount Root',
      stage: 'Step 6 & 7: Kernel & initramfs',
      symptom: '`Kernel panic - not syncing: VFS: Unable to mount root fs on unknown-block(0,0)`',
      cause: 'Missing storage/RAID/NVMe drivers in initramfs or invalid root UUID in GRUB',
      investigation: 'Select "Advanced options for Ubuntu" in GRUB menu and boot older kernel version.',
      recovery: 'Boot previous working kernel, then regenerate initramfs: `sudo update-initramfs -u -k all`.'
    },
    {
      id: 'fstab_emergency',
      title: 'Scenario 3: Bad `/etc/fstab` — Emergency Mode',
      stage: 'Step 8: systemd Mount Phase',
      symptom: '`You are in emergency mode. Enter root password or press Ctrl-D to continue.`',
      cause: 'Secondary drive or network share in /etc/fstab missing without the `nofail` option',
      investigation: 'Inspect `journalctl -xb | grep -i mount` to identify which disk UUID failed.',
      recovery: 'Remount root writable (`mount -o remount,rw /`), comment out or add `nofail` in /etc/fstab, reboot.'
    },
    {
      id: 'service_failed',
      title: 'Scenario 4: Critical Service Startup Crash',
      stage: 'Step 9: systemd Service Phase',
      symptom: '`[FAILED] Failed to start Network Time Synchronization or Web Server`',
      cause: 'Syntax error in service configuration file, port collision, or bad permissions',
      investigation: 'Run `systemctl --failed` followed by `journalctl -u service_name.service -e`.',
      recovery: 'Correct configuration syntax error, test with validation flag, restart service.'
    },
    {
      id: 'login_loop',
      title: 'Scenario 5: Login Service / PAM Session Loop',
      stage: 'Step 10: Login & User Session',
      symptom: 'User enters correct password; screen blinks and returns to login prompt immediately',
      cause: 'Full disk (`100% full` on /) or corrupted ownership on `/home/ubuntu` (`000` permissions)',
      investigation: 'Switch to text console with `Ctrl+Alt+F3`, check disk space with `df -h`.',
      recovery: 'Clear space in `/var/log` or fix home directory ownership: `sudo chown -R $USER:$USER ~`.'
    }
  ];

  const activeScenario = scenarios[selectedScenarioIdx] || scenarios[0];

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between p-4 sm:p-6 select-none overflow-y-auto lb-panel-scroll">
      {/* Top Banner */}
      <div className="w-full flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <AlertTriangle size={16} className="text-rose-400" />
          <span className="text-xs font-mono uppercase tracking-wider text-gray-400">
            Interactive Boot Failure Simulator
          </span>
        </div>
        <span className="text-xs text-rose-400 font-bold">
          5 Real-World Failure Scenarios
        </span>
      </div>

      {/* Scenario Selector Tabs */}
      <div className="w-full max-w-4xl grid grid-cols-2 sm:grid-cols-5 gap-2 my-2">
        {scenarios.map((sc, idx) => {
          const isSelected = idx === selectedScenarioIdx;

          return (
            <button
              key={sc.id}
              onClick={() => setSelectedScenarioIdx(idx)}
              className={`
                p-2.5 rounded-xl border text-left transition-all
                ${isSelected
                  ? 'bg-rose-950/80 border-rose-400 text-white shadow-lg shadow-rose-950/40'
                  : 'bg-gray-900/60 border-gray-800 text-gray-400 hover:border-gray-700'
                }
              `}
            >
              <span className="text-[10px] font-mono font-bold uppercase text-rose-400 block truncate">
                Scenario {idx + 1}
              </span>
              <h5 className="text-xs font-semibold text-white truncate mt-0.5">
                {sc.title.split(':')[1]?.trim() || sc.title}
              </h5>
            </button>
          );
        })}
      </div>

      {/* Main Interactive Scenario Diagnostic Panel */}
      <div className="w-full max-w-4xl my-auto rounded-3xl bg-gray-900/90 border-2 border-rose-500/40 p-5 sm:p-6 shadow-2xl text-left space-y-4 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-800 pb-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">
              {activeScenario.stage}
            </span>
            <h3 className="text-base sm:text-lg font-bold text-white">
              {activeScenario.title}
            </h3>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
            Simulated Outage
          </span>
        </div>

        {/* Observed Symptom Box */}
        <div className="p-3.5 bg-black/70 rounded-2xl border border-rose-500/30 space-y-1">
          <span className="text-[10px] uppercase font-bold text-rose-400 tracking-wider">
            Observed Symptom on Screen
          </span>
          <p className="font-mono text-xs text-rose-200">
            {activeScenario.symptom}
          </p>
        </div>

        {/* Root Cause & Diagnostic Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 bg-gray-950/60 rounded-xl border border-gray-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider block">
              Root Cause
            </span>
            <p className="text-gray-300 leading-relaxed">
              {activeScenario.cause}
            </p>
          </div>

          <div className="p-3.5 bg-gray-950/60 rounded-xl border border-gray-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider block">
              Investigation Method
            </span>
            <p className="text-gray-300 leading-relaxed">
              {activeScenario.investigation}
            </p>
          </div>
        </div>

        {/* Safe Recovery Procedure */}
        <div className="p-3.5 bg-emerald-950/30 rounded-2xl border border-emerald-500/30 space-y-1 text-xs">
          <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider flex items-center gap-1.5">
            <Wrench size={13} />
            Safe Remediation & Recovery Procedure
          </span>
          <p className="text-emerald-200 leading-relaxed font-mono">
            {activeScenario.recovery}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 bg-gray-950/70 px-4 py-2 rounded-full border border-gray-800">
        <Sparkles size={14} className="text-amber-400" />
        <span>Senior engineers do not reinstall Linux on boot failure; they inspect logs and resolve the specific stage.</span>
      </div>
    </div>
  );
}
