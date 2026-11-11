import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldAlert, Clock, AlertTriangle, CheckCircle2, XCircle, Award,
  Flag, ChevronLeft, ChevronRight, Lock, Check, Sparkles, BookOpen,
  RotateCcw, Eye, X, Maximize2, Minimize2, Terminal, AlertCircle
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { module1QuizQuestions, QuizQuestion } from '../../data/module1QuizData';
import { cn } from '../../lib/utils';
import { pushProgressToBackend } from '../../lib/userProgress';

interface Module1QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId?: string;
  onQuizCompleted?: (score: number, total: number) => void;
}

interface StoredAttempt {
  status: 'completed' | 'disqualified';
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  answers: Record<number, number>;
  flagged: number[];
  switchCount: number;
  timeSpentSeconds: number;
  submittedAt: string;
  disqualificationReason?: string;
}

const TOTAL_QUESTIONS = 20;
const EXAM_DURATION_SECONDS = 25 * 60; // 25 minutes
const PASSING_PERCENTAGE = 70; // 14 / 20 required

export function Module1QuizModal({
  isOpen,
  onClose,
  userId = 'default_student',
  onQuizCompleted
}: Module1QuizModalProps) {
  const storageKey = `learnhub_quiz_m1_${userId}`;

  // Check if student has already taken the exam
  const [storedAttempt, setStoredAttempt] = useState<StoredAttempt | null>(() => {
    try {
      const data = localStorage.getItem(storageKey);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  });

  // Exam phase: 'intro' | 'in_progress' | 'review'
  const [examPhase, setExamPhase] = useState<'intro' | 'in_progress' | 'review'>(
    storedAttempt ? 'review' : 'intro'
  );

  // Active exam state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [timeLeft, setTimeLeft] = useState(EXAM_DURATION_SECONDS);
  const [switchCount, setSwitchCount] = useState(0);
  const [warningModal, setWarningModal] = useState<{ open: boolean; count: number } | null>(null);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Synchronize stored attempt when modal opens
  useEffect(() => {
    try {
      const data = localStorage.getItem(storageKey);
      if (data) {
        const parsed = JSON.parse(data);
        setStoredAttempt(parsed);
        setExamPhase('review');
      }
    } catch (e) {
      console.warn('Could not read stored attempt:', e);
    }
  }, [isOpen, storageKey]);

  // Anti-Cheat: Tab / Screen switch detector
  useEffect(() => {
    if (examPhase !== 'in_progress') return;

    let debounceTimeout: NodeJS.Timeout | null = null;

    const handleSwitchViolation = () => {
      if (debounceTimeout) return;
      debounceTimeout = setTimeout(() => {
        debounceTimeout = null;
      }, 800);

      setSwitchCount((prev) => {
        const nextCount = prev + 1;
        if (nextCount === 1) {
          setWarningModal({ open: true, count: 1 });
        } else if (nextCount === 2) {
          setWarningModal({ open: true, count: 2 });
        } else if (nextCount > 2) {
          // Terminate and disqualify immediately!
          handleDisqualify('Exceeded maximum permitted screen switches (3 violations detected).');
        }
        return nextCount;
      });
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        handleSwitchViolation();
      }
    };

    const onWindowBlur = () => {
      handleSwitchViolation();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onWindowBlur);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', onWindowBlur);
      if (debounceTimeout) clearTimeout(debounceTimeout);
    };
  }, [examPhase]);

  // Live Exam Countdown Timer
  useEffect(() => {
    if (examPhase !== 'in_progress') return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinalSubmit(true); // Auto-submit on time expiry
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [examPhase]);

  // Keyboard shortcut blocker
  useEffect(() => {
    if (examPhase !== 'in_progress') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent copy/paste/inspection
      if (
        (e.ctrlKey || e.metaKey) &&
        ['c', 'v', 'x', 'a', 'u', 's', 'p'].includes(e.key.toLowerCase())
      ) {
        e.preventDefault();
      }
      if (e.key === 'F12') {
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [examPhase]);

  // Start exam
  const handleStartExam = () => {
    if (storedAttempt) {
      setExamPhase('review');
      return;
    }
    setExamPhase('in_progress');
    setTimeLeft(EXAM_DURATION_SECONDS);
    setAnswers({});
    setFlagged(new Set());
    setSwitchCount(0);
    setCurrentIndex(0);

    // Try entering fullscreen if supported
    try {
      if (containerRef.current && !document.fullscreenElement) {
        containerRef.current.requestFullscreen?.().catch(() => {});
      }
    } catch {}
  };

  // Disqualification handler
  const handleDisqualify = (reason: string) => {
    const timeSpent = EXAM_DURATION_SECONDS - timeLeft;
    const attempt: StoredAttempt = {
      status: 'disqualified',
      score: 0,
      total: TOTAL_QUESTIONS,
      percentage: 0,
      passed: false,
      answers,
      flagged: Array.from(flagged),
      switchCount: 3,
      timeSpentSeconds: timeSpent,
      submittedAt: new Date().toISOString(),
      disqualificationReason: reason
    };

    try {
      localStorage.setItem(storageKey, JSON.stringify(attempt));
    } catch (e) {
      console.warn('Failed to save quiz disqualification:', e);
    }
    pushProgressToBackend(userId, { quizAttempt: attempt });

    setStoredAttempt(attempt);
    setExamPhase('review');
    setWarningModal(null);
    setShowSubmitConfirm(false);
  };

  // Final Submit Handler
  const handleFinalSubmit = (forcedTimeout: boolean = false) => {
    let score = 0;
    module1QuizQuestions.forEach((q) => {
      if (answers[q.id] === q.correctIndex) {
        score += 1;
      }
    });

    const percentage = Math.round((score / TOTAL_QUESTIONS) * 100);
    const passed = percentage >= PASSING_PERCENTAGE;
    const timeSpent = EXAM_DURATION_SECONDS - timeLeft;

    const attempt: StoredAttempt = {
      status: 'completed',
      score,
      total: TOTAL_QUESTIONS,
      percentage,
      passed,
      answers,
      flagged: Array.from(flagged),
      switchCount,
      timeSpentSeconds: timeSpent,
      submittedAt: new Date().toISOString(),
      disqualificationReason: forcedTimeout ? 'Exam auto-submitted due to time expiration.' : undefined
    };

    try {
      localStorage.setItem(storageKey, JSON.stringify(attempt));
    } catch (e) {
      console.warn('Failed to save quiz attempt:', e);
    }
    pushProgressToBackend(userId, { quizAttempt: attempt });

    setStoredAttempt(attempt);
    setExamPhase('review');
    setShowSubmitConfirm(false);
    setWarningModal(null);

    if (onQuizCompleted) {
      onQuizCompleted(score, TOTAL_QUESTIONS);
    }
  };

  // Format MM:SS
  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const currentQ = module1QuizQuestions[currentIndex];
  const answeredCount = Object.keys(answers).length;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 select-none">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />

      <div
        ref={containerRef}
        onContextMenu={(e) => examPhase === 'in_progress' && e.preventDefault()}
        className={cn(
          "relative bg-white dark:bg-gray-900 shadow-2xl flex flex-col overflow-hidden animate-fade-in border border-gray-200 dark:border-gray-800 transition-all duration-300",
          isFullscreen ? "w-full h-full max-w-none rounded-none" : "w-[96vw] max-w-6xl max-h-[94vh] rounded-2xl sm:rounded-3xl"
        )}
      >
        {/* Top Header */}
        <div className="p-3 sm:p-5 border-b border-gray-100 dark:border-gray-800 flex flex-wrap items-center justify-between gap-2 bg-gray-50/90 dark:bg-gray-900/90 backdrop-blur-md z-10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center justify-center flex-shrink-0 shadow-xs">
              <Award className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-100/60 dark:bg-amber-950/40 px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-900/50">
                  Official Module 1 Exam
                </span>
                <span className="text-gray-300 dark:text-gray-700">·</span>
                <span className="text-xs text-gray-500 font-medium">Single-Attempt Proctored Test</span>
              </div>
              <h3 className="font-extrabold text-gray-900 dark:text-white text-base sm:text-lg leading-tight mt-0.5 truncate">
                Linux User & Group Management Certification Quiz
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            {examPhase === 'in_progress' && (
              <>
                {/* Switch Warning Badge */}
                <div
                  className={cn(
                    "text-xs px-2.5 py-1 rounded-xl font-bold flex items-center gap-1.5 border transition-colors",
                    switchCount === 0 && "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700",
                    switchCount === 1 && "bg-yellow-50 dark:bg-yellow-950/60 text-yellow-700 dark:text-yellow-300 border-yellow-300 dark:border-yellow-700 animate-pulse",
                    switchCount >= 2 && "bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border-red-300 dark:border-red-700 animate-pulse"
                  )}
                  title="Screen switches detected (Max 2 allowed)"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Switches: {switchCount}/2</span>
                </div>

                {/* Live Countdown Timer */}
                <div
                  className={cn(
                    "text-xs sm:text-sm px-3 py-1.5 rounded-xl font-mono font-bold flex items-center gap-1.5 border shadow-xs",
                    timeLeft < 300
                      ? "bg-red-500/10 text-red-600 border-red-300 dark:border-red-800 animate-pulse"
                      : "bg-primary-50 dark:bg-primary-950/60 text-primary-600 dark:text-primary-400 border-primary-200 dark:border-primary-800"
                  )}
                >
                  <Clock className="w-4 h-4" />
                  <span>{formatTimer(timeLeft)}</span>
                </div>
              </>
            )}

            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:bg-gray-800 transition-colors"
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen View"}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {examPhase !== 'in_progress' && (
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:bg-gray-800 transition-colors"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-7 bg-white dark:bg-gray-900">
          {/* PHASE 1: INTRO / INSTRUCTIONS */}
          {examPhase === 'intro' && (
            <div className="max-w-2xl mx-auto space-y-6 py-4 animate-fade-in">
              <div className="text-center space-y-3">
                <div className="w-16 h-16 rounded-3xl bg-amber-500/10 text-amber-500 border border-amber-500/20 mx-auto flex items-center justify-center shadow-md">
                  <Award className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-black text-gray-900 dark:text-white">
                  Module 1 Official Certification Assessment
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 max-w-lg mx-auto leading-relaxed">
                  Test your mastery across all Linux User & Group Management disciplines: account provisioning, <code className="text-xs bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">/etc/passwd</code>, <code className="text-xs bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">/etc/shadow</code>, password aging policies, sudoers delegation, and production incident triage.
                </p>
              </div>

              {/* Exam Parameters Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800">
                  <div className="text-xs text-gray-400 uppercase font-bold tracking-wider">Questions</div>
                  <div className="text-lg font-extrabold text-gray-900 dark:text-white mt-0.5">20 Questions</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800">
                  <div className="text-xs text-gray-400 uppercase font-bold tracking-wider">Duration</div>
                  <div className="text-lg font-extrabold text-gray-900 dark:text-white mt-0.5">25 Minutes</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800">
                  <div className="text-xs text-gray-400 uppercase font-bold tracking-wider">Passing Score</div>
                  <div className="text-lg font-extrabold text-green-600 dark:text-green-400 mt-0.5">70% (14/20)</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800">
                  <div className="text-xs text-gray-400 uppercase font-bold tracking-wider">Attempts</div>
                  <div className="text-lg font-extrabold text-purple-600 dark:text-purple-400 mt-0.5">1 Attempt Only</div>
                </div>
              </div>

              {/* Strict Proctoring Rules Callout */}
              <div className="p-5 rounded-2xl bg-amber-500/10 border-2 border-amber-500/30 text-amber-900 dark:text-amber-200 space-y-3">
                <div className="flex items-center gap-2 font-black text-sm text-amber-800 dark:text-amber-300">
                  <ShieldAlert className="w-5 h-5 flex-shrink-0" />
                  <span>STRICT PROCTORING & INTEGRITY RULES</span>
                </div>
                <ul className="text-xs space-y-2 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                    <span><strong>Single-Attempt Policy:</strong> This exam can only be taken once per student. Once started, your answers are submitted and locked permanently.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                    <span><strong>Screen Switch Detection:</strong> Do NOT navigate away from this exam tab or window. A maximum of <strong>2 screen switches</strong> will trigger warnings. On the <strong>3rd switch</strong>, the system will immediately terminate and disqualify your exam.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                    <span><strong>No Clipboard / Copy-Paste:</strong> Keyboard shortcuts for copy/paste and right-click context menus are disabled inside the test environment.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                    <span><strong>Timer Auto-Submit:</strong> When the 25-minute timer expires, the test automatically saves your current selections and submits.</span>
                  </li>
                </ul>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                <Button variant="ghost" onClick={onClose} className="w-full sm:w-auto">
                  Cancel & Return to Curriculum
                </Button>
                <Button
                  variant="primary"
                  size="lg"
                  onClick={handleStartExam}
                  className="w-full sm:w-auto px-8 bg-amber-600 hover:bg-amber-700 text-white font-black shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  <span>I Understand Rules — Start Official Exam</span>
                </Button>
              </div>
            </div>
          )}

          {/* PHASE 2: IN PROGRESS EXAM */}
          {examPhase === 'in_progress' && (
            <div className="grid lg:grid-cols-4 gap-6 animate-fade-in">
              {/* Left Column: Active Question */}
              <div className="lg:col-span-3 space-y-5">
                {/* Progress bar */}
                <div>
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-1.5 font-medium">
                    <span>Question {currentIndex + 1} of {TOTAL_QUESTIONS}</span>
                    <span>{answeredCount} Answered · {TOTAL_QUESTIONS - answeredCount} Remaining</span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-gray-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-amber-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${((currentIndex + 1) / TOTAL_QUESTIONS) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Question Card */}
                <div className="p-5 sm:p-7 rounded-3xl bg-gray-50/80 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800 space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="info" className="text-[10px] py-0.5 px-2.5 font-bold">
                      {currentQ.topic}
                    </Badge>
                    <button
                      type="button"
                      onClick={() => {
                        setFlagged((prev) => {
                          const next = new Set(prev);
                          next.has(currentQ.id) ? next.delete(currentQ.id) : next.add(currentQ.id);
                          return next;
                        });
                      }}
                      className={cn(
                        "text-xs font-semibold px-2.5 py-1 rounded-xl flex items-center gap-1.5 transition-colors border",
                        flagged.has(currentQ.id)
                          ? "bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700"
                          : "bg-white dark:bg-gray-800 text-gray-500 hover:text-gray-700 border-gray-200 dark:border-gray-700"
                      )}
                    >
                      <Flag className="w-3.5 h-3.5" />
                      <span>{flagged.has(currentQ.id) ? 'Flagged for Review' : 'Flag for Review'}</span>
                    </button>
                  </div>

                  {/* Question Text */}
                  <h3 className="text-base sm:text-lg font-extrabold text-gray-900 dark:text-white leading-relaxed">
                    {currentIndex + 1}. {currentQ.question}
                  </h3>

                  {/* Code Snippet if applicable */}
                  {currentQ.codeSnippet && (
                    <div className="rounded-xl overflow-hidden border border-gray-800 bg-[#0b0f17] shadow-inner text-xs font-mono">
                      <div className="px-3 py-1.5 bg-[#131924] border-b border-gray-800/80 flex items-center justify-between text-gray-400">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#ff5f56]" />
                          <span className="w-2 h-2 rounded-full bg-[#ffbd2e]" />
                          <span className="w-2 h-2 rounded-full bg-[#27c93f]" />
                          <span className="ml-1.5 text-[10px] text-gray-400 font-medium flex items-center gap-1">
                            <Terminal className="w-3 h-3 text-emerald-400" />
                            bash snippet
                          </span>
                        </div>
                      </div>
                      <pre className="p-3.5 text-emerald-300 overflow-x-auto leading-relaxed">
                        {currentQ.codeSnippet}
                      </pre>
                    </div>
                  )}

                  {/* Options */}
                  <div className="space-y-3 pt-1">
                    {currentQ.options.map((option, optIdx) => {
                      const isSelected = answers[currentQ.id] === optIdx;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => {
                            setAnswers((prev) => ({ ...prev, [currentQ.id]: optIdx }));
                          }}
                          className={cn(
                            "w-full flex items-start gap-3.5 p-4 rounded-2xl border text-left transition-all",
                            isSelected
                              ? "bg-amber-500/10 border-amber-500 dark:border-amber-500 text-amber-950 dark:text-amber-100 ring-1 ring-amber-500 font-bold shadow-xs"
                              : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-700"
                          )}
                        >
                          <div
                            className={cn(
                              "w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5 border transition-colors",
                              isSelected
                                ? "bg-amber-500 text-white border-amber-500"
                                : "bg-gray-100 dark:bg-gray-800 text-gray-500 border-gray-300 dark:border-gray-700"
                            )}
                          >
                            {String.fromCharCode(65 + optIdx)}
                          </div>
                          <span className="text-sm leading-relaxed flex-1">{option}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Question Navigation Controls */}
                <div className="flex items-center justify-between gap-3 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                    disabled={currentIndex === 0}
                    className="flex items-center gap-1.5 text-xs sm:text-sm"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </Button>

                  {currentIndex < TOTAL_QUESTIONS - 1 ? (
                    <Button
                      variant="primary"
                      onClick={() => setCurrentIndex((prev) => Math.min(TOTAL_QUESTIONS - 1, prev + 1))}
                      className="flex items-center gap-1.5 text-xs sm:text-sm bg-amber-600 hover:bg-amber-700 text-white font-bold"
                    >
                      Next <ChevronRight className="w-4 h-4" />
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      onClick={() => setShowSubmitConfirm(true)}
                      className="flex items-center gap-1.5 text-xs sm:text-sm bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold shadow-md"
                    >
                      <Check className="w-4 h-4" /> Review & Submit Exam
                    </Button>
                  )}
                </div>
              </div>

              {/* Right Column: Question Matrix Navigator */}
              <div className="space-y-4">
                <div className="p-4 rounded-3xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                      Question Palette
                    </span>
                    <span className="text-xs font-bold text-primary-600 dark:text-primary-400">
                      {answeredCount} / {TOTAL_QUESTIONS}
                    </span>
                  </div>

                  {/* 20-Question Grid */}
                  <div className="grid grid-cols-5 gap-2">
                    {module1QuizQuestions.map((q, idx) => {
                      const isCurrent = idx === currentIndex;
                      const isAnswered = answers[q.id] !== undefined;
                      const isFlagged = flagged.has(q.id);

                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setCurrentIndex(idx)}
                          className={cn(
                            "h-9 rounded-xl text-xs font-bold transition-all relative flex items-center justify-center border",
                            isCurrent && "ring-2 ring-primary-500 ring-offset-1 dark:ring-offset-gray-900 scale-105 z-10",
                            isFlagged
                              ? "bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border-amber-400"
                              : isAnswered
                              ? "bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700 font-extrabold"
                              : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:bg-gray-100"
                          )}
                          title={`Question ${idx + 1}: ${isAnswered ? 'Answered' : 'Unanswered'}${isFlagged ? ' (Flagged)' : ''}`}
                        >
                          {idx + 1}
                          {isFlagged && (
                            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-500 rounded-full" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Legend */}
                  <div className="pt-3 border-t border-gray-200 dark:border-gray-700/60 text-[11px] space-y-1.5 text-gray-500">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded bg-emerald-100 border border-emerald-400" />
                      <span>Answered ({answeredCount})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded bg-amber-100 border border-amber-400" />
                      <span>Flagged for Review ({flagged.size})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded bg-white dark:bg-gray-800 border border-gray-300" />
                      <span>Unanswered ({TOTAL_QUESTIONS - answeredCount})</span>
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setShowSubmitConfirm(true)}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 mt-2"
                  >
                    Finish & Submit Test
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* PHASE 3: OFFICIAL SCORECARD & REVIEW (LOCKED FOR SINGLE ATTEMPT) */}
          {examPhase === 'review' && storedAttempt && (
            <div className="max-w-4xl mx-auto space-y-6 py-2 animate-fade-in">
              {/* Scorecard Hero Banner */}
              <div
                className={cn(
                  "p-6 sm:p-8 rounded-3xl border text-center space-y-4 shadow-xl",
                  storedAttempt.status === 'disqualified'
                    ? "bg-red-500/10 border-red-500/30 text-red-950 dark:text-red-100"
                    : storedAttempt.passed
                    ? "bg-gradient-to-b from-emerald-500/15 via-emerald-500/5 to-transparent border-emerald-500/30 text-emerald-950 dark:text-emerald-100"
                    : "bg-gradient-to-b from-red-500/15 via-red-500/5 to-transparent border-red-500/30 text-red-950 dark:text-red-100"
                )}
              >
                <div className="w-16 h-16 rounded-3xl mx-auto flex items-center justify-center shadow-lg">
                  {storedAttempt.status === 'disqualified' ? (
                    <XCircle className="w-16 h-16 text-red-500" />
                  ) : storedAttempt.passed ? (
                    <CheckCircle2 className="w-16 h-16 text-emerald-500" />
                  ) : (
                    <AlertTriangle className="w-16 h-16 text-amber-500" />
                  )}
                </div>

                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-2 bg-white/60 dark:bg-gray-800/60 border border-current">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Single-Attempt Official Result Locked</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">
                    {storedAttempt.status === 'disqualified'
                      ? 'Exam Terminated & Disqualified'
                      : storedAttempt.passed
                      ? 'Congratulations! You Passed Module 1'
                      : 'Certification Exam Not Passed'}
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-300 max-w-lg mx-auto mt-1 leading-relaxed">
                    {storedAttempt.status === 'disqualified'
                      ? storedAttempt.disqualificationReason || 'Disqualified due to exceeding screen switch limits.'
                      : storedAttempt.passed
                      ? `Mastery demonstrated with ${storedAttempt.percentage}%. Your Linux User & Group Administration badge has been certified.`
                      : `You achieved ${storedAttempt.percentage}%, which is below the 70% passing threshold (14/20). Review your question analysis below.`}
                  </p>
                </div>

                {/* Score Stats Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto pt-2">
                  <div className="p-3 bg-white/80 dark:bg-gray-800/80 rounded-2xl border border-gray-200 dark:border-gray-700">
                    <div className="text-[10px] uppercase font-bold text-gray-500">Score</div>
                    <div className="text-xl font-black text-gray-900 dark:text-white">
                      {storedAttempt.score} / {storedAttempt.total}
                    </div>
                  </div>
                  <div className="p-3 bg-white/80 dark:bg-gray-800/80 rounded-2xl border border-gray-200 dark:border-gray-700">
                    <div className="text-[10px] uppercase font-bold text-gray-500">Percentage</div>
                    <div className={cn("text-xl font-black", storedAttempt.passed ? "text-emerald-600" : "text-red-500")}>
                      {storedAttempt.percentage}%
                    </div>
                  </div>
                  <div className="p-3 bg-white/80 dark:bg-gray-800/80 rounded-2xl border border-gray-200 dark:border-gray-700">
                    <div className="text-[10px] uppercase font-bold text-gray-500">Time Spent</div>
                    <div className="text-xl font-black text-gray-900 dark:text-white">
                      {formatTimer(storedAttempt.timeSpentSeconds)}
                    </div>
                  </div>
                  <div className="p-3 bg-white/80 dark:bg-gray-800/80 rounded-2xl border border-gray-200 dark:border-gray-700">
                    <div className="text-[10px] uppercase font-bold text-gray-500">Screen Switches</div>
                    <div className={cn("text-xl font-black", storedAttempt.switchCount > 2 ? "text-red-500" : "text-gray-900 dark:text-white")}>
                      {storedAttempt.switchCount}
                    </div>
                  </div>
                </div>
              </div>

              {/* Single-Attempt Policy Lock Alert */}
              <div className="p-4 rounded-2xl bg-gray-100 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 text-xs text-gray-600 dark:text-gray-300 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-purple-600 flex-shrink-0" />
                  <span>
                    <strong>Strict Single-Attempt Policy:</strong> This examination cannot be retaken. Your submission record timestamped at {new Date(storedAttempt.submittedAt).toLocaleString()} is permanently recorded on your student transcript.
                  </span>
                </div>
                <Button variant="outline" size="sm" onClick={onClose} className="flex-shrink-0 text-xs">
                  Close Review
                </Button>
              </div>

              {/* In-depth 20 Question Answer Breakdown */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-gray-900 dark:text-white text-base flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-primary-600" />
                    <span>In-Depth Question Analysis & DevOps Explanations (20 Questions)</span>
                  </h3>
                  <span className="text-xs text-gray-500">
                    Review correct answers & command insights
                  </span>
                </div>

                <div className="space-y-4">
                  {module1QuizQuestions.map((q, idx) => {
                    const studentAns = storedAttempt.answers[q.id];
                    const isCorrect = studentAns === q.correctIndex;
                    const isUnanswered = studentAns === undefined;

                    return (
                      <div
                        key={q.id}
                        className={cn(
                          "p-5 rounded-2xl border transition-all space-y-3",
                          isCorrect
                            ? "bg-white dark:bg-gray-900 border-emerald-200 dark:border-emerald-800/60"
                            : "bg-white dark:bg-gray-900 border-red-200 dark:border-red-800/60"
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 text-white",
                                isCorrect ? "bg-emerald-600" : "bg-red-500"
                              )}
                            >
                              {idx + 1}
                            </span>
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                              {q.topic}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {isCorrect ? (
                              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                <Check className="w-3.5 h-3.5" /> Correct (+1)
                              </span>
                            ) : (
                              <span className="text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/60 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                <X className="w-3.5 h-3.5" /> {isUnanswered ? 'Unanswered (0)' : 'Incorrect (0)'}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Question title */}
                        <p className="font-bold text-gray-900 dark:text-white text-sm">
                          {q.question}
                        </p>

                        {/* Code Snippet if applicable */}
                        {q.codeSnippet && (
                          <div className="p-3 rounded-xl bg-gray-950 text-gray-200 font-mono text-xs border border-gray-800">
                            <code>{q.codeSnippet}</code>
                          </div>
                        )}

                        {/* Options summary */}
                        <div className="grid sm:grid-cols-2 gap-2 text-xs">
                          {q.options.map((opt, optIdx) => {
                            const isSelected = studentAns === optIdx;
                            const isCorrectOpt = q.correctIndex === optIdx;

                            return (
                              <div
                                key={optIdx}
                                className={cn(
                                  "p-2.5 rounded-xl border flex items-start gap-2",
                                  isCorrectOpt && "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 font-semibold",
                                  isSelected && !isCorrectOpt && "bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-800 text-red-900 dark:text-red-200",
                                  !isSelected && !isCorrectOpt && "bg-gray-50 dark:bg-gray-800/40 border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400"
                                )}
                              >
                                <span className="font-mono font-bold">{String.fromCharCode(65 + optIdx)}.</span>
                                <span className="flex-1">{opt}</span>
                                {isCorrectOpt && <Check className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />}
                                {isSelected && !isCorrectOpt && <X className="w-3.5 h-3.5 text-red-500 flex-shrink-0 mt-0.5" />}
                              </div>
                            );
                          })}
                        </div>

                        {/* DevOps Explanation */}
                        <div className="p-3 rounded-xl bg-primary-50/60 dark:bg-primary-950/30 border border-primary-100 dark:border-primary-900/50 text-xs text-gray-800 dark:text-gray-200 leading-relaxed">
                          <strong>DevOps Key Insight:</strong> {q.explanation}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50 dark:bg-gray-900 z-10">
          <div className="text-xs text-gray-500 font-medium">
            {examPhase === 'in_progress' ? (
              <span className="flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                <span>Anti-cheat active: Do not leave exam window</span>
              </span>
            ) : (
              <span>Module 1 Linux System Administration · 20 Questions</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {examPhase === 'in_progress' ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setShowSubmitConfirm(true)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
              >
                Submit Exam
              </Button>
            ) : (
              <Button variant="primary" size="sm" onClick={onClose}>
                Close
              </Button>
            )}
          </div>
        </div>

        {/* PROCTOR WARNING DIALOG: 1 or 2 SCREEN SWITCHES */}
        {warningModal && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/85 backdrop-blur-md" />
            <div className="relative bg-white dark:bg-gray-900 rounded-3xl p-6 sm:p-7 max-w-md w-full border-2 border-red-500 shadow-2xl animate-bounce-short text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-red-500/15 text-red-600 mx-auto flex items-center justify-center animate-pulse">
                <AlertTriangle className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <span className="text-xs font-black uppercase tracking-wider text-red-600 bg-red-100 dark:bg-red-950/80 px-2.5 py-0.5 rounded-full border border-red-300">
                  Proctor Warning {warningModal.count} of 2
                </span>
                <h3 className="text-xl font-black text-gray-900 dark:text-white">
                  Screen Switch Detected!
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                  {warningModal.count === 1 ? (
                    <>
                      You navigated away from the proctored exam screen. <strong>You are permitted only 2 screen switches.</strong> A third screen switch will automatically terminate and disqualify your test!
                    </>
                  ) : (
                    <>
                      <strong className="text-red-600">FINAL WARNING!</strong> You have switched screens <strong>2 times</strong>. Any further tab or window switch will <strong>immediately terminate, lock, and disqualify</strong> your exam.
                    </>
                  )}
                </p>
              </div>

              <Button
                variant="primary"
                onClick={() => setWarningModal(null)}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-2.5 text-xs sm:text-sm shadow-md"
              >
                I Understand — Resume Exam Immediately
              </Button>
            </div>
          </div>
        )}

        {/* SUBMISSION CONFIRMATION MODAL */}
        {showSubmitConfirm && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setShowSubmitConfirm(false)} />
            <div className="relative bg-white dark:bg-gray-900 rounded-3xl p-6 sm:p-7 max-w-md w-full border border-gray-200 dark:border-gray-800 shadow-2xl space-y-4 text-center">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-600 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>

              <div className="space-y-1">
                <h3 className="text-lg font-black text-gray-900 dark:text-white">
                  Ready to Submit Your Exam?
                </h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Remember: This is a <strong>strict single-attempt test</strong>. Once submitted, your score is final and you cannot retake the test.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 text-xs space-y-1 text-left">
                <div className="flex justify-between">
                  <span className="text-gray-500">Answered Questions:</span>
                  <span className="font-bold text-emerald-600">{answeredCount} of {TOTAL_QUESTIONS}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Unanswered Questions:</span>
                  <span className={cn("font-bold", TOTAL_QUESTIONS - answeredCount > 0 ? "text-amber-500" : "text-gray-700 dark:text-gray-300")}>
                    {TOTAL_QUESTIONS - answeredCount}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Time Remaining:</span>
                  <span className="font-mono font-bold text-gray-700 dark:text-gray-300">{formatTimer(timeLeft)}</span>
                </div>
              </div>

              {TOTAL_QUESTIONS - answeredCount > 0 && (
                <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold">
                  ⚠️ You have {TOTAL_QUESTIONS - answeredCount} unanswered question(s). Unanswered questions count as 0 marks.
                </p>
              )}

              <div className="flex items-center gap-3 pt-2">
                <Button
                  variant="outline"
                  onClick={() => setShowSubmitConfirm(false)}
                  className="flex-1 text-xs"
                >
                  Return to Test
                </Button>
                <Button
                  variant="primary"
                  onClick={() => handleFinalSubmit(false)}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs py-2.5 shadow-md"
                >
                  Confirm & Lock Submission
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

