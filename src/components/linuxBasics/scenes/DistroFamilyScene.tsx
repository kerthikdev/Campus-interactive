import React, { useState } from 'react';
import { 
  Layers, 
  GitBranch, 
  Package, 
  Server, 
  Sparkles, 
  CheckCircle2, 
  ExternalLink 
} from 'lucide-react';
import { AnimationStep } from '../../../data/linuxBasics/types';

interface SceneProps {
  currentStep: AnimationStep;
  currentStepIndex: number;
  onSelectComponent: (componentId: string) => void;
}

export function DistroFamilyScene({
  currentStep,
  currentStepIndex,
  onSelectComponent
}: SceneProps) {
  const [selectedDistroId, setSelectedDistroId] = useState<string>('ubuntu');

  const distros = [
    {
      id: 'debian',
      name: 'Debian GNU/Linux',
      badge: 'Community Pioneer',
      family: 'Debian Family (Root)',
      pkgManager: 'apt / dpkg',
      pkgFormat: '.deb',
      useCase: 'Ultra-stable server backbones, science labs, ISP infrastructure',
      initSystem: 'systemd (SysVinit supported)',
      releaseCadence: 'Fixed (~2 years)',
      color: 'border-rose-500/40 bg-rose-950/20 text-rose-300'
    },
    {
      id: 'ubuntu',
      name: 'Ubuntu (Canonical)',
      badge: 'Cloud Standard',
      family: 'Debian Derivative',
      pkgManager: 'apt / snap',
      pkgFormat: '.deb & snap',
      useCase: 'Default cloud instances (AWS/GCP), AI/ML developer workstations, containers',
      initSystem: 'systemd',
      releaseCadence: 'Every 6 months (LTS every 2 years)',
      color: 'border-orange-500/40 bg-orange-950/20 text-orange-300'
    },
    {
      id: 'rhel',
      name: 'Red Hat Enterprise Linux',
      badge: 'Enterprise Benchmark',
      family: 'Red Hat Family',
      pkgManager: 'dnf / rpm',
      pkgFormat: '.rpm',
      useCase: 'Mission-critical enterprise core, banking, airlines, healthcare, OpenShift',
      initSystem: 'systemd',
      releaseCadence: 'Major release ~3 years (10-yr lifecycle)',
      color: 'border-red-500/40 bg-red-950/20 text-red-300'
    },
    {
      id: 'fedora',
      name: 'Fedora Linux',
      badge: 'Innovation Testbed',
      family: 'Red Hat Upstream',
      pkgManager: 'dnf',
      pkgFormat: '.rpm',
      useCase: 'Cutting-edge developer laptops, testing latest kernel & Wayland/GNOME features',
      initSystem: 'systemd',
      releaseCadence: 'Every 6 months',
      color: 'border-blue-500/40 bg-blue-950/20 text-blue-300'
    },
    {
      id: 'rocky',
      name: 'Rocky Linux / AlmaLinux',
      badge: 'RHEL Binary Clone',
      family: 'Red Hat Downstream',
      pkgManager: 'dnf / rpm',
      pkgFormat: '.rpm',
      useCase: 'Drop-in 1:1 bug-for-bug free binary replacement for RHEL servers',
      initSystem: 'systemd',
      releaseCadence: 'Direct RHEL tracking',
      color: 'border-emerald-500/40 bg-emerald-950/20 text-emerald-300'
    },
    {
      id: 'alpine',
      name: 'Alpine Linux',
      badge: 'Lightweight Container King',
      family: 'Independent (musl + BusyBox)',
      pkgManager: 'apk',
      pkgFormat: '.apk',
      useCase: 'Ultra-small Docker containers (~5MB footprint), embedded edge devices',
      initSystem: 'OpenRC',
      releaseCadence: 'Rolling / 6 months',
      color: 'border-cyan-500/40 bg-cyan-950/20 text-cyan-300'
    },
    {
      id: 'arch',
      name: 'Arch Linux',
      badge: 'Bleeding-Edge Rolling',
      family: 'Independent (KISS)',
      pkgManager: 'pacman',
      pkgFormat: '.pkg.tar.zst & AUR',
      useCase: 'Power users, DIY customized systems, SteamOS 3.0 (Steam Deck)',
      initSystem: 'systemd',
      releaseCadence: 'Continuous Rolling Release',
      color: 'border-indigo-500/40 bg-indigo-950/20 text-indigo-300'
    }
  ];

  const activeDistro = distros.find(d => d.id === selectedDistroId) || distros[0];

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between p-4 sm:p-6 select-none overflow-y-auto lb-panel-scroll">
      {/* Top Banner */}
      <div className="w-full flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <GitBranch size={16} className="text-primary-400" />
          <span className="text-xs font-mono uppercase tracking-wider text-gray-400">
            Distribution Family Tree & Ecosystem
          </span>
        </div>
        <span className="text-xs text-primary-400 font-semibold">
          7 Major Distributions
        </span>
      </div>

      {/* Visual Family Tree Grid */}
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        {/* Branch 1: Debian Family */}
        <div className="p-4 rounded-2xl bg-gray-900/60 border border-rose-500/30 flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-rose-500" />
            Debian Family (.deb / apt)
          </div>
          <div className="space-y-2 mt-1">
            {distros.filter(d => ['debian', 'ubuntu'].includes(d.id)).map(d => (
              <button
                key={d.id}
                onClick={() => setSelectedDistroId(d.id)}
                className={`
                  w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between
                  ${selectedDistroId === d.id
                    ? 'bg-rose-950/60 border-rose-400 shadow-md text-white'
                    : 'bg-black/40 border-gray-800 text-gray-300 hover:border-gray-700'
                  }
                `}
              >
                <div>
                  <h5 className="text-xs font-bold text-white">{d.name}</h5>
                  <span className="text-[10px] text-gray-400">{d.badge}</span>
                </div>
                <span className="text-[10px] font-mono text-rose-300 bg-rose-500/10 px-2 py-0.5 rounded">
                  {d.pkgManager}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Branch 2: Red Hat Family */}
        <div className="p-4 rounded-2xl bg-gray-900/60 border border-blue-500/30 flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-blue-400 font-bold text-xs uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            Red Hat Family (.rpm / dnf)
          </div>
          <div className="space-y-2 mt-1">
            {distros.filter(d => ['fedora', 'rhel', 'rocky'].includes(d.id)).map(d => (
              <button
                key={d.id}
                onClick={() => setSelectedDistroId(d.id)}
                className={`
                  w-full text-left p-2.5 rounded-xl border transition-all flex items-center justify-between
                  ${selectedDistroId === d.id
                    ? 'bg-blue-950/60 border-blue-400 shadow-md text-white'
                    : 'bg-black/40 border-gray-800 text-gray-300 hover:border-gray-700'
                  }
                `}
              >
                <div>
                  <h5 className="text-xs font-bold text-white">{d.name}</h5>
                  <span className="text-[10px] text-gray-400">{d.badge}</span>
                </div>
                <span className="text-[10px] font-mono text-blue-300 bg-blue-500/10 px-2 py-0.5 rounded">
                  {d.pkgManager}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Branch 3: Independent Modern */}
        <div className="p-4 rounded-2xl bg-gray-900/60 border border-cyan-500/30 flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-cyan-500" />
            Independent & Cloud Native
          </div>
          <div className="space-y-2 mt-1">
            {distros.filter(d => ['alpine', 'arch'].includes(d.id)).map(d => (
              <button
                key={d.id}
                onClick={() => setSelectedDistroId(d.id)}
                className={`
                  w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between
                  ${selectedDistroId === d.id
                    ? 'bg-cyan-950/60 border-cyan-400 shadow-md text-white'
                    : 'bg-black/40 border-gray-800 text-gray-300 hover:border-gray-700'
                  }
                `}
              >
                <div>
                  <h5 className="text-xs font-bold text-white">{d.name}</h5>
                  <span className="text-[10px] text-gray-400">{d.badge}</span>
                </div>
                <span className="text-[10px] font-mono text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded">
                  {d.pkgManager}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Selected Distribution Detail Inspector Card */}
      <div className="w-full max-w-4xl p-5 sm:p-6 rounded-3xl bg-gray-900/90 border-2 border-primary-500/40 shadow-2xl space-y-4 text-left animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-800 pb-3">
          <div>
            <span className="text-[10px] uppercase font-bold text-primary-400 tracking-wider">
              {activeDistro.family}
            </span>
            <h3 className="text-lg font-bold text-white">
              {activeDistro.name}
            </h3>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-primary-600/20 text-primary-300 border border-primary-500/30">
            {activeDistro.badge}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-black/40 rounded-xl border border-gray-800">
            <span className="text-[10px] uppercase text-gray-400 block font-semibold">Package Manager</span>
            <strong className="text-cyan-300 font-mono text-sm">{activeDistro.pkgManager}</strong>
          </div>
          <div className="p-3 bg-black/40 rounded-xl border border-gray-800">
            <span className="text-[10px] uppercase text-gray-400 block font-semibold">Binary Format</span>
            <strong className="text-white font-mono text-sm">{activeDistro.pkgFormat}</strong>
          </div>
          <div className="p-3 bg-black/40 rounded-xl border border-gray-800">
            <span className="text-[10px] uppercase text-gray-400 block font-semibold">Init Daemon</span>
            <strong className="text-purple-300 font-mono text-sm">{activeDistro.initSystem}</strong>
          </div>
          <div className="p-3 bg-black/40 rounded-xl border border-gray-800">
            <span className="text-[10px] uppercase text-gray-400 block font-semibold">Release Cadence</span>
            <strong className="text-amber-300 text-xs block mt-0.5">{activeDistro.releaseCadence}</strong>
          </div>
        </div>

        <div className="p-3.5 bg-gray-950/60 rounded-xl border border-gray-800 text-xs text-gray-300">
          <strong className="text-emerald-400 block mb-1">Common Production Use Case:</strong>
          {activeDistro.useCase}
        </div>
      </div>
    </div>
  );
}
