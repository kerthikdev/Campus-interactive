import React from 'react';
import { X, Layers, Info, Wrench, Sparkles, Terminal, CheckCircle2 } from 'lucide-react';
import { ComponentDetail } from '../../data/linuxBasics/types';

interface ComponentDetailModalProps {
  component: ComponentDetail | null;
  onClose: () => void;
}

export function ComponentDetailModal({ component, onClose }: ComponentDetailModalProps) {
  if (!component) return null;

  const getLayerColor = (layer: string) => {
    switch (layer) {
      case 'hardware':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      case 'kernel':
        return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
      case 'system':
        return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
      case 'user':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
      case 'distro':
        return 'text-purple-400 bg-purple-500/10 border-purple-500/30';
      case 'firmware':
        return 'text-orange-400 bg-orange-500/10 border-orange-500/30';
      default:
        return 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div 
        className="relative w-full max-w-xl bg-gray-900 border border-gray-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-800 bg-gray-950/60">
          <div className="flex items-center gap-3">
            <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border uppercase tracking-wider ${getLayerColor(component.layer)}`}>
              {component.layer}
            </span>
            <h3 className="text-lg font-bold text-gray-100">{component.name}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
            aria-label="Close component details"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm text-gray-300 lb-panel-scroll">
          {/* What it does */}
          <div className="space-y-1.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-primary-400 flex items-center gap-1.5">
              <Info size={14} />
              What It Does
            </h4>
            <p className="text-gray-200 leading-relaxed bg-gray-800/40 p-3.5 rounded-xl border border-gray-800">
              {component.whatItDoes}
            </p>
          </div>

          {/* Why it is needed */}
          <div className="space-y-1.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <Layers size={14} />
              Why It Is Needed
            </h4>
            <p className="text-gray-300 leading-relaxed bg-gray-800/40 p-3.5 rounded-xl border border-gray-800">
              {component.whyNeeded}
            </p>
          </div>

          {/* Real world example */}
          <div className="space-y-1.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Sparkles size={14} />
              Real-World Engineering Example
            </h4>
            <p className="text-gray-300 leading-relaxed bg-gray-800/40 p-3.5 rounded-xl border border-gray-800">
              {component.realWorldExample}
            </p>
          </div>

          {/* Key specifications */}
          {component.keySpecs && component.keySpecs.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                <Wrench size={14} />
                Technical Specifications & Architecture
              </h4>
              <ul className="grid grid-cols-1 gap-2">
                {component.keySpecs.map((spec, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-gray-300 bg-gray-800/30 p-2.5 rounded-lg border border-gray-800">
                    <CheckCircle2 size={14} className="text-purple-400 shrink-0 mt-0.5" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Diagnostic command */}
          {component.diagnosticCommand && (
            <div className="space-y-1.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <Terminal size={14} />
                Diagnostic / Inspection Command
              </h4>
              <div className="p-3 bg-black/60 rounded-xl border border-cyan-500/20 font-mono text-xs text-cyan-300">
                <code>$ {component.diagnosticCommand}</code>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-gray-800 bg-gray-950/60 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
}
