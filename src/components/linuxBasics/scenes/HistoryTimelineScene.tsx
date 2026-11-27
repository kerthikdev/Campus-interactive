import React from 'react';
import { 
  Clock, 
  Calendar, 
  Sparkles, 
  Terminal, 
  CheckCircle2, 
  ChevronRight,
  ChevronLeft
} from 'lucide-react';
import { AnimationStep } from '../../../data/linuxBasics/types';

interface SceneProps {
  currentStep: AnimationStep;
  currentStepIndex: number;
  onSelectComponent: (componentId: string) => void;
}

export function HistoryTimelineScene({
  currentStep,
  currentStepIndex,
  onSelectComponent
}: SceneProps) {
  const milestones = [
    { year: '1969', label: 'UNIX Begins', desc: 'Bell Labs PDP-7' },
    { year: '1970s', label: 'POSIX & C', desc: 'Portability revolution' },
    { year: '1983', label: 'GNU Project', desc: 'Richard Stallman' },
    { year: '1991', label: 'Linux Kernel', desc: 'Linus Torvalds v0.01' },
    { year: '1990s', label: 'Distros Emerge', desc: 'Debian, Slackware, RHEL' },
    { year: '2000s', label: 'Enterprise & Web', desc: 'LAMP stack & Google' },
    { year: '2010s', label: 'Cloud & Containers', desc: 'Docker & Kubernetes' },
    { year: 'Today', label: 'Powers the World', desc: 'Supercomputers & AI' }
  ];

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between p-4 sm:p-8 select-none">
      {/* Title */}
      <div className="w-full flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar size={16} className="text-primary-400" />
          <span className="text-xs font-mono uppercase tracking-wider text-gray-400">
            Chronological Evolution (1969 — Today)
          </span>
        </div>
        <span className="text-xs font-bold text-primary-400">
          Milestone {currentStepIndex + 1} of 8
        </span>
      </div>

      {/* Main Center Feature Card for Current Milestone */}
      <div className="my-auto w-full max-w-2xl bg-gray-900/90 border-2 border-primary-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-primary-950/40 text-left space-y-4 animate-fade-in">
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-primary-600/20 text-primary-300 border border-primary-500/30">
            {milestones[currentStepIndex]?.year}
          </span>
          <span className="text-xs font-semibold text-gray-400">
            Historical Turning Point #{currentStepIndex + 1}
          </span>
        </div>

        <div>
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            {currentStep.title}
          </h3>
          <p className="text-sm text-primary-400 font-medium mt-1">
            {currentStep.shortDesc}
          </p>
        </div>

        <p className="text-xs sm:text-sm text-gray-300 leading-relaxed bg-black/40 p-4 rounded-2xl border border-gray-800">
          {currentStep.explanation}
        </p>

        {/* Real world historical impact */}
        <div className="flex items-start gap-2.5 bg-emerald-950/20 border border-emerald-500/20 p-3.5 rounded-xl text-xs text-emerald-300">
          <Sparkles size={16} className="shrink-0 mt-0.5 text-emerald-400" />
          <div>
            <strong>Modern Significance:</strong> {currentStep.realWorldExample}
          </div>
        </div>
      </div>

      {/* Horizontal Interactive Timeline Track */}
      <div className="w-full max-w-3xl mt-4">
        {/* Track Line */}
        <div className="relative flex items-center justify-between py-2">
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-gray-800 rounded-full z-0" />
          <div 
            className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-blue-500 to-emerald-400 rounded-full z-0 transition-all duration-500"
            style={{ width: `${(currentStepIndex / (milestones.length - 1)) * 100}%` }}
          />

          {/* Milestone Nodes */}
          {milestones.map((m, idx) => {
            const isCurrent = idx === currentStepIndex;
            const isPassed = idx < currentStepIndex;

            return (
              <div 
                key={m.year}
                className="relative z-10 flex flex-col items-center cursor-pointer group"
              >
                <div className={`
                  w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-mono text-[10px] sm:text-xs font-bold transition-all duration-300
                  ${isCurrent
                    ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/50 scale-125 ring-4 ring-primary-500/20'
                    : isPassed
                      ? 'bg-emerald-500 text-black'
                      : 'bg-gray-800 text-gray-400 group-hover:bg-gray-700 group-hover:text-gray-200'
                  }
                `}>
                  {idx + 1}
                </div>
                <span className={`text-[10px] sm:text-[11px] font-mono mt-1.5 font-bold ${isCurrent ? 'text-primary-400' : 'text-gray-400'}`}>
                  {m.year}
                </span>
                <span className="text-[9px] text-gray-500 hidden md:block text-center max-w-[70px] truncate">
                  {m.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
