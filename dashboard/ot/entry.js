import '../../shared/clean-url.js'; // clean URLs: must stay the first import
// The OT page: the lesson player by default; the full syllabus at ?view=syllabus
// (or if no lessons are built).
import { LESSONS } from './course.js';

const syllabus = new URLSearchParams(location.search).get('view') === 'syllabus';
if (!LESSONS.length || syllabus) import('./overview.js');
else import('./main.js');
