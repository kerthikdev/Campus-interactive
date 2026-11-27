import React from 'react';
import {ArrowRight, BookOpen, ChevronDown} from 'lucide-react';
import type {Course, Lesson} from '../../types';
import {splitModule1Parts} from '../../lib/module1Parts';

// Teaching preparation is read-only. Student completion controls belong to the learner workspace.
export function TeachingCourseTree({course, onOpenLesson}: {course: Course; onOpenLesson: (lesson: Lesson, title: string, position?: {partId: string; step: number}) => void}) {
  return <div className="teaching-course-tree">{course.modules.map((module, index) => <details className="workspace-panel teaching-module" key={module.id} open={index === 0}>
    <summary className="teaching-module-summary"><span className="teaching-module-index">Module {module.order}</span><strong>{module.title}</strong><small>{module.lessons.length} learning resource{module.lessons.length===1?'':'s'}</small><ChevronDown size={17}/></summary>
    <div className="teaching-module-resources">{module.lessons.map(lesson => {
      const parts = /^l_[1-9]_guide$/.test(lesson.id) ? splitModule1Parts(lesson.content || '', module.order).parts : [];
      return <section className="teaching-resource-block" key={lesson.id}><button className="teaching-resource" onClick={() => onOpenLesson(lesson, `Module ${module.order} · ${module.title}`)}><span className="teaching-resource-icon"><BookOpen size={18}/></span><span><strong>{lesson.title}</strong><small>{lesson.type === 'quiz' ? 'Preview assessment material' : 'Preview learning material'}</small></span><ArrowRight size={17}/></button>{parts.length > 0 && <div className="teaching-part-grid">{parts.map((part, i) => <details key={part.id}><summary><span>{String(i + 1).padStart(2, '0')}</span><strong>{part.title}</strong><small>{part.steps.length} subparts</small><ChevronDown size={15}/></summary><ol>{part.steps.map((step, j) => <li key={step.number}><button onClick={() => onOpenLesson(lesson, `Module ${module.order} · ${module.title}`, {partId: part.id, step: j})}><span>{step.number}</span>{step.title}<ArrowRight size={13}/></button></li>)}</ol></details>)}</div>}</section>;
    })}</div>
  </details>)}</div>;
}
