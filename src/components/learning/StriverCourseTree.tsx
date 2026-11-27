import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Check, BookOpen, Clock, FileCode, CheckCircle2, ClipboardList, Wrench, Sparkles } from 'lucide-react';
import type { Course, Module, Lesson } from '../../types';
import { splitModule1Parts, subpartId, subpartProgress } from '../../lib/module1Parts';
import { cn } from '../../lib/utils';
import { ModuleActivitiesSection } from './ModuleActivitiesSection';

export interface StriverCourseTreeProps {
  course: Course;
  completed: Set<string>;
  guideCheckpoints: Record<string, string[]>;
  onToggleLesson: (lessonId: string) => void;
  onCheckSubparts: (guideLesson: Lesson, ids: string[]) => void;
  onOpenLesson: (lesson: Lesson, moduleTitle: string, targetPosition?: { partId: string; step: number }) => void;
  uid?: string;
}

export function StriverCourseTree({
  course,
  completed,
  guideCheckpoints,
  onToggleLesson,
  onCheckSubparts,
  onOpenLesson,
  uid = 'guest',
}: StriverCourseTreeProps) {
  // Manage open state for level 1 (modules) and level 2 (subsections/parts)
  const [openModules, setOpenModules] = useState<Set<string>>(() => {
    // Default open the first module
    return new Set(course.modules[0] ? [course.modules[0].id] : []);
  });

  // Track active sub-view per module: 'lessons' | 'assignments' | 'tasks'
  const [moduleSubView, setModuleSubView] = useState<Record<string, 'lessons' | 'assignments' | 'tasks'>>({});

  const [openSubsections, setOpenSubsections] = useState<Set<string>>(() => {
    // Default open the first subsection of the first module
    const firstModule = course.modules[0];
    if (!firstModule) return new Set();
    const guide = firstModule.lessons.find(l => l.type === 'guide');
    if (guide && ['l_1_guide','l_2_guide','l_3_guide','l_4_guide','l_5_guide','l_6_guide','l_7_guide','l_8_guide','l_9_guide'].includes(guide.id)) {
      const parts = splitModule1Parts(guide.content || '', firstModule.order).parts;
      return new Set(parts[0] ? [`${firstModule.id}_${parts[0].id}`] : []);
    }
    return new Set([`${firstModule.id}_sub_0`]);
  });

  const toggleModule = (moduleId: string) => {
    setOpenModules(prev => {
      const next = new Set(prev);
      if (next.has(moduleId)) next.delete(moduleId);
      else next.add(moduleId);
      return next;
    });
  };

  const toggleSubsection = (subKey: string) => {
    setOpenSubsections(prev => {
      const next = new Set(prev);
      if (next.has(subKey)) next.delete(subKey);
      else next.add(subKey);
      return next;
    });
  };

  const expandAll = () => {
    const allModIds = new Set(course.modules.map(m => m.id));
    const allSubKeys = new Set<string>();
    course.modules.forEach(m => {
      const guide = m.lessons.find(l => l.type === 'guide');
      if (guide && ['l_1_guide','l_2_guide','l_3_guide','l_4_guide','l_5_guide','l_6_guide','l_7_guide','l_8_guide','l_9_guide'].includes(guide.id)) {
        const parts = splitModule1Parts(guide.content || '', m.order).parts;
        parts.forEach(p => allSubKeys.add(`${m.id}_${p.id}`));
      } else {
        allSubKeys.add(`${m.id}_sub_0`);
      }
    });
    setOpenModules(allModIds);
    setOpenSubsections(allSubKeys);
  };

  const collapseAll = () => {
    setOpenModules(new Set());
    setOpenSubsections(new Set());
  };

  return (
    <div className="striver-course-tree space-y-4">
      {/* Top utility row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Interactive Curriculum Tree
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            Striver-style hierarchical sheet
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline px-2 py-1"
            onClick={expandAll}
          >
            Expand all
          </button>
          <span className="text-gray-300 dark:text-gray-700">·</span>
          <button
            type="button"
            className="text-xs font-medium text-gray-600 dark:text-gray-400 hover:underline px-2 py-1"
            onClick={collapseAll}
          >
            Collapse all
          </button>
        </div>
      </div>

      {/* Modules List (Level 1) */}
      <div className="space-y-4">
        {course.modules.map(module => {
          const isModOpen = openModules.has(module.id);
          const guide = module.lessons.find(l => l.type === 'guide');
          const isSegmented = guide && ['l_1_guide','l_2_guide','l_3_guide','l_4_guide','l_5_guide','l_6_guide','l_7_guide','l_8_guide','l_9_guide'].includes(guide.id);

          // Calculate counts for Level 1 header
          let totalCount = 0;
          let doneCount = 0;

          if (isSegmented && guide) {
            const parts = splitModule1Parts(guide.content || '', module.order).parts;
            const progress = subpartProgress(parts, guideCheckpoints[guide.id] || [], completed.has(guide.id));
            totalCount = progress.total;
            doneCount = progress.done;
          } else {
            totalCount = module.lessons.length;
            doneCount = module.lessons.filter(l => completed.has(l.id)).length;
          }

          return (
            <div
              key={module.id}
              className={cn(
                'striver-module-card border rounded-2xl transition-all duration-200 overflow-hidden',
                'bg-white dark:bg-[#12141c] border-gray-200 dark:border-gray-800/80 shadow-sm'
              )}
            >
              {/* Level 1: Module Header */}
              <button
                type="button"
                className={cn(
                  'w-full flex items-center justify-between p-4 sm:p-5 text-left transition-colors',
                  'hover:bg-gray-50/80 dark:hover:bg-[#171b26]',
                  isModOpen && 'bg-gray-50/50 dark:bg-[#151824] border-b border-gray-100 dark:border-gray-800/60'
                )}
                aria-expanded={isModOpen}
                onClick={() => toggleModule(module.id)}
              >
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                  <span className="p-1 rounded text-gray-500 dark:text-gray-400 transition-transform">
                    {isModOpen ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                        Module {module.order}
                      </span>
                      {doneCount === totalCount && totalCount > 0 && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full">
                          <Check size={12} /> Complete
                        </span>
                      )}
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100 truncate mt-0.5">
                      {module.title}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 ml-4">
                  <div className="text-right hidden sm:block">
                    <span className="text-sm font-semibold tabular-nums text-gray-900 dark:text-gray-200">
                      {doneCount} / {totalCount}
                    </span>
                    <span className="block text-[11px] text-gray-500 dark:text-gray-400">
                      {totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0}% done
                    </span>
                  </div>
                  <div className="w-16 sm:w-20 hidden xs:block">
                    <div className="h-2 w-full bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-600 rounded-full transition-all duration-300"
                        style={{ width: `${totalCount > 0 ? (doneCount / totalCount) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              </button>

              {/* Level 1 Content (Subsections and Lessons + Module Activities) */}
              {isModOpen && (
                <div className="p-4 sm:p-6 bg-white/50 dark:bg-[#0e1017]">
                  {/* Module Content Mode Switcher: Lessons | Assignments | Practical Tasks */}
                  <div className="flex flex-wrap items-center gap-2 mb-6 pb-3 border-b border-gray-200 dark:border-gray-800">
                    <button
                      type="button"
                      onClick={() => setModuleSubView(prev => ({ ...prev, [module.id]: 'lessons' }))}
                      className={cn(
                        'flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors',
                        (moduleSubView[module.id] || 'lessons') === 'lessons'
                          ? 'bg-primary-600 text-white shadow-sm'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                      )}
                    >
                      <BookOpen size={14} />
                      <span>Lessons & Topics</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setModuleSubView(prev => ({ ...prev, [module.id]: 'assignments' }))}
                      className={cn(
                        'flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors',
                        moduleSubView[module.id] === 'assignments'
                          ? 'bg-primary-600 text-white shadow-sm'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                      )}
                    >
                      <ClipboardList size={14} />
                      <span>Assignments (3)</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-primary-500/20 text-primary-200">Pack</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setModuleSubView(prev => ({ ...prev, [module.id]: 'tasks' }))}
                      className={cn(
                        'flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors',
                        moduleSubView[module.id] === 'tasks'
                          ? 'bg-primary-600 text-white shadow-sm'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                      )}
                    >
                      <Wrench size={14} />
                      <span>Practical Tasks (4)</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-400">Workbook</span>
                    </button>
                  </div>

                  {(moduleSubView[module.id] || 'lessons') === 'lessons' && (
                    <>
                      {isSegmented && guide ? (
                        /* Segmented Guide Modules (e.g. Linux Module 1-8 Parts & Steps) */
                        <SegmentedModuleTree
                          module={module}
                          guide={guide}
                          openSubsections={openSubsections}
                          toggleSubsection={toggleSubsection}
                          guideCheckpoints={guideCheckpoints}
                          onCheckSubparts={onCheckSubparts}
                          onOpenLesson={onOpenLesson}
                          completed={completed}
                        />
                      ) : (
                        /* Standard Course Modules (e.g. c2-c20 and standard modules) */
                        <StandardModuleTree
                          module={module}
                          openSubsections={openSubsections}
                          toggleSubsection={toggleSubsection}
                          completed={completed}
                          onToggleLesson={onToggleLesson}
                          onOpenLesson={onOpenLesson}
                        />
                      )}

                      {/* Quick module activity action bar */}
                      <div className="mt-6 p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/80 dark:bg-gray-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <Sparkles size={16} className="text-primary-500 shrink-0" />
                          <div>
                            <p className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                              Module {module.order} Hands-on Practice
                            </p>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">
                              Includes 3 graded scenarios and 4 practical workbook verification tasks.
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setModuleSubView(prev => ({ ...prev, [module.id]: 'assignments' }))}
                            className="text-xs font-medium px-3 py-1.5 rounded-lg border border-primary-500/30 text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-950/30 transition-colors"
                          >
                            View 3 Assignments
                          </button>
                          <button
                            type="button"
                            onClick={() => setModuleSubView(prev => ({ ...prev, [module.id]: 'tasks' }))}
                            className="text-xs font-medium px-3 py-1.5 rounded-lg border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors"
                          >
                            View 4 Tasks
                          </button>
                        </div>
                      </div>
                    </>
                  )}

                  {moduleSubView[module.id] === 'assignments' && (
                    <ModuleActivitiesSection
                      courseId={course.id}
                      courseTitle={course.title}
                      moduleNumber={module.order}
                      moduleTitle={module.title}
                      userId={uid}
                      initialTab="assignments"
                    />
                  )}

                  {moduleSubView[module.id] === 'tasks' && (
                    <ModuleActivitiesSection
                      courseId={course.id}
                      courseTitle={course.title}
                      moduleNumber={module.order}
                      moduleTitle={module.title}
                      userId={uid}
                      initialTab="tasks"
                    />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Sub-component: Segmented Guide (Linux Module 1-8) ─────────────────────────
function SegmentedModuleTree({
  module,
  guide,
  openSubsections,
  toggleSubsection,
  guideCheckpoints,
  onCheckSubparts,
  onOpenLesson,
  completed,
}: {
  module: Module;
  guide: Lesson;
  openSubsections: Set<string>;
  toggleSubsection: (key: string) => void;
  guideCheckpoints: Record<string, string[]>;
  onCheckSubparts: (guideLesson: Lesson, ids: string[]) => void;
  onOpenLesson: (lesson: Lesson, moduleTitle: string, targetPosition?: { partId: string; step: number }) => void;
  completed: Set<string>;
}) {
  const parts = splitModule1Parts(guide.content || '', module.order).parts;
  const currentChecked = new Set(guideCheckpoints[guide.id] || []);

  return (
    <div className="relative pl-6 sm:pl-8 ml-2 sm:ml-4 border-l-2 border-gray-200 dark:border-gray-800 space-y-5">
      {parts.map((part, partIdx) => {
        const subKey = `${module.id}_${part.id}`;
        const isSubOpen = openSubsections.has(subKey);
        const isLastPart = partIdx === parts.length - 1;

        // Subpart counts
        const partDone = part.steps.filter((_, i) => currentChecked.has(subpartId(part, i))).length;
        const partTotal = part.steps.length;
        const isPartComplete = partDone === partTotal && partTotal > 0;

        return (
          <div key={part.id} className="relative">
            {/* Tree Branch Curved Elbow (└──) connecting to Level 2 */}
            <div
              className={cn(
                'absolute -left-[26px] sm:-left-[34px] top-4 w-5 sm:w-6 h-4 pointer-events-none',
                'border-b-2 border-l-2 border-gray-200 dark:border-gray-800 rounded-bl-xl',
                isLastPart && 'bg-white/50 dark:bg-[#0e1017]'
              )}
            />

            {/* Level 2: Sub-section Header */}
            <button
              type="button"
              className={cn(
                'w-full flex items-center justify-between p-3 sm:p-3.5 rounded-xl text-left transition-colors group',
                'bg-gray-100/70 dark:bg-[#161924] hover:bg-gray-200/60 dark:hover:bg-[#1d2232]',
                'border border-gray-200/80 dark:border-gray-800/60'
              )}
              aria-expanded={isSubOpen}
              onClick={() => toggleSubsection(subKey)}
            >
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <span className="text-gray-500 dark:text-gray-400 group-hover:text-primary-500 transition-colors">
                  {isSubOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                </span>
                <span className="text-sm sm:text-[15px] font-medium text-gray-900 dark:text-gray-100 truncate">
                  {part.title}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0 text-xs">
                {isPartComplete ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                    <CheckCircle2 size={14} /> Completed
                  </span>
                ) : (
                  <span className="text-gray-500 dark:text-gray-400 tabular-nums">
                    {partDone} / {partTotal}
                  </span>
                )}
              </div>
            </button>

            {/* Level 3: Steps within this Part */}
            {isSubOpen && (
              <div className="relative pl-6 sm:pl-8 ml-3 sm:ml-4 mt-2.5 border-l-2 border-gray-200/80 dark:border-gray-800/60 space-y-1">
                {part.steps.map((step, stepIdx) => {
                  const id = subpartId(part, stepIdx);
                  const isChecked = currentChecked.has(id);
                  const isLastStep = stepIdx === part.steps.length - 1;

                  return (
                    <div key={step.number} className="relative group">
                      {/* Tree Branch Curved Elbow (└──) connecting to Level 3 item */}
                      <div
                        className={cn(
                          'absolute -left-[26px] sm:-left-[34px] top-4 w-4 sm:w-5 h-3 pointer-events-none',
                          'border-b-2 border-l-2 border-gray-200/80 dark:border-gray-800/60 rounded-bl-md',
                          isLastStep && 'bg-white/50 dark:bg-[#0e1017]'
                        )}
                      />

                      {/* Row Card */}
                      <div
                        className={cn(
                          'flex items-center gap-3 py-2 px-3 rounded-lg transition-colors',
                          'hover:bg-gray-100 dark:hover:bg-[#181b28]',
                          isChecked && 'opacity-85'
                        )}
                      >
                        {/* Checkbox Target */}
                        <button
                          type="button"
                          className="shrink-0 p-1 -m-1 focus:outline-none"
                          onClick={e => {
                            e.stopPropagation();
                            const next = new Set(currentChecked);
                            if (next.has(id)) next.delete(id);
                            else next.add(id);
                            onCheckSubparts(guide, [...next]);
                          }}
                          aria-label={`Mark ${step.number}: ${step.title} as ${isChecked ? 'incomplete' : 'complete'}`}
                        >
                          <span
                            className={cn(
                              'w-5 h-5 rounded-[5px] border flex items-center justify-center transition-all',
                              isChecked
                                ? 'bg-primary-600 border-primary-600 text-white shadow-sm'
                                : 'border-gray-400 dark:border-gray-600 hover:border-primary-500 bg-white dark:bg-[#141722]'
                            )}
                          >
                            {isChecked && <Check size={13} strokeWidth={2.5} />}
                          </span>
                        </button>

                        {/* Title and open action */}
                        <button
                          type="button"
                          className="flex-1 min-w-0 text-left py-1 text-sm text-gray-800 dark:text-gray-200 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                          onClick={() => {
                            onOpenLesson(guide, `Module ${module.order} · ${module.title}`, {
                              partId: part.id,
                              step: stepIdx,
                            });
                          }}
                        >
                          <span className="font-normal leading-snug">
                            {step.title}
                          </span>
                        </button>

                        {/* Meta badge */}
                        <span className="hidden xs:inline-flex items-center gap-1 text-[11px] text-gray-400 dark:text-gray-500 tabular-nums shrink-0">
                          <Clock size={12} />
                          {step.minutes}m
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Sub-component: Standard Courses (e.g. Networking, Docker, etc.) ─────────
function StandardModuleTree({
  module,
  openSubsections,
  toggleSubsection,
  completed,
  onToggleLesson,
  onOpenLesson,
}: {
  module: Module;
  openSubsections: Set<string>;
  toggleSubsection: (key: string) => void;
  completed: Set<string>;
  onToggleLesson: (id: string) => void;
  onOpenLesson: (lesson: Lesson, title: string) => void;
}) {
  const subKey = `${module.id}_sub_0`;
  const isSubOpen = openSubsections.has(subKey);
  const doneCount = module.lessons.filter(l => completed.has(l.id)).length;
  const totalCount = module.lessons.length;
  const isComplete = doneCount === totalCount && totalCount > 0;

  return (
    <div className="relative pl-6 sm:pl-8 ml-2 sm:ml-4 border-l-2 border-gray-200 dark:border-gray-800 space-y-4">
      <div className="relative">
        {/* Tree Branch Curved Elbow (└──) connecting to Level 2 */}
        <div className="absolute -left-[26px] sm:-left-[34px] top-4 w-5 sm:w-6 h-4 pointer-events-none border-b-2 border-l-2 border-gray-200 dark:border-gray-800 rounded-bl-xl" />

        {/* Level 2: Sub-section Header */}
        <button
          type="button"
          className={cn(
            'w-full flex items-center justify-between p-3 sm:p-3.5 rounded-xl text-left transition-colors group',
            'bg-gray-100/70 dark:bg-[#161924] hover:bg-gray-200/60 dark:hover:bg-[#1d2232]',
            'border border-gray-200/80 dark:border-gray-800/60'
          )}
          aria-expanded={isSubOpen}
          onClick={() => toggleSubsection(subKey)}
        >
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <span className="text-gray-500 dark:text-gray-400 group-hover:text-primary-500 transition-colors">
              {isSubOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
            </span>
            <span className="text-sm sm:text-[15px] font-medium text-gray-900 dark:text-gray-100 truncate">
              {module.title.replace(/^\d+\.\s*/, '') || 'Core Concepts & Hands-on Practice'}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0 text-xs">
            {isComplete ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                <CheckCircle2 size={14} /> Completed
              </span>
            ) : (
              <span className="text-gray-500 dark:text-gray-400 tabular-nums">
                {doneCount} / {totalCount}
              </span>
            )}
          </div>
        </button>

        {/* Level 3: Individual Lessons */}
        {isSubOpen && (
          <div className="relative pl-6 sm:pl-8 ml-3 sm:ml-4 mt-2.5 border-l-2 border-gray-200/80 dark:border-gray-800/60 space-y-1">
            {module.lessons.map((lesson, lessonIdx) => {
              const isChecked = completed.has(lesson.id);
              const isLastLesson = lessonIdx === module.lessons.length - 1;

              return (
                <div key={lesson.id} className="relative group">
                  {/* Tree Branch Curved Elbow (└──) connecting to Level 3 lesson */}
                  <div
                    className={cn(
                      'absolute -left-[26px] sm:-left-[34px] top-4 w-4 sm:w-5 h-3 pointer-events-none',
                      'border-b-2 border-l-2 border-gray-200/80 dark:border-gray-800/60 rounded-bl-md',
                      isLastLesson && 'bg-white/50 dark:bg-[#0e1017]'
                    )}
                  />

                  {/* Lesson Row */}
                  <div
                    className={cn(
                      'flex items-center gap-3 py-2 px-3 rounded-lg transition-colors',
                      'hover:bg-gray-100 dark:hover:bg-[#181b28]',
                      isChecked && 'opacity-85'
                    )}
                  >
                    {/* Checkbox button */}
                    <button
                      type="button"
                      className="shrink-0 p-1 -m-1 focus:outline-none"
                      onClick={e => {
                        e.stopPropagation();
                        onToggleLesson(lesson.id);
                      }}
                      aria-label={`Mark ${lesson.title} as ${isChecked ? 'incomplete' : 'complete'}`}
                    >
                      <span
                        className={cn(
                          'w-5 h-5 rounded-[5px] border flex items-center justify-center transition-all',
                          isChecked
                            ? 'bg-primary-600 border-primary-600 text-white shadow-sm'
                            : 'border-gray-400 dark:border-gray-600 hover:border-primary-500 bg-white dark:bg-[#141722]'
                        )}
                      >
                        {isChecked && <Check size={13} strokeWidth={2.5} />}
                      </span>
                    </button>

                    {/* Lesson Title & click to open */}
                    <button
                      type="button"
                      className="flex-1 min-w-0 text-left py-1 text-sm text-gray-800 dark:text-gray-200 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                      onClick={() => onOpenLesson(lesson, `Module ${module.order} · ${module.title}`)}
                    >
                      <span className="font-normal leading-snug">
                        {lesson.title}
                      </span>
                    </button>

                    {/* Meta tags */}
                    <div className="flex items-center gap-2 shrink-0 text-[11px] text-gray-400 dark:text-gray-500">
                      {lesson.duration && (
                        <span className="hidden xs:inline-flex items-center gap-1 tabular-nums">
                          <Clock size={12} />
                          {lesson.duration}
                        </span>
                      )}
                      <span className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 uppercase text-[10px] tracking-wider font-medium">
                        {lesson.type}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
