import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Terminal, Sparkles, ExternalLink } from 'lucide-react';
import { LinuxBasicsExperience } from '../components/linuxBasics/LinuxBasicsExperience';

export function LinuxBasicsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const subtopicParam = searchParams.get('subtopic') || 'subtopic-1';

  return (
    <div className="w-full h-full flex flex-col bg-gray-950 text-gray-100">
      {/* Top Breadcrumb & Bar */}
      <header className="h-12 border-b border-gray-800 bg-gray-900/60 px-4 sm:px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3 text-xs">
          <button
            onClick={() => navigate('/courses/c1')}
            className="flex items-center gap-1.5 text-gray-400 hover:text-white transition-colors py-1 px-2 rounded-lg hover:bg-gray-800"
          >
            <ArrowLeft size={14} />
            <span>Back to Linux Track</span>
          </button>
          <span className="text-gray-700">/</span>
          <span className="text-gray-400 hidden sm:inline">Linux (c1)</span>
          <span className="text-gray-700 hidden sm:inline">/</span>
          <span className="text-primary-400 font-semibold flex items-center gap-1">
            <Sparkles size={13} />
            Topic 01: Linux Basics (Interactive Walkthrough)
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <button
            onClick={() => navigate('/sandbox')}
            className="hidden md:flex items-center gap-1.5 text-gray-400 hover:text-white px-2.5 py-1 rounded-lg hover:bg-gray-800 transition-colors"
          >
            <Terminal size={14} className="text-emerald-400" />
            <span>Open Practice Lab</span>
          </button>
        </div>
      </header>

      {/* Main Experience View */}
      <div className="flex-1 w-full min-h-0">
        <LinuxBasicsExperience initialSubtopicId={subtopicParam} />
      </div>
    </div>
  );
}
