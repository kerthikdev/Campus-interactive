import React, { useState } from 'react';
import { 
  Sparkles, 
  Terminal, 
  Layers, 
  AlertTriangle, 
  HelpCircle, 
  ClipboardList, 
  CheckCircle2, 
  XCircle, 
  Copy, 
  Check, 
  BookOpen,
  ChevronDown,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { SubtopicData, AnimationStep, ComponentDetail } from '../../data/linuxBasics/types';

interface ExplanationPanelProps {
  subtopic: SubtopicData;
  currentStep: AnimationStep;
  onOpenComponentModal?: (component: ComponentDetail) => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

type TabType = 'step' | 'mistakes' | 'quiz' | 'assignment';

export function ExplanationPanel({
  subtopic,
  currentStep,
  isOpenMobile = false,
  onCloseMobile
}: ExplanationPanelProps) {
  const [activeTab, setActiveTab] = useState<TabType>('step');
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  // Knowledge check state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submittedQuiz, setSubmittedQuiz] = useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCmd(text);
    setTimeout(() => setCopiedCmd(null), 2000);
  };

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    setSelectedAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
  };

  return (
    <aside 
      className={`
        w-96 shrink-0 bg-gray-950/95 border-l border-gray-800 flex flex-col h-full
        ${isOpenMobile ? 'fixed inset-y-0 right-0 z-50 shadow-2xl' : 'hidden xl:flex'}
      `}
    >
      {/* Top Header & Tab Navigation */}
      <div className="border-b border-gray-800 bg-gray-900/40 p-4 shrink-0">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-primary-400 bg-primary-500/10 px-2 py-0.5 rounded-full border border-primary-500/20">
            Concept & Deep Dive
          </span>
          {isOpenMobile && (
            <button
              onClick={onCloseMobile}
              className="text-xs text-gray-400 hover:text-white p-1"
            >
              Close
            </button>
          )}
        </div>

        {/* 4 Tabs */}
        <div className="grid grid-cols-4 gap-1 bg-gray-950 p-1 rounded-xl border border-gray-800 text-[11px] font-semibold">
          <button
            onClick={() => setActiveTab('step')}
            className={`py-1.5 rounded-lg transition-colors text-center ${
              activeTab === 'step' 
                ? 'bg-primary-600 text-white shadow-sm' 
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Step
          </button>
          <button
            onClick={() => setActiveTab('mistakes')}
            className={`py-1.5 rounded-lg transition-colors text-center ${
              activeTab === 'mistakes' 
                ? 'bg-primary-600 text-white shadow-sm' 
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Mistakes
          </button>
          <button
            onClick={() => setActiveTab('quiz')}
            className={`py-1.5 rounded-lg transition-colors text-center ${
              activeTab === 'quiz' 
                ? 'bg-primary-600 text-white shadow-sm' 
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Quiz
          </button>
          <button
            onClick={() => setActiveTab('assignment')}
            className={`py-1.5 rounded-lg transition-colors text-center ${
              activeTab === 'assignment' 
                ? 'bg-primary-600 text-white shadow-sm' 
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            Lab
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6 text-sm text-gray-300 lb-panel-scroll">
        {/* TAB 1: STEP WALKTHROUGH */}
        {activeTab === 'step' && (
          <div className="space-y-5 animate-fade-in">
            {/* Step Heading */}
            <div>
              {currentStep.badge && (
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20 mb-1.5">
                  {currentStep.badge}
                </span>
              )}
              <h2 className="text-base font-bold text-gray-100 leading-snug">
                {currentStep.title}
              </h2>
              <p className="text-xs text-primary-400/90 font-medium mt-1">
                {currentStep.shortDesc}
              </p>
            </div>

            {/* Concept Explanation */}
            <div className="space-y-1.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                <BookOpen size={14} className="text-primary-400" />
                Concept Explanation
              </h3>
              <p className="text-xs sm:text-[13px] text-gray-200 leading-relaxed bg-gray-900/60 p-3.5 rounded-xl border border-gray-800">
                {currentStep.explanation}
              </p>
            </div>

            {/* Real World Example */}
            <div className="space-y-1.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <Sparkles size={14} />
                Real-World Engineering Example
              </h3>
              <p className="text-xs sm:text-[13px] text-gray-300 leading-relaxed bg-emerald-950/20 p-3.5 rounded-xl border border-emerald-500/20">
                {currentStep.realWorldExample}
              </p>
            </div>

            {/* Technical Details */}
            {currentStep.technicalDetails && currentStep.technicalDetails.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                  <Layers size={14} />
                  Technical Architecture
                </h3>
                <ul className="space-y-2">
                  {currentStep.technicalDetails.map((detail, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-gray-300 bg-gray-900/40 p-2.5 rounded-lg border border-gray-800">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400 shrink-0 mt-1.5" />
                      <span className="leading-relaxed">{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Practical Commands */}
            {currentStep.commands && currentStep.commands.length > 0 && (
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                  <Terminal size={14} />
                  Practical Linux Commands
                </h3>
                {currentStep.commands.map((cmdItem, i) => (
                  <div key={i} className="bg-black/60 rounded-xl border border-cyan-500/20 overflow-hidden text-xs font-mono">
                    <div className="p-2.5 bg-gray-950/70 border-b border-cyan-500/10 flex items-center justify-between text-gray-400 text-[11px]">
                      <span>{cmdItem.explanation}</span>
                      <button
                        onClick={() => handleCopy(cmdItem.cmd)}
                        className="p-1 rounded hover:bg-gray-800 text-gray-300 hover:text-white transition-colors"
                        title="Copy command"
                      >
                        {copiedCmd === cmdItem.cmd ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                      </button>
                    </div>
                    <div className="p-3 text-cyan-300 font-bold overflow-x-auto">
                      <code>$ {cmdItem.cmd}</code>
                    </div>
                    {cmdItem.output && (
                      <div className="p-3 bg-gray-950/90 border-t border-gray-900 text-gray-400 text-[11px] whitespace-pre-wrap font-mono overflow-x-auto">
                        {cmdItem.output}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: COMMON MISTAKES */}
        {activeTab === 'mistakes' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle size={16} className="text-amber-400" />
              <h3 className="text-sm font-bold text-gray-100">
                Common Engineering Pitfalls
              </h3>
            </div>
            <p className="text-xs text-gray-400">
              Crucial misconceptions engineers encounter when learning {subtopic.title}.
            </p>

            <div className="space-y-3 mt-3">
              {subtopic.commonMistakes.map((item, idx) => (
                <div key={idx} className="p-3.5 bg-gray-900/60 rounded-xl border border-gray-800 space-y-2">
                  <div className="flex items-start gap-2">
                    <XCircle size={15} className="text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] uppercase font-bold text-rose-400">Mistake</span>
                      <p className="text-xs font-semibold text-gray-200 mt-0.5">{item.mistake}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 pt-2 border-t border-gray-800/80">
                    <CheckCircle2 size={15} className="text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] uppercase font-bold text-emerald-400">Accurate Concept</span>
                      <p className="text-xs text-gray-300 mt-0.5 leading-relaxed">{item.correction}</p>
                    </div>
                  </div>

                  <p className="text-[11px] text-gray-400 italic pt-1 pl-6">
                    Why this matters: {item.why}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: KNOWLEDGE CHECK */}
        {activeTab === 'quiz' && (
          <div className="space-y-5 animate-fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HelpCircle size={16} className="text-primary-400" />
                <h3 className="text-sm font-bold text-gray-100">
                  Knowledge Check
                </h3>
              </div>
              <span className="text-xs text-gray-400 font-mono">
                {subtopic.knowledgeCheck.length} Questions
              </span>
            </div>

            <div className="space-y-5">
              {subtopic.knowledgeCheck.map((q, qIndex) => {
                const selectedOpt = selectedAnswers[q.id];
                const isAnswered = selectedOpt !== undefined;
                const isCorrect = selectedOpt === q.correctIndex;

                return (
                  <div key={q.id} className="p-4 bg-gray-900/60 rounded-xl border border-gray-800 space-y-3">
                    <div className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-primary-600/30 text-primary-400 font-bold text-[11px] flex items-center justify-center shrink-0">
                        {qIndex + 1}
                      </span>
                      <h4 className="text-xs font-semibold text-gray-100 leading-snug">
                        {q.question}
                      </h4>
                    </div>

                    <div className="space-y-1.5 pl-7">
                      {q.options.map((opt, optIndex) => {
                        const isChosen = selectedOpt === optIndex;
                        let btnStyle = 'bg-gray-800/50 border-gray-700/60 hover:bg-gray-800 text-gray-300';

                        if (isAnswered) {
                          if (optIndex === q.correctIndex) {
                            btnStyle = 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200 font-medium';
                          } else if (isChosen) {
                            btnStyle = 'bg-rose-950/40 border-rose-500/50 text-rose-200';
                          }
                        }

                        return (
                          <button
                            key={optIndex}
                            onClick={() => handleSelectOption(q.id, optIndex)}
                            className={`w-full text-left p-2.5 rounded-lg border text-xs transition-colors flex items-start gap-2 ${btnStyle}`}
                          >
                            <span className="font-mono text-gray-400 text-[11px]">
                              {String.fromCharCode(65 + optIndex)}.
                            </span>
                            <span className="flex-1">{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <div className={`p-3 rounded-lg text-xs leading-relaxed border ${
                        isCorrect 
                          ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300' 
                          : 'bg-amber-950/30 border-amber-500/30 text-amber-300'
                      }`}>
                        <strong>{isCorrect ? 'Correct!' : 'Incorrect.'}</strong> {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: LAB ASSIGNMENT */}
        {activeTab === 'assignment' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center gap-2 mb-1">
              <ClipboardList size={16} className="text-primary-400" />
              <h3 className="text-sm font-bold text-gray-100">
                {subtopic.practicalAssignment.title}
              </h3>
            </div>

            <div className="p-3.5 bg-gray-900/60 rounded-xl border border-gray-800 space-y-2">
              <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">
                Engineering Scenario
              </span>
              <p className="text-xs text-gray-300 leading-relaxed">
                {subtopic.practicalAssignment.scenario}
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-purple-400">
                Actionable Tasks
              </h4>
              <ul className="space-y-2">
                {subtopic.practicalAssignment.tasks.map((task, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs text-gray-300 bg-gray-900/40 p-2.5 rounded-lg border border-gray-800">
                    <span className="w-4 h-4 rounded-full bg-purple-600/30 text-purple-300 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{task}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-3.5 bg-gray-900/60 rounded-xl border border-gray-800 space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">
                Verification Deliverable
              </span>
              <p className="text-xs text-gray-300">
                {subtopic.practicalAssignment.deliverable}
              </p>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
                Expected Primary Verification Command
              </span>
              <div className="p-3 bg-black/60 rounded-xl border border-emerald-500/20 font-mono text-xs text-emerald-300 flex items-center justify-between">
                <code>$ {subtopic.practicalAssignment.expectedCommand}</code>
                <button
                  onClick={() => handleCopy(subtopic.practicalAssignment.expectedCommand)}
                  className="p-1 rounded hover:bg-gray-800 text-gray-400 hover:text-white"
                  title="Copy command"
                >
                  {copiedCmd === subtopic.practicalAssignment.expectedCommand ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-gray-800 bg-gray-950 text-[11px] text-gray-400 flex items-center justify-between">
        <span>DevOps Learning Platform</span>
        <span className="font-mono text-gray-500">Topic 01 · {subtopic.title}</span>
      </div>
    </aside>
  );
}
