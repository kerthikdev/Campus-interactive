import React from 'react';
import { 
  Tv, 
  Cpu, 
  Layers, 
  HardDrive, 
  Keyboard, 
  CircuitBoard, 
  CheckCircle2, 
  Sparkles,
  Info
} from 'lucide-react';
import { AnimationStep } from '../../../data/linuxBasics/types';

interface SceneProps {
  currentStep: AnimationStep;
  currentStepIndex: number;
  onSelectComponent: (componentId: string) => void;
}

export function ComputerBuildScene({
  currentStep,
  currentStepIndex,
  onSelectComponent
}: SceneProps) {
  // Steps:
  // 0: Monitor (step 1)
  // 1: CPU (step 2)
  // 2: RAM (step 3)
  // 3: Storage (step 4)
  // 4: Peripherals (step 5)
  // 5: Motherboard (step 6)
  // 6: Data flow active (step 7)
  // 7: Complete architecture (step 8)

  const showMonitor = currentStepIndex >= 0;
  const showCpu = currentStepIndex >= 1;
  const showRam = currentStepIndex >= 2;
  const showStorage = currentStepIndex >= 3;
  const showPeripherals = currentStepIndex >= 4;
  const showMotherboard = currentStepIndex >= 5;
  const showBusFlow = currentStepIndex >= 6;
  const isComplete = currentStepIndex >= 7;

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-4 sm:p-8 select-none">
      {/* Top Scene Subtitle */}
      <div className="absolute top-4 left-6 z-20 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
        <span className="text-xs font-mono uppercase tracking-wider text-gray-400">
          Hardware Assembly Stage: {currentStepIndex + 1} of 8
        </span>
      </div>

      {/* Motherboard Backplane Container */}
      <div className={`
        relative w-full max-w-3xl min-h-[460px] sm:min-h-[500px] rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-700
        ${showMotherboard 
          ? 'bg-emerald-950/20 border-2 border-emerald-500/40 shadow-2xl shadow-emerald-950/30' 
          : 'bg-gray-900/40 border border-gray-800/80'
        }
      `}>
        {/* Motherboard Label */}
        {showMotherboard && (
          <div className="absolute top-3 left-4 flex items-center gap-2 text-[10px] font-mono text-emerald-400/80 uppercase tracking-widest animate-fade-in">
            <CircuitBoard size={14} />
            <span>Motherboard PCB Interconnect (System Bus Active)</span>
          </div>
        )}

        {/* SVG Connecting Bus Lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="busGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.8" />
            </linearGradient>
          </defs>

          {/* Bus line: CPU to RAM */}
          {showRam && (
            <line 
              x1="50%" y1="45%" x2="25%" y2="45%" 
              stroke="#3b82f6" 
              strokeWidth="2.5" 
              strokeDasharray={showBusFlow ? "6 6" : "none"}
              className={showBusFlow ? "lb-flowing-path" : ""}
            />
          )}

          {/* Bus line: CPU to Storage */}
          {showStorage && (
            <line 
              x1="50%" y1="45%" x2="75%" y2="45%" 
              stroke="#f59e0b" 
              strokeWidth="2.5" 
              strokeDasharray={showBusFlow ? "6 6" : "none"}
              className={showBusFlow ? "lb-flowing-path" : ""}
            />
          )}

          {/* Bus line: CPU to Monitor */}
          {showMonitor && showCpu && (
            <line 
              x1="50%" y1="35%" x2="50%" y2="18%" 
              stroke="#60a5fa" 
              strokeWidth="2.5" 
              strokeDasharray={showBusFlow ? "6 6" : "none"}
              className={showBusFlow ? "lb-flowing-path" : ""}
            />
          )}

          {/* Bus line: Peripherals to CPU */}
          {showPeripherals && (
            <line 
              x1="50%" y1="78%" x2="50%" y2="55%" 
              stroke="#a855f7" 
              strokeWidth="2.5" 
              strokeDasharray={showBusFlow ? "6 6" : "none"}
              className={showBusFlow ? "lb-flowing-path-reverse" : ""}
            />
          )}
        </svg>

        {/* TOP ROW: Monitor */}
        <div className="flex justify-center z-10">
          {showMonitor ? (
            <button
              onClick={() => onSelectComponent('monitor')}
              className={`
                group relative px-6 py-4 rounded-2xl border transition-all duration-300 flex items-center gap-3.5 lb-node-card cursor-pointer
                ${currentStep.activeComponentIds.includes('monitor')
                  ? 'bg-blue-950/70 border-blue-400 shadow-lg shadow-blue-500/20 lb-node-active'
                  : 'bg-gray-900/80 border-gray-700/70 hover:border-blue-500/50'
                }
              `}
            >
              <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/30 group-hover:scale-110 transition-transform">
                <Tv size={24} />
              </div>
              <div className="text-left">
                <span className="text-[10px] uppercase font-bold text-blue-400 tracking-wider">Display Peripheral</span>
                <h4 className="text-sm font-bold text-white">Monitor / Console</h4>
                <span className="text-[11px] text-gray-400">Pixel Framebuffer</span>
              </div>
            </button>
          ) : (
            <div className="h-16 w-48 border border-dashed border-gray-800 rounded-2xl flex items-center justify-center text-xs text-gray-600">
              Empty Display Slot
            </div>
          )}
        </div>

        {/* MIDDLE ROW: RAM | CPU (Center) | Storage */}
        <div className="grid grid-cols-3 gap-4 items-center z-10 my-4">
          {/* Left: RAM */}
          <div className="flex justify-start">
            {showRam ? (
              <button
                onClick={() => onSelectComponent('ram')}
                className={`
                  group w-full max-w-[210px] p-4 rounded-2xl border transition-all duration-300 lb-node-card text-left cursor-pointer
                  ${currentStep.activeComponentIds.includes('ram')
                    ? 'bg-cyan-950/70 border-cyan-400 shadow-lg shadow-cyan-500/20 lb-node-active'
                    : 'bg-gray-900/80 border-gray-700/70 hover:border-cyan-500/50'
                  }
                `}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                    <Layers size={18} />
                  </span>
                  <span className="text-[10px] font-mono text-cyan-400">DDR5</span>
                </div>
                <h4 className="text-sm font-bold text-white">RAM (Memory)</h4>
                <p className="text-[11px] text-gray-400 mt-0.5">Volatile · Nanoseconds</p>
              </button>
            ) : (
              <div className="h-24 w-full max-w-[210px] border border-dashed border-gray-800 rounded-2xl flex items-center justify-center text-xs text-gray-700">
                Awaiting Memory...
              </div>
            )}
          </div>

          {/* Center: CPU */}
          <div className="flex justify-center">
            {showCpu ? (
              <button
                onClick={() => onSelectComponent('cpu')}
                className={`
                  group w-full max-w-[230px] p-5 rounded-2xl border-2 transition-all duration-300 lb-node-card text-center cursor-pointer
                  ${currentStep.activeComponentIds.includes('cpu')
                    ? 'bg-blue-950/80 border-blue-400 shadow-xl shadow-blue-500/30 lb-node-active'
                    : 'bg-gray-900 border-gray-700 hover:border-blue-400'
                  }
                `}
              >
                <div className="mx-auto w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-indigo-500/20 text-blue-400 border border-blue-400/40 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <Cpu size={26} />
                </div>
                <span className="text-[10px] uppercase font-bold text-blue-400 tracking-wider">Instruction Brain</span>
                <h4 className="text-base font-bold text-white">Central Processing Unit</h4>
                <p className="text-[11px] text-gray-400 font-mono mt-0.5">ALU · Registers · Cache</p>
              </button>
            ) : (
              <div className="h-28 w-full max-w-[230px] border border-dashed border-gray-800 rounded-2xl flex items-center justify-center text-xs text-gray-700">
                CPU Socket Empty
              </div>
            )}
          </div>

          {/* Right: Storage */}
          <div className="flex justify-end">
            {showStorage ? (
              <button
                onClick={() => onSelectComponent('storage')}
                className={`
                  group w-full max-w-[210px] p-4 rounded-2xl border transition-all duration-300 lb-node-card text-left cursor-pointer
                  ${currentStep.activeComponentIds.includes('storage')
                    ? 'bg-amber-950/70 border-amber-400 shadow-lg shadow-amber-500/20 lb-node-active'
                    : 'bg-gray-900/80 border-gray-700/70 hover:border-amber-500/50'
                  }
                `}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/30">
                    <HardDrive size={18} />
                  </span>
                  <span className="text-[10px] font-mono text-amber-400">NVMe SSD</span>
                </div>
                <h4 className="text-sm font-bold text-white">Storage (Disk)</h4>
                <p className="text-[11px] text-gray-400 mt-0.5">Persistent · Filesystem</p>
              </button>
            ) : (
              <div className="h-24 w-full max-w-[210px] border border-dashed border-gray-800 rounded-2xl flex items-center justify-center text-xs text-gray-700">
                Awaiting Storage...
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM ROW: Keyboard & Mouse */}
        <div className="flex justify-center z-10">
          {showPeripherals ? (
            <button
              onClick={() => onSelectComponent('peripherals')}
              className={`
                group relative px-6 py-3.5 rounded-2xl border transition-all duration-300 flex items-center gap-3.5 lb-node-card cursor-pointer
                ${currentStep.activeComponentIds.includes('peripherals')
                  ? 'bg-purple-950/70 border-purple-400 shadow-lg shadow-purple-500/20 lb-node-active'
                  : 'bg-gray-900/80 border-gray-700/70 hover:border-purple-500/50'
                }
              `}
            >
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/30 group-hover:scale-110 transition-transform">
                <Keyboard size={20} />
              </div>
              <div className="text-left">
                <span className="text-[10px] uppercase font-bold text-purple-400 tracking-wider">Input Subsystem</span>
                <h4 className="text-sm font-bold text-white">Keyboard & Mouse</h4>
                <span className="text-[11px] text-gray-400">Hardware Interrupts (IRQ)</span>
              </div>
            </button>
          ) : (
            <div className="h-14 w-52 border border-dashed border-gray-800 rounded-2xl flex items-center justify-center text-xs text-gray-700">
              Awaiting Input Devices...
            </div>
          )}
        </div>
      </div>

      {/* Interactive Helper Banner */}
      <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 bg-gray-950/70 px-4 py-2 rounded-full border border-gray-800">
        <Sparkles size={14} className="text-primary-400" />
        <span>Click any hardware component to inspect its architecture and diagnostic commands.</span>
      </div>
    </div>
  );
}
