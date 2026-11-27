import React from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronLeft, 
  ChevronRight, 
  FastForward,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { AnimationStep } from '../../data/linuxBasics/types';

interface PlaybackControlsProps {
  currentStepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onPrevStep: () => void;
  onNextStep: () => void;
  onReplay: () => void;
  onSelectStepIndex: (index: number) => void;
  playbackSpeed: number;
  onChangeSpeed: (speed: number) => void;
  steps: AnimationStep[];
}

export function PlaybackControls({
  currentStepIndex,
  totalSteps,
  isPlaying,
  onTogglePlay,
  onPrevStep,
  onNextStep,
  onReplay,
  onSelectStepIndex,
  playbackSpeed,
  onChangeSpeed,
  steps
}: PlaybackControlsProps) {
  const currentStep = steps[currentStepIndex];
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === totalSteps - 1;

  const speeds = [1, 1.5, 2];

  const cycleSpeed = () => {
    const currentIndex = speeds.indexOf(playbackSpeed);
    const nextIndex = (currentIndex + 1) % speeds.length;
    onChangeSpeed(speeds[nextIndex]);
  };

  return (
    <div className="border-t border-gray-800 bg-gray-950/90 backdrop-blur-md px-4 sm:px-6 py-3 shrink-0 flex flex-col gap-2">
      {/* Top Row: Playback Buttons & Current Step Title */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Previous, Play/Pause, Next, Replay */}
        <div className="flex items-center gap-2">
          {/* Previous Step */}
          <button
            onClick={onPrevStep}
            disabled={isFirstStep}
            className="p-2 rounded-xl bg-gray-900 border border-gray-800 text-gray-300 hover:text-white hover:bg-gray-800 disabled:opacity-40 disabled:hover:bg-gray-900 disabled:hover:text-gray-300 transition-colors"
            title="Previous Step"
          >
            <ChevronLeft size={16} />
          </button>

          {/* Play / Pause Toggle */}
          <button
            onClick={onTogglePlay}
            className={`
              px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shadow-sm
              ${isPlaying 
                ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-600/20' 
                : 'bg-primary-600 hover:bg-primary-500 text-white shadow-primary-600/20'
              }
            `}
          >
            {isPlaying ? (
              <>
                <Pause size={14} />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play size={14} className="fill-white" />
                <span>{isLastStep ? 'Play Again' : 'Auto Play'}</span>
              </>
            )}
          </button>

          {/* Next Step */}
          <button
            onClick={onNextStep}
            disabled={isLastStep}
            className="p-2 rounded-xl bg-gray-900 border border-gray-800 text-gray-300 hover:text-white hover:bg-gray-800 disabled:opacity-40 disabled:hover:bg-gray-900 disabled:hover:text-gray-300 transition-colors"
            title="Next Step"
          >
            <ChevronRight size={16} />
          </button>

          {/* Replay */}
          <button
            onClick={onReplay}
            className="p-2 rounded-xl bg-gray-900 border border-gray-800 text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
            title="Replay from Step 1"
          >
            <RotateCcw size={15} />
          </button>

          {/* Speed Toggle */}
          <button
            onClick={cycleSpeed}
            className="px-2.5 py-1.5 rounded-xl bg-gray-900 border border-gray-800 text-xs font-mono font-medium text-gray-300 hover:text-white hover:bg-gray-800 transition-colors"
            title="Cycle Playback Speed"
          >
            {playbackSpeed}x
          </button>
        </div>

        {/* Center/Right: Current Step Info */}
        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-gray-400">
            Step {currentStepIndex + 1} of {totalSteps}:
          </span>
          <span className="font-bold text-gray-100 truncate max-w-xs sm:max-w-md">
            {currentStep?.title}
          </span>
        </div>
      </div>

      {/* Bottom Row: Step Pills / Timeline Scrubber */}
      <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-0.5 lb-panel-scroll">
        {steps.map((step, idx) => {
          const isCurrent = idx === currentStepIndex;
          const isPassed = idx < currentStepIndex;

          return (
            <button
              key={step.stepNumber}
              onClick={() => onSelectStepIndex(idx)}
              title={`Step ${step.stepNumber}: ${step.title}`}
              className={`
                h-2 rounded-full transition-all duration-200 shrink-0
                ${isCurrent 
                  ? 'w-8 bg-primary-500 shadow-sm shadow-primary-500/50' 
                  : isPassed 
                    ? 'w-3 bg-emerald-500/80 hover:bg-emerald-400' 
                    : 'w-3 bg-gray-800 hover:bg-gray-700'
                }
              `}
            />
          );
        })}
      </div>
    </div>
  );
}
