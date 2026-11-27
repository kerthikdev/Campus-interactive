import React from 'react';
import { Layers, Menu, Play, Sparkles, RotateCcw, Maximize2, Minimize2 } from 'lucide-react';
import { SubtopicData, AnimationScene } from '../../data/linuxBasics/types';

interface CanvasHeaderProps {
  subtopic: SubtopicData;
  activeSceneId: string;
  onSelectScene: (sceneId: string) => void;
  onOpenMobileSidebar: () => void;
  onResetScene: () => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export function CanvasHeader({
  subtopic,
  activeSceneId,
  onSelectScene,
  onOpenMobileSidebar,
  onResetScene,
  isFullscreen = false,
  onToggleFullscreen
}: CanvasHeaderProps) {
  return (
    <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-md px-4 sm:px-6 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
      {/* Left: Mobile trigger & Subtopic title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 rounded-lg bg-gray-900 border border-gray-800 text-gray-300 hover:text-white"
          aria-label="Open subtopics menu"
        >
          <Menu size={18} />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-primary-400 bg-primary-500/10 px-2 py-0.5 rounded-full border border-primary-500/20">
              Subtopic {subtopic.number}
            </span>
            <span className="text-xs text-gray-400 hidden sm:inline">·</span>
            <span className="text-xs text-gray-400 truncate hidden sm:inline">
              {subtopic.tagline}
            </span>
          </div>
          <h1 className="text-sm sm:text-base font-bold text-gray-100 truncate mt-0.5">
            {subtopic.title}
          </h1>
        </div>
      </div>

      {/* Center & Right: Animation Scene Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
        <div className="flex items-center bg-gray-900 p-1 rounded-xl border border-gray-800 shrink-0">
          {subtopic.scenes.map(scene => {
            const isActive = scene.id === activeSceneId;
            return (
              <button
                key={scene.id}
                onClick={() => onSelectScene(scene.id)}
                className={`
                  px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 flex items-center gap-1.5 whitespace-nowrap
                  ${isActive
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
                  }
                `}
              >
                <span>Scene {scene.sceneNumber}:</span>
                <span className="font-semibold">{scene.title.split(':')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={onResetScene}
            title="Replay from Step 1"
            className="p-1.5 rounded-lg bg-gray-900 border border-gray-800 text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            <RotateCcw size={15} />
          </button>
          {onToggleFullscreen && (
            <button
              onClick={onToggleFullscreen}
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              className="p-1.5 rounded-lg bg-gray-900 border border-gray-800 text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
            >
              {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
