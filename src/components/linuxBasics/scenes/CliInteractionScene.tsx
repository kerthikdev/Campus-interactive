import React from 'react';
import { 
  Terminal, 
  Check, 
  Sparkles, 
  CornerDownLeft 
} from 'lucide-react';
import { AnimationStep } from '../../../data/linuxBasics/types';

interface SceneProps {
  currentStep: AnimationStep;
  currentStepIndex: number;
  onSelectComponent: (componentId: string) => void;
}

export function CliInteractionScene({
  currentStep,
  currentStepIndex,
  onSelectComponent
}: SceneProps) {
  // Steps:
  // 0: pwd
  // 1: ls -la
  // 2: mkdir project
  // 3: cp file.txt project/
  // 4: cd project

  const terminalHistory = [
    {
      step: 0,
      cmd: 'pwd',
      output: '/home/ubuntu',
      explanation: 'Print working directory'
    },
    {
      step: 1,
      cmd: 'ls -la',
      output: 'total 24\ndrwxr-xr-x 4 ubuntu ubuntu 4096 Nov 22 10:15 .\ndrwxr-xr-x 3 root   root   4096 Oct 18 08:30 ..\n-rw-r--r-- 1 ubuntu ubuntu  890 Nov 22 09:30 file.txt\n-rw------- 1 ubuntu ubuntu 1204 Nov 22 10:00 .bash_history',
      explanation: 'List detailed file directory metadata'
    },
    {
      step: 2,
      cmd: 'mkdir project',
      output: '[Directory "project" created]',
      explanation: 'Create directory in current location'
    },
    {
      step: 3,
      cmd: 'cp file.txt project/',
      output: '[File copied to project/file.txt]',
      explanation: 'Copy file into destination folder'
    },
    {
      step: 4,
      cmd: 'cd project && pwd',
      output: '/home/ubuntu/project',
      explanation: 'Change shell working directory'
    }
  ];

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between p-4 sm:p-6 select-none overflow-y-auto lb-panel-scroll">
      {/* Top Banner */}
      <div className="w-full flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Terminal size={16} className="text-emerald-400" />
          <span className="text-xs font-mono uppercase tracking-wider text-gray-400">
            Interactive Terminal Console (Bash)
          </span>
        </div>
        <span className="text-xs font-mono text-emerald-400 font-bold">
          Command {currentStepIndex + 1} of 5
        </span>
      </div>

      {/* Simulated High-Fidelity Terminal Window */}
      <div className="w-full max-w-2xl my-auto rounded-3xl bg-[#0d1117] border border-gray-800 shadow-2xl overflow-hidden font-mono text-xs text-left">
        {/* Terminal Header */}
        <div className="px-4 py-2.5 bg-[#161b22] border-b border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-rose-500/80" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
            <span className="text-xs font-semibold text-gray-300 ml-2">ubuntu@cloud-server: ~ (bash)</span>
          </div>
          <span className="text-[10px] text-gray-500">/dev/pts/0</span>
        </div>

        {/* Terminal Body */}
        <div className="p-5 space-y-4 min-h-[300px]">
          {terminalHistory.map((item) => {
            const isVisible = item.step <= currentStepIndex;
            const isCurrent = item.step === currentStepIndex;

            if (!isVisible) return null;

            return (
              <div key={item.step} className="space-y-1.5 animate-fade-in">
                {/* Command Line Prompt */}
                <div className="flex items-center gap-2 text-gray-300">
                  <span className="text-emerald-400 font-bold">ubuntu@server:~$</span>
                  <span className="text-white font-bold">{item.cmd}</span>
                  {isCurrent && <span className="w-2 h-4 bg-emerald-400 animate-pulse ml-0.5" />}
                </div>

                {/* Command Output */}
                <div className="text-gray-400 pl-4 whitespace-pre-wrap text-[11px] leading-relaxed">
                  {item.output}
                </div>
              </div>
            );
          })}
        </div>

        {/* Terminal Status Footer */}
        <div className="px-4 py-2 bg-[#161b22] border-t border-gray-800 text-[11px] text-gray-400 flex items-center justify-between">
          <span>Active Command: <strong className="text-white font-mono">{terminalHistory[currentStepIndex]?.cmd}</strong></span>
          <span className="text-emerald-400 font-bold flex items-center gap-1">
            <Check size={12} />
            Exit 0
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 bg-gray-950/70 px-4 py-2 rounded-full border border-gray-800">
        <Sparkles size={14} className="text-primary-400" />
        <span>Notice: `cd` is a shell builtin that alters the shell process\'s internal working directory pointer.</span>
      </div>
    </div>
  );
}
