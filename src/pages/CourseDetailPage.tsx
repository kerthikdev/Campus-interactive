import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Clock, Users, BookOpen, ChevronDown, ChevronRight,
  Play, FileText, Code, CheckCircle, Lock, Star, Award, X,
  Copy, Check, Sparkles, ExternalLink, CheckCircle2, Edit3, Save,
  RotateCcw, ChevronsUpDown, CheckSquare, Layers, Maximize2, Minimize2,
  ChevronLeft, Terminal, Shield, Sparkle, Server, ShieldCheck, Download,
  CheckCheck, Cpu
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Progress } from '../components/ui/Progress';
import { Avatar } from '../components/ui/Avatar';
import { mockCourses, mockEnrollments } from '../data/mockData';
import { module1FullMaterial } from '../data/module1TeachingMaterial';
import { module2FullMaterial } from '../data/module2TeachingMaterial';
import { module3FullMaterial } from '../data/module3TeachingMaterial';
import { module4FullMaterial } from '../data/module4TeachingMaterial';
import { MarkdownViewer } from '../components/ui/MarkdownViewer';
import { Module1QuizModal } from '../components/quiz/Module1QuizModal';
import {
  getUserCompletedLessons,
  saveUserCompletedLessons,
  getUserCustomNotes,
  saveUserCustomNotes,
  fetchUserProgressFromBackend
} from '../lib/userProgress';
import type { Lesson, Module } from '../types';
import { cn } from '../lib/utils';

const lessonTypeIcons = {
  video: <Play className="w-4 h-4 text-primary-600" />,
  pdf: <FileText className="w-4 h-4 text-orange-600" />,
  exercise: <Code className="w-4 h-4 text-green-600" />,
  quiz: <Star className="w-4 h-4 text-yellow-600" />,
};

