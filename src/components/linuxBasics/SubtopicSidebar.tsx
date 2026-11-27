import React from 'react';
import { 
  CheckCircle2, 
  Circle, 
  BookOpen, 
  ChevronRight, 
  Award,
  Layers,
  Clock,
  Terminal,
  Cpu
} from 'lucide-react';
import { SubtopicData } from '../../data/linuxBasics/types';

interface SubtopicSidebarProps {
  subtopics: SubtopicData[];
  activeSubtopicId: string;
  onSelectSubtopic: (id: string) => void;
  completedSubtopicIds: Set<string>;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export function SubtopicSidebar({
  subtopics,
  activeSubtopicId,
  onSelectSubtopic,
  completedSubtopicIds,
  isOpenMobile = false,
  onCloseMobile
}: SubtopicSidebarProps) {
  const completedCount = completedSubtopicIds.size;
  const totalCount = subtopics.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  const getSubtopicIcon = (index: number) => {
    switch (index) {
      case 0: return Cpu;
      case 1: return Clock;
      case 2: return Layers;
      case 3: return Layers;
      case 4: return Terminal;
      case 5: return Award;
      default: return BookOpen;
    }
  };

  return (
    <aside 
      className={`
        w-80 shrink-0 bg-gray-950/95 border-r border-gray-800 flex flex-col h-full
        ${isOpenMobile ? 'fixed inset-y-0 left-0 z-50 shadow-2xl' : 'hidden lg:flex'}
      `}
    >
      {/* Topic 01 Header */}
      <div className="p-5 border-b border-gray-800 bg-gray-900/40">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-primary-600/20 text-primary-400 border border-primary-500/30">
              <Terminal size={16} />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-primary-400">
              DevOps Track · Topic 01
            </span>
          </div>
          {isOpenMobile && (
            <button
              onClick={onCloseMobile}
              className="text-xs text-gray-400 hover:text-white p-1"
            >
              Close
            </button>
          )}
        </div>

        <h2 className="text-base font-bold text-gray-100 leading-tight">
          Linux Basics
        </h2>
        <p className="text-xs text-gray-400 mt-1">
          Interactive Animated Engineering Walkthrough
        </p>

        {/* Progress bar */}
        <div className="mt-4 pt-3 border-t border-gray-800/80">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-1.5">
            <span>Curriculum Progress</span>
            <span className="font-semibold text-gray-200">
              {completedCount} / {totalCount} ({progressPercent}%)
            </span>
          </div>
          <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-blue-500 to-emerald-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Subtopics List */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1.5 lb-panel-scroll" aria-label="Subtopics">
        {subtopics.map((subtopic, index) => {
          const isActive = subtopic.id === activeSubtopicId;
          const isCompleted = completedSubtopicIds.has(subtopic.id);
          const Icon = getSubtopicIcon(index);

          return (
            <button
              key={subtopic.id}
              onClick={() => {
                onSelectSubtopic(subtopic.id);
                onCloseMobile?.();
              }}
              className={`
                w-full text-left p-3.5 rounded-xl transition-all duration-200 flex items-start gap-3 border
                ${isActive 
                  ? 'bg-primary-950/50 border-primary-500/50 shadow-sm text-white' 
                  : 'bg-gray-900/30 border-transparent hover:bg-gray-900/70 hover:border-gray-800 text-gray-300'
                }
              `}
            >
              {/* Checkbox icon */}
              <div className="mt-0.5 shrink-0">
                {isCompleted ? (
                  <CheckCircle2 size={17} className="text-emerald-400" />
                ) : (
                  <Circle size={17} className={isActive ? 'text-primary-400' : 'text-gray-600'} />
                )}
              </div>

              {/* Title & Tagline */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${isActive ? 'text-primary-400' : 'text-gray-500'}`}>
                    Subtopic {subtopic.number}
                  </span>
                  {isCompleted && (
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/10 text-emerald-400 font-medium">
                      Done
                    </span>
                  )}
                </div>
                <h3 className={`text-xs font-semibold mt-0.5 leading-snug line-clamp-1 ${isActive ? 'text-white' : 'text-gray-200'}`}>
                  {subtopic.title}
                </h3>
                <p className="text-[11px] text-gray-400 mt-1 line-clamp-1">
                  {subtopic.scenes.length} interactive scenes
                </p>
              </div>

              {/* Arrow */}
              <ChevronRight 
                size={15} 
                className={`shrink-0 mt-1 transition-transform ${isActive ? 'text-primary-400 translate-x-0.5' : 'text-gray-600'}`} 
              />
            </button>
          );
        })}
      </nav>

      {/* Footer info */}
      <div className="p-4 border-t border-gray-800 bg-gray-950 text-[11px] text-gray-400 flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Interactive Canvas Active
        </span>
        <span className="text-gray-500">6 Subtopics</span>
      </div>
    </aside>
  );
}
