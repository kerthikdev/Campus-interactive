import React, { useState } from 'react';
import { 
  AppWindow, 
  Folder, 
  FileText, 
  MousePointer, 
  Copy, 
  Check, 
  Sparkles,
  Info 
} from 'lucide-react';
import { AnimationStep } from '../../../data/linuxBasics/types';

interface SceneProps {
  currentStep: AnimationStep;
  currentStepIndex: number;
  onSelectComponent: (componentId: string) => void;
}

export function GuiInteractionScene({
  currentStep,
  currentStepIndex,
  onSelectComponent
}: SceneProps) {
  // Steps:
  // 0: Desktop Display & Window Manager
  // 1: User clicks to open folder
  // 2: User copies file
  // 3: The scaling limit of GUI

  const isOpenFolder = currentStepIndex >= 1;
  const isCopied = currentStepIndex >= 2;
  const isLimit = currentStepIndex >= 3;

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between p-4 sm:p-6 select-none overflow-y-auto lb-panel-scroll">
      {/* Top Banner */}
      <div className="w-full flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <AppWindow size={16} className="text-primary-400" />
          <span className="text-xs font-mono uppercase tracking-wider text-gray-400">
            Graphical User Interface (GUI) Desktop
          </span>
        </div>
        <span className="text-xs text-primary-400 font-semibold">
          Stage {currentStepIndex + 1} of 4
        </span>
      </div>

      {/* Simulated Desktop Window */}
      <div className="w-full max-w-2xl my-auto rounded-3xl bg-slate-900/90 border border-slate-700/80 shadow-2xl overflow-hidden flex flex-col">
        {/* Window Title Bar */}
        <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-rose-500/80" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
            <span className="text-xs font-semibold text-gray-300 ml-2">Files — /home/ubuntu</span>
          </div>
          <span className="text-[10px] font-mono text-gray-500">Wayland / GNOME Shell</span>
        </div>

        {/* Window Main Canvas */}
        <div className="p-6 min-h-[260px] bg-slate-900/60 flex flex-col justify-between">
          {/* File Icons Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
            {/* Folder 1: Documents */}
            <div className={`
              p-3 rounded-2xl border transition-all flex flex-col items-center text-center cursor-pointer
              ${isOpenFolder
                ? 'bg-blue-950/60 border-blue-400 text-white shadow-md'
                : 'bg-slate-800/40 border-slate-700/60 hover:bg-slate-800'
              }
            `}>
              <Folder size={36} className="text-blue-400 mb-1" />
              <span className="text-xs font-semibold">Documents</span>
              <span className="text-[10px] text-gray-400">{isOpenFolder ? 'Opened' : 'Folder'}</span>
            </div>

            {/* Folder 2: Project */}
            <div className={`
              p-3 rounded-2xl border transition-all flex flex-col items-center text-center cursor-pointer
              ${isCopied
                ? 'bg-emerald-950/60 border-emerald-400 text-white shadow-md'
                : 'bg-slate-800/40 border-slate-700/60 hover:bg-slate-800'
              }
            `}>
              <Folder size={36} className="text-emerald-400 mb-1" />
              <span className="text-xs font-semibold">Project</span>
              <span className="text-[10px] text-gray-400">{isCopied ? 'Destination' : 'Folder'}</span>
            </div>

            {/* File: report.txt */}
            <div className={`
              p-3 rounded-2xl border transition-all flex flex-col items-center text-center cursor-pointer
              ${isCopied
                ? 'bg-amber-950/60 border-amber-400 text-white shadow-md'
                : 'bg-slate-800/40 border-slate-700/60 hover:bg-slate-800'
              }
            `}>
              <FileText size={36} className="text-amber-400 mb-1" />
              <span className="text-xs font-semibold">report.txt</span>
              <span className="text-[10px] text-gray-400">{isCopied ? 'Copied' : '890 Bytes'}</span>
            </div>

            {/* Simulated 10,000 files icon for Step 3 */}
            {isLimit && (
              <div className="p-3 rounded-2xl border border-rose-500/60 bg-rose-950/40 flex flex-col items-center text-center animate-pulse">
                <span className="text-lg font-bold text-rose-400">10,000+</span>
                <span className="text-xs font-semibold text-rose-200">Files</span>
                <span className="text-[10px] text-rose-300">Manual Limit</span>
              </div>
            )}
          </div>

          {/* Bottom System Call Status */}
          <div className="mt-4 p-3 rounded-xl bg-black/60 border border-slate-800 text-xs font-mono text-gray-300 flex items-center justify-between">
            <span className="text-gray-400">Underlying OS Subsystem:</span>
            <span className="text-cyan-300 font-semibold">
              {isOpenFolder ? 'syscall openat() & getdents64()' : isCopied ? 'syscall copy_file_range()' : 'Idle Wayland compositor'}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 bg-gray-950/70 px-4 py-2 rounded-full border border-gray-800">
        <Sparkles size={14} className="text-primary-400" />
        <span>GUI buttons are convenient wrappers that make the exact same system calls as terminal commands.</span>
      </div>
    </div>
  );
}