export function CourseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [openModules, setOpenModules] = useState<Set<string>>(new Set(['m1'])); // Default expand Module 1
  const [activeLesson, setActiveLesson] = useState<{ lesson: Lesson; moduleTitle: string } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const currentUserId = user?.id || user?.email || 'guest';

  // Custom content state per lesson (strictly isolated per student)
  const [customContents, setCustomContents] = useState<Record<string, string>>(() => {
    return getUserCustomNotes(currentUserId);
  });
  const [isEditingContent, setIsEditingContent] = useState(false);
  const [editorText, setEditorText] = useState('');
  const [showModule1MasterModal, setShowModule1MasterModal] = useState(false);
  const [showModule2MasterModal, setShowModule2MasterModal] = useState(false);
  const [showModule3MasterModal, setShowModule3MasterModal] = useState(false);
  const [showModule4MasterModal, setShowModule4MasterModal] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [savedNotification, setSavedNotification] = useState(false);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const handleQuickCopy = (cmd: string, id: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedCmd(id);
    setTimeout(() => setCopiedCmd(null), 2000);
  };

  const course = mockCourses.find(c => c.id === id);
  const [completedLessonIds, setCompletedLessonIds] = useState<Set<string>>(() => {
    return getUserCompletedLessons(currentUserId);
  });

  const isAnyReaderActive = Boolean(
    activeLesson ||
    showModule1MasterModal ||
    showModule2MasterModal ||
    showModule3MasterModal ||
    showModule4MasterModal
  );

  const [isTerminalOpen, setIsTerminalOpen] = useState(false);

  // Synchronize 60/40 Split Screen between reader and Ubuntu terminal
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('learnhub:split-reader', {
        detail: { active: isAnyReaderActive }
      })
    );
    return () => {
      window.dispatchEvent(
        new CustomEvent('learnhub:split-reader', {
          detail: { active: false }
        })
      );
    };
  }, [isAnyReaderActive]);

  // Listen to terminal open/closed status to expand reading view to full page if terminal is closed
  useEffect(() => {
    const handleTerminalStatus = (e: Event) => {
      const customEvent = e as CustomEvent<{ isOpen: boolean }>;
      setIsTerminalOpen(Boolean(customEvent.detail?.isOpen));
    };

    const handleCloseWorkspace = () => {
      setActiveLesson(null);
      setShowModule1MasterModal(false);
      setShowModule2MasterModal(false);
      setShowModule3MasterModal(false);
      setShowModule4MasterModal(false);
      setIsFullscreen(false);
    };

    window.addEventListener('learnhub:terminal-status', handleTerminalStatus);
    window.addEventListener('learnhub:close-workspace', handleCloseWorkspace);
    return () => {
      window.removeEventListener('learnhub:terminal-status', handleTerminalStatus);
      window.removeEventListener('learnhub:close-workspace', handleCloseWorkspace);
    };
  }, []);

  // 60% on the left on desktop (or top half on mobile) when terminal is open, centered when terminal is closed
  const readerModalWidthClass = isFullscreen
    ? "w-full h-full max-w-none rounded-none"
    : isTerminalOpen
    ? "w-full lg:w-[calc(60vw-1.25rem)] xl:w-[calc(60vw-1.25rem)] max-w-none h-[calc(55dvh-3rem)] lg:h-full rounded-2xl sm:rounded-3xl mr-auto"
    : "w-full max-w-4xl xl:max-w-5xl h-[calc(100dvh-1.5rem)] rounded-2xl sm:rounded-3xl mx-auto";

  const readerBodyContentClass = cn(
    "w-full space-y-6",
    !isTerminalOpen && "max-w-4xl mx-auto"
  );

  const readerModalWrapperClass = cn(
    "fixed inset-0 z-50 flex pointer-events-none transition-all duration-300",
    isFullscreen
      ? "items-center justify-center p-0"
      : isTerminalOpen
      ? "pt-11 pb-2 sm:pb-3 px-2 lg:pl-3 lg:pr-0 items-start lg:items-stretch justify-start"
      : "p-2 sm:p-3 items-center justify-center"
  );

  // Re-sync dynamic state whenever logged in user changes
  useEffect(() => {
    if (!currentUserId) return;
    setCompletedLessonIds(getUserCompletedLessons(currentUserId));
    setCustomContents(getUserCustomNotes(currentUserId));

    fetchUserProgressFromBackend(currentUserId).then(data => {
      if (data) {
        if (data.completedLessons?.length) {
          setCompletedLessonIds(new Set(data.completedLessons));
        }
        if (data.customNotes && Object.keys(data.customNotes).length) {
          setCustomContents(data.customNotes);
        }
      }
    });
  }, [currentUserId]);

  if (!course) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500">Course not found.</p>
        <button onClick={() => navigate('/courses')} className="mt-4 text-primary-600 hover:underline">
          ← Back to Courses
        </button>
      </div>
    );
  }

  const enrollment = mockEnrollments.find(e => e.userId === user?.id && e.courseId === id);
  const totalLessons = course.modules.reduce((sum, m) => sum + m.lessons.length, 0);
  const completedLessons = completedLessonIds.size;
  const overallPercentage = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const toggleModule = (mid: string) => {
    setOpenModules(prev => {
      const next = new Set(prev);
      next.has(mid) ? next.delete(mid) : next.add(mid);
      return next;
    });
  };

  const toggleAllModules = () => {
    if (openModules.size === course.modules.length) {
      setOpenModules(new Set());
    } else {
      setOpenModules(new Set(course.modules.map(m => m.id)));
    }
  };

  const handleOpenLesson = (lesson: Lesson, moduleTitle: string) => {
    if (lesson.type === 'quiz' || lesson.id === 'l_1_quiz') {
      setShowQuizModal(true);
      return;
    }
    const content = customContents[lesson.id] !== undefined ? customContents[lesson.id] : (lesson.content || '');
    setEditorText(content);
    setIsEditingContent(false);
    setActiveLesson({ lesson, moduleTitle });
  };

  const handleSaveContent = () => {
    if (!activeLesson) return;
    const lessonId = activeLesson.lesson.id;
    const updated = { ...customContents, [lessonId]: editorText };
    setCustomContents(updated);
    saveUserCustomNotes(currentUserId, updated);
    setSavedNotification(true);
    setTimeout(() => setSavedNotification(false), 2000);
    setIsEditingContent(false);
  };

  const handleResetContent = () => {
    if (!activeLesson) return;
    const lessonId = activeLesson.lesson.id;
    const updated = { ...customContents };
    delete updated[lessonId];
    setCustomContents(updated);
    saveUserCustomNotes(currentUserId, updated);
    setEditorText(activeLesson.lesson.content || '');
    setIsEditingContent(false);
  };

  const toggleLessonCompletion = (lessonId: string) => {
    const isCurrentlyCompleted = completedLessonIds.has(lessonId);
    setCompletedLessonIds(prev => {
      const next = new Set(prev);
      if (isCurrentlyCompleted) {
        next.delete(lessonId);
      } else {
        next.add(lessonId);
      }
      saveUserCompletedLessons(currentUserId, next);
      return next;
    });

    const lesson = course.modules.flatMap(m => m.lessons).find(l => l.id === lessonId);
    if (lesson) {
      lesson.isCompleted = !isCurrentlyCompleted;
      if (activeLesson && activeLesson.lesson.id === lessonId) {
        setActiveLesson({
          ...activeLesson,
          lesson: { ...lesson, isCompleted: !isCurrentlyCompleted }
        });
      }
    }
  };

  const allCourseLessons = course.modules.flatMap(m =>
    m.lessons.map(l => ({ lesson: l, moduleTitle: m.title }))
  );
  const currentLessonIdx = activeLesson ? allCourseLessons.findIndex(item => item.lesson.id === activeLesson.lesson.id) : -1;
  const prevLessonItem = currentLessonIdx > 0 ? allCourseLessons[currentLessonIdx - 1] : null;
  const nextLessonItem = currentLessonIdx >= 0 && currentLessonIdx < allCourseLessons.length - 1 ? allCourseLessons[currentLessonIdx + 1] : null;

  return (
    <div className="space-y-6 max-w-[1440px] w-full mx-auto px-2 sm:px-4 animate-fade-in">
      <button
        onClick={() => navigate('/courses')}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors text-sm font-medium"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Courses
      </button>

      {/* Hero */}
      <div className="bg-gradient-to-r from-gray-900 via-primary-950 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="flex flex-wrap gap-2 mb-4">
          <Badge className="bg-white/20 text-white border-0">{course.category}</Badge>
          <Badge className="bg-white/20 text-white border-0 capitalize">{course.level}</Badge>
          {!course.isPublished && <Badge className="bg-yellow-500/20 text-yellow-300 border-0">Draft</Badge>}
          <span className="text-xs bg-indigo-500/30 text-indigo-200 px-3 py-1 rounded-full font-semibold border border-indigo-400/30 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            Complete Linux Syllabus: 16 Core Management Disciplines
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold mb-3 leading-tight">{course.title}</h1>
        <p className="text-gray-300 max-w-3xl mb-6 text-sm sm:text-base leading-relaxed">{course.description}</p>
        <div className="flex flex-wrap gap-6 text-xs sm:text-sm text-gray-300">
          <span className="flex items-center gap-2"><Clock className="w-4 h-4 text-primary-400" />{course.duration}</span>
          <span className="flex items-center gap-2"><BookOpen className="w-4 h-4 text-primary-400" />{course.modules.length} modules · {totalLessons} syllabus topics</span>
          <span className="flex items-center gap-2"><Users className="w-4 h-4 text-primary-400" />{course.enrolledCount} students enrolled</span>
        </div>
        <div className="flex items-center gap-3 mt-6 pt-4 border-t border-white/10">
          <Avatar
            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${course.instructorName}`}
            name={course.instructorName}
            size="md"
            className="border-2 border-white/30"
          />
          <div>
            <p className="font-semibold text-sm">{course.instructorName}</p>
            <p className="text-gray-400 text-xs">Senior DevOps & Linux Systems Architect</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Modules & Lessons (Main Column) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Curriculum Modules & Topics</h2>
              <p className="text-xs text-gray-500">16 Modules · {totalLessons} topics · Click any topic to open or edit content</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={toggleAllModules}
              className="text-xs flex items-center gap-1.5 py-1 px-3"
            >
              <ChevronsUpDown className="w-3.5 h-3.5" />
              {openModules.size === course.modules.length ? 'Collapse All' : 'Expand All'}
            </Button>
          </div>

          {course.modules.map(module => {
            const isOpen = openModules.has(module.id);
            const moduleCompleted = module.lessons.filter(l => completedLessonIds.has(l.id)).length;
            const progressPercent = Math.round((moduleCompleted / module.lessons.length) * 100);

            return (
              <div
                key={module.id}
                className={cn(
                  "border rounded-2xl overflow-hidden transition-all shadow-xs",
                  isOpen
                    ? "border-primary-300 dark:border-primary-700/80 bg-white dark:bg-gray-800/90 ring-1 ring-primary-500/10"
                    : "border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-700"
                )}
              >
                {/* Module Accordion Header */}
                <button
                  onClick={() => toggleModule(module.id)}
                  className="w-full flex items-center justify-between gap-4 p-4 sm:p-5 bg-gradient-to-r from-gray-50/90 via-white to-gray-50/50 dark:from-gray-800/90 dark:via-gray-850 dark:to-gray-800/60 hover:bg-primary-50/20 dark:hover:bg-primary-950/20 transition-all text-left"
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                    <div className="w-8 h-8 rounded-xl bg-primary-100 dark:bg-primary-950/70 text-primary-600 dark:text-primary-400 flex items-center justify-center flex-shrink-0 font-extrabold text-xs shadow-xs mt-0.5 sm:mt-0">
                      {String(module.order).padStart(2, "0")}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                          Module {module.order}
                        </span>
                        <span className="text-gray-300 dark:text-gray-700">·</span>
                        <Badge variant="info" className="text-[10px] py-0 px-2 font-semibold">
                          {module.lessons.length} Core Topics
                        </Badge>
                        {moduleCompleted === module.lessons.length && (
                          <span className="text-[10px] font-bold text-green-700 dark:text-green-300 bg-green-100/80 dark:bg-green-950/60 border border-green-200 dark:border-green-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Check className="w-3 h-3" /> Fully Completed
                          </span>
                        )}
                      </div>

                      <h3 className="font-extrabold text-gray-900 dark:text-white text-base sm:text-lg leading-snug">
                        {module.title.replace(/^\d+\.\s*/, "")}
                      </h3>
                    </div>
                  </div>

                  {/* Progress pill & Chevron */}
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="hidden sm:flex flex-col items-end">
                      <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                        {moduleCompleted} / {module.lessons.length} Completed
                      </span>
                      <div className="w-24 bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full overflow-hidden mt-1.5">
                        <div
                          className="bg-primary-600 h-full rounded-full transition-all duration-300"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    </div>

                    <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700/60 flex items-center justify-center text-gray-500 group-hover:text-primary-600 transition-colors">
                      {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </div>
                  </div>
                </button>

                {isOpen && (
                  <div className="divide-y divide-gray-100 dark:divide-gray-800 bg-white dark:bg-gray-900">
                    {/* Topic Rows */}
                    {module.lessons.map((lesson, idx) => {
                      const isLessonCompleted = completedLessonIds.has(lesson.id);
                      const isCustomized = customContents[lesson.id] !== undefined;

                      return (
                        <div
                          key={lesson.id}
                          onClick={() => handleOpenLesson(lesson, module.title)}
                          className={cn(
                            "group flex items-start sm:items-center gap-3 sm:gap-4 p-4 sm:p-5 hover:bg-primary-50/40 dark:hover:bg-primary-950/20 transition-all cursor-pointer border-l-4",
                            isLessonCompleted
                              ? "border-l-green-500 bg-green-50/10 dark:bg-green-950/5"
                              : "border-l-transparent hover:border-l-primary-500"
                          )}
                        >
                          {/* Step / Number indicator */}
                          <div
                            className={cn(
                              "w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs flex-shrink-0 transition-colors mt-0.5 sm:mt-0",
                              isLessonCompleted
                                ? "bg-green-100 text-green-700 dark:bg-green-950/80 dark:text-green-300"
                                : lesson.type === 'quiz'
                                ? "bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300 ring-1 ring-amber-400"
                                : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300 group-hover:bg-primary-100 group-hover:text-primary-600 dark:group-hover:bg-primary-900/50"
                            )}
                          >
                            {isLessonCompleted ? <Check className="w-4 h-4" /> : lesson.type === 'quiz' ? <Award className="w-4 h-4 text-amber-600" /> : String(idx + 1).padStart(2, "0")}
                          </div>

                          {/* Content & Description */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/40 px-2 py-0.5 rounded-md border border-primary-100 dark:border-primary-900/40">
                                Topic {idx + 1}
                              </span>
                              <span className="text-xs text-gray-400 capitalize flex items-center gap-1">
                                {lessonTypeIcons[lesson.type]}
                                {lesson.type}
                              </span>
                              {isCustomized && (
                                <span className="text-[10px] bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded-full font-medium border border-purple-200 dark:border-purple-800">
                                  Custom Notes
                                </span>
                              )}
                            </div>

                            <h4
                              className={cn(
                                "text-sm sm:text-base font-bold transition-colors mt-1",
                                isLessonCompleted
                                  ? "text-gray-500 dark:text-gray-400 line-through"
                                  : "text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400"
                              )}
                            >
                              {lesson.title}
                            </h4>

                            {lesson.description && (
                              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1 leading-relaxed line-clamp-2">
                                {lesson.description}
                              </p>
                            )}
                          </div>

                          {/* Duration, Action pill & Checkbox */}
                          <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0 self-center">
                            {lesson.duration && (
                              <span className="text-xs text-gray-400 font-medium hidden md:flex items-center gap-1.5 bg-gray-50 dark:bg-gray-800/60 px-2.5 py-1 rounded-lg border border-gray-100 dark:border-gray-800">
                                <Clock className="w-3.5 h-3.5 text-primary-500" />
                                {lesson.duration}
                              </span>
                            )}

                            <div className="hidden sm:flex items-center text-xs font-semibold text-primary-600 dark:text-primary-400 opacity-0 group-hover:opacity-100 transition-opacity gap-1">
                              <span>Open Topic</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </div>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleLessonCompletion(lesson.id);
                              }}
                              className="p-1 hover:scale-115 transition-transform"
                              title={isLessonCompleted ? "Mark as incomplete" : "Mark as complete"}
                            >
                              {isLessonCompleted ? (
                                <CheckCircle2 className="w-5 h-5 text-green-500" />
                              ) : (
                                <div className="w-5 h-5 rounded-full border-2 border-gray-300 dark:border-gray-600 hover:border-primary-500 transition-colors" />
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {/* Master Document Feature Card for Module 1 (Moved to Last) */}
                    {module.id === "m1" && (
                      <div className="m-3 sm:m-4 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-primary-900/5 via-indigo-900/5 to-purple-900/5 dark:from-primary-950/40 dark:via-indigo-950/30 dark:to-purple-950/30 border border-primary-200/60 dark:border-primary-800/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div className="w-10 h-10 rounded-2xl bg-primary-600 text-white flex items-center justify-center flex-shrink-0 shadow-md">
                            <BookOpen className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[10px] font-black uppercase tracking-wider bg-primary-100 dark:bg-primary-950/70 text-primary-700 dark:text-primary-300 px-2 py-0.5 rounded-md border border-primary-200 dark:border-primary-800">
                                Master Teaching Material
                              </span>
                              <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                                11 Comprehensive Sections · Days 1–7
                              </span>
                            </div>
                            <h4 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white mt-1">
                              Linux System Administration: Complete Module 1 Workbook
                            </h4>
                            <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5 leading-relaxed">
                              Interactive master guide with complete CLI syntax, FHS directory architecture, sudoers delegation, incident triage, and cheat sheet.
                            </p>
                          </div>
                        </div>

                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => setShowModule1MasterModal(true)}
                          className="text-xs py-2 px-4 flex items-center gap-2 font-semibold shadow-sm flex-shrink-0 w-full sm:w-auto justify-center"
                        >
                          <BookOpen className="w-4 h-4" />
                          <span>Read Master Document</span>
                        </Button>
                      </div>
                    )}

                    {/* Master Document Feature Card for Module 2 */}
                    {module.id === "m2" && (
                      <div className="m-3 sm:m-4 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-900/5 via-teal-900/5 to-cyan-900/5 dark:from-emerald-950/40 dark:via-teal-950/30 dark:to-cyan-950/30 border border-emerald-200/60 dark:border-emerald-800/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 shadow-md">
                            <BookOpen className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                                Master Teaching Material
                              </span>
                              <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                                4 Core Topics · Lab · 10 Troubleshooting Scenarios · Cheat Sheet
                              </span>
                            </div>
                            <h4 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white mt-1">
                              Module 2: File & Directory Management – Complete Linux Administration
                            </h4>
                            <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5 leading-relaxed">
                              Interactive master guide with file ops, inodes, hard/soft links, chattr/lsattr protection, FHS architecture, and 46 knowledge assessment questions.
                            </p>
                          </div>
                        </div>

                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => setShowModule2MasterModal(true)}
                          className="text-xs py-2 px-4 flex items-center gap-2 font-semibold shadow-sm flex-shrink-0 w-full sm:w-auto justify-center bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                          <BookOpen className="w-4 h-4" />
                          <span>Read Master Document</span>
                        </Button>
                      </div>
                    )}

                    {/* Master Document Feature Card for Module 3 */}
                    {module.id === "m3" && (
                      <div className="m-3 sm:m-4 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-blue-900/5 via-indigo-900/5 to-cyan-900/5 dark:from-blue-950/40 dark:via-indigo-950/30 dark:to-cyan-950/30 border border-blue-200/60 dark:border-blue-800/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center flex-shrink-0 shadow-md">
                            <BookOpen className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[10px] font-black uppercase tracking-wider bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-md border border-blue-200 dark:border-blue-800">
                                Master Teaching Material
                              </span>
                              <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                                5 Core Topics · chmod · chown · chgrp · umask · POSIX ACLs
                              </span>
                            </div>
                            <h4 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white mt-1">
                              Module 3: File Permission Management – Linux System Administration
                            </h4>
                            <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5 leading-relaxed">
                              Complete interactive guide to DAC permissions, octal/symbolic modes, SUID/SGID/Sticky bit, default umask calculations, and getfacl/setfacl rules.
                            </p>
                          </div>
                        </div>

                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => setShowModule3MasterModal(true)}
                          className="text-xs py-2 px-4 flex items-center gap-2 font-semibold shadow-sm flex-shrink-0 w-full sm:w-auto justify-center bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          <BookOpen className="w-4 h-4" />
                          <span>Read Master Document</span>
                        </Button>
                      </div>
                    )}

                    {/* Master Document Feature Card for Module 4 */}
                    {module.id === "m4" && (
                      <div className="m-3 sm:m-4 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-orange-900/5 via-amber-900/5 to-yellow-900/5 dark:from-orange-950/40 dark:via-amber-950/30 dark:to-yellow-950/30 border border-orange-200/60 dark:border-orange-800/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div className="w-10 h-10 rounded-2xl bg-orange-600 text-white flex items-center justify-center flex-shrink-0 shadow-md">
                            <Cpu className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[10px] font-black uppercase tracking-wider bg-orange-100 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded-md border border-orange-200 dark:border-orange-800">
                                Master Teaching Material
                              </span>
                              <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                                5 Core Topics · ps · top · kill · nice · systemd · 5 Days
                              </span>
                            </div>
                            <h4 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white mt-1">
                              Module 4: Process Management in Linux 🐧
                            </h4>
                            <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5 leading-relaxed">
                              Complete DevOps guide to process monitoring, termination, job control, priority management and systemd service creation with real-world troubleshooting labs.
                            </p>
                          </div>
                        </div>

                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => setShowModule4MasterModal(true)}
                          className="text-xs py-2 px-4 flex items-center gap-2 font-semibold shadow-sm flex-shrink-0 w-full sm:w-auto justify-center bg-orange-600 hover:bg-orange-700 text-white"
                        >
                          <BookOpen className="w-4 h-4" />
                          <span>Read Master Document</span>
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Sidebar: Dynamic Smooth-Scrolling & Viewport-Adaptive Container */}
        <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-2 self-start lg:max-h-[calc(100vh-6.5rem)] lg:overflow-y-auto pr-1.5 pb-10 overscroll-contain scroll-smooth">
          {/* 1. Overall Course Progress Card */}
          <Card className="border border-gray-200 dark:border-gray-800 shadow-sm rounded-2xl overflow-hidden">
            <CardBody className="p-5 sm:p-6">
              <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800">
                <div>
                  <h3 className="text-sm font-extrabold text-gray-900 dark:text-white">
                    Overall Curriculum Mastery
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {completedLessons} of {totalLessons} topics verified
                  </p>
                </div>
                <div className="relative inline-flex items-center justify-center w-14 h-14">
                  <svg className="w-14 h-14 -rotate-90" viewBox="0 0 36 36">
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="#e5e7eb"
                      className="dark:stroke-gray-700"
                      strokeWidth="3.5"
                    />
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="#4f46e5"
                      strokeWidth="3.5"
                      strokeDasharray={`${overallPercentage}, 100`}
                      className="transition-all duration-500"
                    />
                  </svg>
                  <span className="absolute text-xs font-black text-primary-600 dark:text-primary-400">
                    {overallPercentage}%
                  </span>
                </div>
              </div>

              {/* Progress Milestones */}
              <div className="pt-4 space-y-3">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-gray-600 dark:text-gray-300">Module 1 (Users & Groups):</span>
                    <span className="text-primary-600 font-bold">
                      {course.modules[0]?.lessons.filter(l => completedLessonIds.has(l.id)).length || 0} / {course.modules[0]?.lessons.length || 9}
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-gray-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-primary-600 h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${course.modules[0]?.lessons.length ? ((course.modules[0].lessons.filter(l => completedLessonIds.has(l.id)).length / course.modules[0].lessons.length) * 100) : 0}%`
                      }}
                    />
                  </div>
                </div>

                {course.modules[1] && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-gray-600 dark:text-gray-300">Module 2 (File Ops & FHS):</span>
                      <span className="text-emerald-600 font-bold">
                        {course.modules[1].lessons.filter(l => completedLessonIds.has(l.id)).length} / {course.modules[1].lessons.length}
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-gray-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-600 h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${((course.modules[1].lessons.filter(l => completedLessonIds.has(l.id)).length / course.modules[1].lessons.length) * 100)}%`
                        }}
                      />
                    </div>
                  </div>
                )}

                {course.modules[2] && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-gray-600 dark:text-gray-300">Module 3 (Permissions & ACLs):</span>
                      <span className="text-blue-600 font-bold">
                        {course.modules[2].lessons.filter(l => completedLessonIds.has(l.id)).length} / {course.modules[2].lessons.length}
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-gray-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-blue-600 h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${((course.modules[2].lessons.filter(l => completedLessonIds.has(l.id)).length / course.modules[2].lessons.length) * 100)}%`
                        }}
                      />
                    </div>
                  </div>
                )}

                {course.modules[3] && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-gray-600 dark:text-gray-300">Module 4 (Process Management):</span>
                      <span className="text-orange-600 font-bold">
                        {course.modules[3].lessons.filter(l => completedLessonIds.has(l.id)).length} / {course.modules[3].lessons.length}
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-gray-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-orange-600 h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${((course.modules[3].lessons.filter(l => completedLessonIds.has(l.id)).length / course.modules[3].lessons.length) * 100)}%`
                        }}
                      />
                    </div>
                  </div>
                )}

                <div className="p-3 rounded-xl bg-primary-50/70 dark:bg-primary-950/40 border border-primary-100 dark:border-primary-900/50 flex items-center justify-between text-xs">
                  <span className="text-gray-700 dark:text-gray-300 font-medium">16 Technical Disciplines</span>
                  <span className="text-primary-700 dark:text-primary-300 font-bold">Production Ready</span>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* 2. Official Proctored Exam Quick-Access Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent border-2 border-amber-500/30 dark:border-amber-500/20 space-y-3 shadow-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold shadow-xs">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">
                    Official Certification Exam
                  </span>
                  <h4 className="text-sm font-extrabold text-gray-900 dark:text-white leading-tight">
                    Module 1 Proctored Test
                  </h4>
                </div>
              </div>
              <Badge variant="warning" className="text-[10px] py-0 px-2 font-bold">
                20 Questions
              </Badge>
            </div>

            <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
              Single-attempt proctored test with screen-switch detection (max 2 warnings). 70% passing threshold.
            </p>

            <Button
              variant="primary"
              size="sm"
              onClick={() => setShowQuizModal(true)}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs py-2.5 shadow-sm flex items-center justify-center gap-2"
            >
              <Award className="w-4 h-4" />
              <span>{completedLessonIds.has('l_1_quiz') ? 'View Scorecard & Review' : 'Launch Proctored Exam'}</span>
            </Button>
          </div>

          {/* 3. Essential Linux CLI Command Quick-Copy Box */}
          <Card className="border border-gray-200 dark:border-gray-800 shadow-sm rounded-2xl">
            <CardBody className="p-5">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-gray-900 dark:text-white flex items-center gap-1.5">
                  <Terminal className="w-4 h-4 text-primary-600" />
                  Linux CLI Quick-Copy Reference
                </h4>
                <span className="text-[10px] text-gray-400 font-mono">1-Click</span>
              </div>

              <div className="space-y-2 text-xs font-mono max-h-80 overflow-y-auto pr-1">
                {[
                  { id: 'c1', mod: 'M1', label: 'Create user with home', cmd: 'useradd -m -s /bin/bash dev1' },
                  { id: 'c2', mod: 'M1', label: 'Add user to group safely', cmd: 'usermod -aG developers dev1' },
                  { id: 'c3', mod: 'M1', label: 'Password aging (60 days)', cmd: 'chage -M 60 -W 7 dev1' },
                  { id: 'c4', mod: 'M2', label: 'Tar gzip archive directory', cmd: 'tar -czvf backup.tar.gz /var/www' },
                  { id: 'c5', mod: 'M3', label: 'Safe octal executable mode', cmd: 'chmod 755 /opt/scripts/deploy.sh' },
                  { id: 'c6', mod: 'M3', label: 'POSIX ACL user permission', cmd: 'setfacl -m u:alice:rwx /var/projects' },
                  { id: 'c7', mod: 'M4', label: 'Sort CPU-hungry processes', cmd: 'ps aux --sort=-%cpu | head -n 10' },
                  { id: 'c8', mod: 'M4', label: 'Check service status', cmd: 'systemctl status nginx.service' },
                  { id: 'c9', mod: 'M4', label: 'Follow daemon logs live', cmd: 'journalctl -u nginx -f -n 50' },
                  { id: 'c10', mod: 'M4', label: 'Lower CPU priority of PID', cmd: 'renice 15 -p <PID>' },
                ].map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleQuickCopy(item.cmd, item.id)}
                    className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/80 hover:bg-primary-50 dark:hover:bg-primary-950/40 border border-gray-100 dark:border-gray-700/60 transition-colors cursor-pointer group flex items-center justify-between gap-2"
                    title="Click to copy command"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-primary-100 dark:bg-primary-950/80 text-primary-700 dark:text-primary-300">
                          {item.mod}
                        </span>
                        <span className="text-[10px] text-gray-500 dark:text-gray-400 font-sans font-semibold truncate">
                          {item.label}
                        </span>
                      </div>
                      <div className="text-xs text-gray-900 dark:text-gray-200 truncate mt-0.5 font-mono">
                        {item.cmd}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="p-1 rounded-md text-gray-400 group-hover:text-primary-600 flex-shrink-0"
                    >
                      {copiedCmd === item.id ? (
                        <Check className="w-3.5 h-3.5 text-green-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>

          {/* 4. Practice Lab & Sandbox VM Environment Card */}
          <Card className="border border-gray-200 dark:border-gray-800 shadow-sm rounded-2xl">
            <CardBody className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-gray-900 dark:text-white flex items-center gap-1.5">
                  <Server className="w-4 h-4 text-emerald-600" />
                  Practice Sandbox VM
                </span>
                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Ubuntu 24.04 LTS
                </span>
              </div>

              <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                Use a disposable virtual machine or cloud container for destructive user management, shadow tampering, and bootloader tests.
              </p>

              <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/60 text-xs space-y-1 font-mono text-gray-700 dark:text-gray-300">
                <div className="flex justify-between text-[11px]">
                  <span className="text-gray-400">Target Distro:</span>
                  <span className="font-semibold text-gray-900 dark:text-white">Ubuntu 24.04 LTS Server</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-gray-400">Terminal Shell:</span>
                  <span className="font-semibold text-gray-900 dark:text-white">/bin/bash (Bash 5.2+)</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-gray-400">Privileges:</span>
                  <span className="font-semibold text-primary-600">sudo / root permitted</span>
                </div>
              </div>

              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/sandbox')}
                className="w-full text-xs py-2 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xs mt-2"
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>Launch Ubuntu Terminal</span>
              </Button>
            </CardBody>
          </Card>

          {/* 5. Core Skills Mastered Badges */}
          <Card className="border border-gray-200 dark:border-gray-800 shadow-sm rounded-2xl">
            <CardBody className="p-5">
              <h4 className="text-xs font-black uppercase tracking-wider text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-indigo-600" />
                Production Skills Mastered
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'Linux Architecture', 'glibc Traversal', 'FHS File Tree', 'Octal Permissions',
                  'grep / awk / sed', 'systemd Daemons', 'Bash Automation', 'set -euo pipefail',
                  'Signal Traps', 'OOM Killer Triage', 'visudo Syntax Lock', 'PAM Password Aging'
                ].map((tag) => (
                  <span
                    key={tag}
                    className="text-xs px-2.5 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg font-medium border border-gray-200/50 dark:border-gray-700/50"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Interactive Lesson Workspace Modal */}
      {activeLesson && (
        <div className={readerModalWrapperClass}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs pointer-events-auto" onClick={() => setActiveLesson(null)} />
          <div
            className={cn(
              "relative bg-white dark:bg-gray-900 shadow-2xl flex flex-col overflow-hidden animate-fade-in border border-gray-200 dark:border-gray-800 transition-all duration-300 z-10 pointer-events-auto",
              readerModalWidthClass
            )}
          >
            {/* Modal Header */}
            <div className="p-3 sm:p-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between gap-2 bg-gray-50/90 dark:bg-gray-900/90 backdrop-blur-md z-10">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-primary-100 dark:bg-primary-950/70 border border-primary-200/50 dark:border-primary-800/40 flex items-center justify-center text-primary-600 flex-shrink-0 shadow-sm">
                  {lessonTypeIcons[activeLesson.lesson.type]}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                      {activeLesson.moduleTitle}
                    </span>
                    <span className="text-gray-300 dark:text-gray-700">·</span>
                    <span className="text-xs text-gray-500 capitalize">{activeLesson.lesson.type}</span>
                    {activeLesson.lesson.duration && (
                      <span className="text-xs text-gray-400">({activeLesson.lesson.duration})</span>
                    )}
                    {customContents[activeLesson.lesson.id] !== undefined && (
                      <span className="text-[10px] bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded-full font-medium border border-purple-200 dark:border-purple-800">
                        Customized
                      </span>
                    )}
                  </div>
                  <h3 className="font-extrabold text-gray-900 dark:text-white text-base sm:text-lg leading-tight mt-0.5 truncate">
                    {activeLesson.lesson.title}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                <Button
                  variant={isEditingContent ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={() => setIsEditingContent(!isEditingContent)}
                  className="text-xs flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isEditingContent ? 'Preview Mode' : 'Edit Content'}</span>
                </Button>

                <button
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:bg-gray-800 transition-colors"
                  title={isFullscreen ? "Exit Fullscreen" : "Fullscreen View"}
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>

                <button
                  onClick={() => setActiveLesson(null)}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:bg-gray-800 transition-colors"
                  title="Close Workspace"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Scrollable Content */}
            <div className="p-5 sm:p-8 md:p-10 overflow-y-auto flex-1 bg-white dark:bg-gray-900 w-full">
              <div className={readerBodyContentClass}>
              {savedNotification && (
                <div className="p-3.5 bg-green-50 dark:bg-green-950/50 border border-green-200 dark:border-green-800 rounded-2xl text-xs text-green-700 dark:text-green-300 font-semibold flex items-center gap-2 animate-fade-in shadow-sm">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <span>Custom lesson content saved successfully!</span>
                </div>
              )}

              {activeLesson.lesson.description && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-primary-50/70 via-indigo-50/40 to-transparent dark:from-primary-950/30 dark:via-indigo-950/20 dark:to-transparent border border-primary-100 dark:border-primary-900/40 text-gray-800 dark:text-gray-200 text-sm font-medium">
                  {activeLesson.lesson.description}
                </div>
              )}

              {isEditingContent ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 flex items-center gap-1.5">
                      <Edit3 className="w-3.5 h-3.5 text-primary-600" />
                      Topic Content & Lecture Notes Editor:
                    </label>
                    <button
                      type="button"
                      onClick={handleResetContent}
                      className="text-xs text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1"
                      title="Restore original outline"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset to Default
                    </button>
                  </div>

                  <textarea
                    value={editorText}
                    onChange={(e) => setEditorText(e.target.value)}
                    rows={18}
                    placeholder="Type or paste Markdown content, code snippets, terminal commands, or lecture notes for this topic..."
                    className="w-full p-4 border border-gray-200 dark:border-gray-700 rounded-2xl bg-gray-50 dark:bg-gray-800/80 text-gray-900 dark:text-gray-100 font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary-500 shadow-inner"
                  />

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <Button variant="ghost" size="sm" onClick={() => setIsEditingContent(false)}>
                      Cancel
                    </Button>
                    <Button variant="primary" size="sm" onClick={handleSaveContent} className="flex items-center gap-1.5">
                      <Save className="w-3.5 h-3.5" />
                      Save Topic Content
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Markdown UI / UX Renderer */}
                  <MarkdownViewer
                    content={editorText || activeLesson.lesson.content || 'Content for this topic will be provided.'}
                  />

                  <div className="pt-6 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                    <button
                      onClick={() => setIsEditingContent(true)}
                      className="text-xs text-primary-600 hover:text-primary-700 dark:text-primary-400 font-semibold flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Customize or add notes for this topic
                    </button>
                    <span className="text-xs text-gray-400">
                      {activeLesson.moduleTitle}
                    </span>
                  </div>
                </div>
              )}
              </div>
            </div>

            {/* Modal Footer with Previous / Next navigation */}
            <div className="p-4 border-t border-gray-100 dark:border-gray-800 flex flex-wrap items-center justify-between gap-3 bg-gray-50 dark:bg-gray-900/90 z-10">
              <div className="flex items-center gap-2">
                <Button
                  variant={completedLessonIds.has(activeLesson.lesson.id) ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={() => toggleLessonCompletion(activeLesson.lesson.id)}
                  className="flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {completedLessonIds.has(activeLesson.lesson.id)
                      ? 'Completed ✓'
                      : 'Mark as Completed'}
                  </span>
                </Button>
              </div>

              <div className="flex items-center gap-2">
                {prevLessonItem && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenLesson(prevLessonItem.lesson, prevLessonItem.moduleTitle)}
                    className="flex items-center gap-1.5 text-xs"
                    title={`Previous: ${prevLessonItem.lesson.title}`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span className="hidden sm:inline">Prev: {prevLessonItem.lesson.title.slice(0, 18)}...</span>
                    <span className="sm:hidden">Prev</span>
                  </Button>
                )}

                {nextLessonItem && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenLesson(nextLessonItem.lesson, nextLessonItem.moduleTitle)}
                    className="flex items-center gap-1.5 text-xs text-primary-600 border-primary-200 dark:border-primary-800 hover:bg-primary-50 dark:hover:bg-primary-950/30"
                    title={`Next: ${nextLessonItem.lesson.title}`}
                  >
                    <span className="hidden sm:inline">Next: {nextLessonItem.lesson.title.slice(0, 18)}...</span>
                    <span className="sm:hidden">Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                )}

                <Button variant="ghost" size="sm" onClick={() => setActiveLesson(null)}>
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Module 1 Certification Proctored Quiz Modal */}
      <Module1QuizModal
        isOpen={showQuizModal}
        onClose={() => setShowQuizModal(false)}
        userId={user?.id || 'student_guest'}
        onQuizCompleted={() => {
          if (!completedLessonIds.has('l_1_quiz')) {
            toggleLessonCompletion('l_1_quiz');
          }
        }}
      />

      {/* Master Module 1 Document Reader Modal */}
      {showModule1MasterModal && (
        <div className={readerModalWrapperClass}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs pointer-events-auto" onClick={() => setShowModule1MasterModal(false)} />
          <div
            className={cn(
              "relative bg-white dark:bg-gray-900 shadow-2xl flex flex-col overflow-hidden animate-fade-in border border-gray-200 dark:border-gray-800 transition-all duration-300 z-10 pointer-events-auto",
              readerModalWidthClass
            )}
          >
            {/* Modal Header */}
            <div className="p-3 sm:p-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between gap-2 bg-gray-50/90 dark:bg-gray-900/90 backdrop-blur-md z-10">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-primary-100 dark:bg-primary-950/70 border border-primary-200/50 dark:border-primary-800/40 flex items-center justify-center text-primary-600 flex-shrink-0 shadow-sm">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                      Module 1 Complete Teaching Material
                    </span>
                    <Badge variant="info" className="text-[10px] py-0 px-2">
                      Beginner to Intermediate · DevOps Practical Focus
                    </Badge>
                  </div>
                  <h3 className="font-extrabold text-gray-900 dark:text-white text-base sm:text-lg leading-tight mt-0.5 truncate">
                    User & Group Management – Linux System Administration
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                <button
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:bg-gray-800 transition-colors"
                  title={isFullscreen ? "Exit Fullscreen" : "Fullscreen View"}
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>

                <button
                  onClick={() => setShowModule1MasterModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:bg-gray-800 transition-colors"
                  title="Close Reader"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Scrollable Content */}
            <div className="p-5 sm:p-8 md:p-10 overflow-y-auto flex-1 bg-white dark:bg-gray-900 w-full">
              <div className={readerBodyContentClass}>
                <MarkdownViewer content={module1FullMaterial} />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-3 sm:p-4 border-t border-gray-100 dark:border-gray-800 flex flex-wrap items-center justify-between gap-2 bg-gray-50 dark:bg-gray-900">
              <span className="text-xs text-gray-500">
                11 Sections · Days 1–7 · Real DevOps Scenarios · Cheat Sheet · Knowledge Check
              </span>
              <Button variant="primary" onClick={() => setShowModule1MasterModal(false)}>
                Close Reader
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Module 2 Master Document Reader Modal */}
      {showModule2MasterModal && (
        <div className={readerModalWrapperClass}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs pointer-events-auto" onClick={() => setShowModule2MasterModal(false)} />
          <div
            className={cn(
              "relative bg-white dark:bg-gray-900 shadow-2xl flex flex-col overflow-hidden animate-fade-in border border-gray-200 dark:border-gray-800 transition-all duration-300 z-10 pointer-events-auto",
              readerModalWidthClass
            )}
          >
            {/* Modal Header */}
            <div className="p-3 sm:p-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between gap-2 bg-gray-50/90 dark:bg-gray-900/90 backdrop-blur-md z-10">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-200/50 dark:border-emerald-800/40 flex items-center justify-center text-emerald-600 flex-shrink-0 shadow-sm">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      Module 2 Complete Teaching Material
                    </span>
                    <Badge variant="info" className="text-[10px] py-0 px-2">
                      Beginner to Advanced · DevOps Practical Focus
                    </Badge>
                  </div>
                  <h3 className="font-extrabold text-gray-900 dark:text-white text-base sm:text-lg leading-tight mt-0.5 truncate">
                    File & Directory Management – Complete Linux Administration
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                <button
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:bg-gray-800 transition-colors"
                  title={isFullscreen ? "Exit Fullscreen" : "Fullscreen View"}
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>

                <button
                  onClick={() => setShowModule2MasterModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:bg-gray-800 transition-colors"
                  title="Close Reader"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Scrollable Content */}
            <div className="p-5 sm:p-8 md:p-10 overflow-y-auto flex-1 bg-white dark:bg-gray-900 w-full">
              <div className={readerBodyContentClass}>
                <MarkdownViewer content={module2FullMaterial} />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-3 sm:p-4 border-t border-gray-100 dark:border-gray-800 flex flex-wrap items-center justify-between gap-2 bg-gray-50 dark:bg-gray-900">
              <span className="text-xs text-gray-500">
                4 Core Topics · Practical Lab · 10 Troubleshooting Scenarios · 46 Assessment Questions · Cheat Sheet
              </span>
              <Button variant="primary" onClick={() => setShowModule2MasterModal(false)} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                Close Reader
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Module 3 Master Document Reader Modal */}
      {showModule3MasterModal && (
        <div className={readerModalWrapperClass}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs pointer-events-auto" onClick={() => setShowModule3MasterModal(false)} />
          <div
            className={cn(
              "relative bg-white dark:bg-gray-900 shadow-2xl flex flex-col overflow-hidden animate-fade-in border border-gray-200 dark:border-gray-800 transition-all duration-300 z-10 pointer-events-auto",
              readerModalWidthClass
            )}
          >
            {/* Modal Header */}
            <div className="p-3 sm:p-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between gap-2 bg-gray-50/90 dark:bg-gray-900/90 backdrop-blur-md z-10">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-950/70 border border-blue-200/50 dark:border-blue-800/40 flex items-center justify-center text-blue-600 flex-shrink-0 shadow-sm">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      Module 3 Complete Teaching Material
                    </span>
                    <Badge variant="info" className="text-[10px] py-0 px-2">
                      Beginner to Advanced · DevOps Practical Focus
                    </Badge>
                  </div>
                  <h3 className="font-extrabold text-gray-900 dark:text-white text-base sm:text-lg leading-tight mt-0.5 truncate">
                    File Permission Management – Complete Linux Administration
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                <button
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:bg-gray-800 transition-colors"
                  title={isFullscreen ? "Exit Fullscreen" : "Fullscreen View"}
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>

                <button
                  onClick={() => setShowModule3MasterModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:bg-gray-800 transition-colors"
                  title="Close Reader"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Scrollable Content */}
            <div className="p-5 sm:p-8 md:p-10 overflow-y-auto flex-1 bg-white dark:bg-gray-900 w-full">
              <div className={readerBodyContentClass}>
                <MarkdownViewer content={module3FullMaterial} />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-3 sm:p-4 border-t border-gray-100 dark:border-gray-800 flex flex-wrap items-center justify-between gap-2 bg-gray-50 dark:bg-gray-900">
              <span className="text-xs text-gray-500">
                5 Core Topics · chmod · chown · chgrp · umask · POSIX ACLs · Labs & Cheat Sheet
              </span>
              <Button variant="primary" onClick={() => setShowModule3MasterModal(false)} className="bg-blue-600 hover:bg-blue-700 text-white">
                Close Reader
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Module 4 Master Document Reader Modal */}
      {showModule4MasterModal && (
        <div className={readerModalWrapperClass}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs pointer-events-auto" onClick={() => setShowModule4MasterModal(false)} />
          <div
            className={cn(
              "relative bg-white dark:bg-gray-900 shadow-2xl flex flex-col overflow-hidden animate-fade-in border border-gray-200 dark:border-gray-800 transition-all duration-300 z-10 pointer-events-auto",
              readerModalWidthClass
            )}
          >
            {/* Modal Header */}
            <div className="p-3 sm:p-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between gap-2 bg-gray-50/90 dark:bg-gray-900/90 backdrop-blur-md z-10">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-orange-100 dark:bg-orange-950/70 border border-orange-200/50 dark:border-orange-800/40 flex items-center justify-center text-orange-600 flex-shrink-0 shadow-sm">
                  <Cpu className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                      Module 4 Complete Teaching Material
                    </span>
                    <Badge variant="warning" className="text-[10px] py-0 px-2">
                      DevOps Practical · 5 Days
                    </Badge>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white truncate">
                    Process Management in Linux 🐧
                  </h3>
                </div>
              </div>
              <div className="flex items-center gap-1 ml-2 flex-shrink-0">
                <button
                  onClick={() => setIsFullscreen(f => !f)}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:bg-gray-800 transition-colors"
                  title={isFullscreen ? "Exit Fullscreen" : "Fullscreen View"}
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => setShowModule4MasterModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-xl hover:bg-gray-100 dark:bg-gray-800 transition-colors"
                  title="Close Reader"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Scrollable Content */}
            <div className="p-5 sm:p-8 md:p-10 overflow-y-auto flex-1 bg-white dark:bg-gray-900 w-full">
              <div className={readerBodyContentClass}>
                <MarkdownViewer content={module4FullMaterial} />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-3 sm:p-4 border-t border-gray-100 dark:border-gray-800 flex flex-wrap items-center justify-between gap-2 bg-gray-50 dark:bg-gray-900">
              <span className="text-xs text-gray-500">
                5 Core Topics · ps · top · kill · nice · systemd · Labs & Cheat Sheet
              </span>
              <Button variant="primary" onClick={() => setShowModule4MasterModal(false)} className="bg-orange-600 hover:bg-orange-700 text-white">
                Close Reader
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
