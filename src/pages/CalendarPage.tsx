import React, { useState, useEffect } from 'react';
import {
  ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, AlertCircle,
  BookOpen, Flag, Megaphone, Video, Users, CheckCircle2, ExternalLink,
  Play, Sparkles, Filter, Plus, X, MessageSquare, Send, Mic, MicOff,
  Maximize2, Minimize2, Award, FileText, Radio, ArrowRight, Share2, Download
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import {
  liveClassSchedule,
  allAcademicEvents,
  LiveClassSession
} from '../data/classScheduleData';
import { formatDate, cn } from '../lib/utils';
import { getLocalDateString } from '../lib/userProgress';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export function CalendarPage() {
  const { user } = useAuth();

  // Current view: Month Grid, 6-7 PM Class Timetable, or Agenda List
  const [viewMode, setViewMode] = useState<'month' | 'timetable' | 'agenda'>('month');

  // Month navigation - set to November 2026 where the masterclass runs
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(new Date(2026, 10, 1)); // November 2026
  const [selectedDate, setSelectedDate] = useState<string | null>(getLocalDateString(today));

  // Filter types
  const [eventTypeFilter, setEventTypeFilter] = useState<'all' | 'live_class' | 'assignment' | 'exam'>('all');

  // Selected session for detailed view modal
  const [activeSession, setActiveSession] = useState<LiveClassSession | null>(null);

  // Virtual Live Classroom Simulator Modal
  const [isClassroomOpen, setIsClassroomOpen] = useState(false);
  const [currentClassroomSession, setCurrentClassroomSession] = useState<LiveClassSession>(liveClassSchedule[5]); // Default to Day 6
  const [chatMessages, setChatMessages] = useState<Array<{ sender: string; text: string; time: string; isInstructor?: boolean }>>([
    { sender: 'Mark Chen (Trainer)', text: 'Welcome everyone! Today we cover POSIX ACLs, chmod octal masks, and SUID/SGID bits.', time: '6:00 PM', isInstructor: true },
    { sender: 'Priya Sharma', text: 'Good evening Mark Sir, ready for the terminal lab!', time: '6:02 PM' },
    { sender: 'Rahul Verma', text: 'Will we practice setfacl on multi-user folders today?', time: '6:04 PM' },
    { sender: 'Mark Chen (Trainer)', text: 'Yes Rahul! We will simulate a shared /var/projects directory with alice and bob.', time: '6:05 PM', isInstructor: true },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isMicOn, setIsMicOn] = useState(false);
  const [hasMarkedAttendance, setHasMarkedAttendance] = useState(false);

  // Custom event creation modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [eventsList, setEventsList] = useState(allAcademicEvents);
  const [newEvent, setNewEvent] = useState({
    title: '',
    date: getLocalDateString(today),
    startTime: '6:00 PM',
    endTime: '7:00 PM',
    type: 'live_class' as any,
    description: '',
  });

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  // Filter events
  const filteredEvents = eventsList.filter(e => {
    if (eventTypeFilter === 'all') return true;
    return e.type === eventTypeFilter;
  });

  const getEventsForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return filteredEvents.filter(e => e.date === dateStr);
  };

  const selectedEvents = selectedDate ? filteredEvents.filter(e => e.date === selectedDate) : [];

  // Today's 6:00 PM - 7:00 PM Live Class (or the featured active class)
  const todayDateStr = getLocalDateString(today);
  const todaysClass = liveClassSchedule.find(c => c.date === todayDateStr) || liveClassSchedule[5]; // Day 6

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setChatMessages(prev => [
      ...prev,
      {
        sender: user?.name || 'You (Student)',
        text: chatInput,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    setChatInput('');
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.title) return;

    const createdEvent = {
      id: `ce_${Date.now()}`,
      title: newEvent.title,
      date: newEvent.date,
      type: newEvent.type,
      color: newEvent.type === 'live_class' ? '#8b5cf6' : '#ef4444',
      description: newEvent.description,
      userId: user?.id || 'all',
      startTime: newEvent.startTime,
      endTime: newEvent.endTime
    };

    setEventsList(prev => [...prev, createdEvent]);
    setIsCreateModalOpen(false);
    setNewEvent({
      title: '',
      date: getLocalDateString(today),
      startTime: '6:00 PM',
      endTime: '7:00 PM',
      type: 'live_class',
      description: '',
    });
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl mx-auto pb-12">
      {/* ─── 1. HERO BANNER: 6:00 PM - 7:00 PM LIVE CLASS BATCH ─── */}
      <div className="bg-gradient-to-r from-gray-950 via-purple-950 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-purple-800/40">
        <div className="absolute right-0 top-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-500/20 text-red-300 border border-red-500/40 animate-pulse">
                <Radio className="w-3.5 h-3.5 text-red-400" />
                DAILY BATCH: 6:00 PM – 7:00 PM IST
              </span>
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-200 border border-purple-400/30">
                <Video className="w-3.5 h-3.5 text-purple-300" />
                Live Instructor-Led Linux Masterclass
              </span>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-snug">
                {todaysClass.title}
              </h1>
              <p className="text-gray-300 text-sm mt-1.5 leading-relaxed">
                {todaysClass.description}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs">
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs">
                <span className="text-gray-400 block text-[10px] uppercase font-semibold">Time Slot</span>
                <span className="font-extrabold text-white flex items-center gap-1 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-purple-400" /> 6:00 PM – 7:00 PM
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs">
                <span className="text-gray-400 block text-[10px] uppercase font-semibold">Instructor</span>
                <span className="font-extrabold text-white truncate block mt-0.5">
                  {todaysClass.instructorName}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs">
                <span className="text-gray-400 block text-[10px] uppercase font-semibold">Auditorium</span>
                <span className="font-extrabold text-white truncate block mt-0.5">
                  Orivian Virtual Room A
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs">
                <span className="text-gray-400 block text-[10px] uppercase font-semibold">Session Status</span>
                <span className="font-extrabold text-green-400 flex items-center gap-1 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-ping" />
                  Live Classroom Ready
                </span>
              </div>
            </div>
          </div>

          {/* Action Join & Agenda Buttons */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 flex-shrink-0">
            <button
              onClick={() => {
                setCurrentClassroomSession(todaysClass);
                setIsClassroomOpen(true);
              }}
              className="px-6 py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-sm shadow-xl shadow-purple-900/40 flex items-center justify-center gap-2.5 transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Video className="w-5 h-5 fill-white text-purple-600" />
              <span>Join 6–7 PM Classroom</span>
            </button>

            <button
              onClick={() => setActiveSession(todaysClass)}
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4 text-purple-300" />
              <span>View Today's Agenda & Lab Notes</span>
            </button>
          </div>
        </div>
      </div>

      {/* ─── 2. VIEW TOGGLE & EVENT FILTER CONTROLS ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-2 border-b border-gray-200 dark:border-gray-800">
        {/* View Mode Pills */}
        <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800/80 p-1 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-x-auto no-scrollbar w-full sm:w-auto">
          <button
            onClick={() => setViewMode('month')}
            className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap flex-1 sm:flex-initial text-center ${
              viewMode === 'month'
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-900'
            }`}
          >
            📅 Monthly Calendar
          </button>
          <button
            onClick={() => setViewMode('timetable')}
            className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap flex-1 sm:flex-initial ${
              viewMode === 'timetable'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>6:00–7:00 PM Timetable</span>
          </button>
          <button
            onClick={() => setViewMode('agenda')}
            className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap flex-1 sm:flex-initial text-center ${
              viewMode === 'agenda'
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-900'
            }`}
          >
            📋 All 16 Classes List
          </button>
        </div>

        {/* Event Filter & Add Class Button */}
        <div className="flex items-center justify-between sm:justify-end gap-2">
          <div className="flex items-center gap-1 text-xs">
            <span className="text-gray-400 hidden md:inline">Filter:</span>
            <select
              value={eventTypeFilter}
              onChange={(e) => setEventTypeFilter(e.target.value as any)}
              className="text-xs py-1.5 px-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 font-semibold focus:outline-none"
            >
              <option value="all">All Events</option>
              <option value="live_class">6:00 PM Live Classes</option>
              <option value="assignment">Assignment Deadlines</option>
              <option value="exam">Official Exams</option>
            </select>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsCreateModalOpen(true)}
            className="text-xs py-1.5 px-3 flex items-center gap-1.5 font-bold"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Schedule Session</span>
          </Button>
        </div>
      </div>

      {/* ─── 3. MAIN CONTENT BASED ON VIEW MODE ─── */}

      {/* VIEW A: MONTHLY CALENDAR GRID */}
      {viewMode === 'month' && (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main calendar grid */}
          <Card className="lg:col-span-2 border border-gray-200 dark:border-gray-800 shadow-sm rounded-3xl overflow-hidden">
            <CardHeader className="bg-gray-50/70 dark:bg-gray-800/40 border-b border-gray-100 dark:border-gray-800">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-black text-gray-900 dark:text-white">
                    {MONTHS[month]} {year}
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    OrivianCampus Live Curriculum & Lab Calendar
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={prevMonth}
                    className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl transition-colors text-gray-600 dark:text-gray-300"
                    title="Previous month"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setCurrentDate(new Date(2026, 10, 1))}
                    className="px-3 py-1.5 text-xs font-bold text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded-xl transition-colors border border-purple-200 dark:border-purple-800"
                  >
                    Nov 2026
                  </button>
                  <button
                    onClick={nextMonth}
                    className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl transition-colors text-gray-600 dark:text-gray-300"
                    title="Next month"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </CardHeader>

            <CardBody className="p-2.5 sm:p-6">
              {/* Day headers */}
              <div className="grid grid-cols-7 mb-2 border-b border-gray-100 dark:border-gray-800 pb-2">
                {DAYS.map(d => (
                  <div key={d} className="text-center text-[10px] sm:text-xs font-extrabold text-gray-400 uppercase tracking-wider py-1">
                    {d}
                  </div>
                ))}
              </div>

              {/* Grid Cells */}
              <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
                {Array.from({ length: firstDay }).map((_, i) => (
                  <div key={`empty-${i}`} className="min-h-[54px] sm:min-h-20 rounded-xl sm:rounded-2xl bg-gray-50/40 dark:bg-gray-900/10 border border-transparent" />
                ))}

                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                  const dayEvents = getEventsForDay(day);
                  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const isToday = (today.getFullYear() === year && today.getMonth() === month && today.getDate() === day) ||
                    (year === 2026 && month === 10 && day === 7 && today.getFullYear() !== 2026);
                  const isSelected = dateStr === selectedDate;
                  const hasLiveClass = dayEvents.some(e => e.type === 'live_class');

                  return (
                    <div
                      key={day}
                      onClick={() => setSelectedDate(isSelected ? null : dateStr)}
                      className={cn(
                        'min-h-[58px] sm:min-h-22 rounded-xl sm:rounded-2xl p-1 sm:p-2 cursor-pointer transition-all border flex flex-col justify-between text-left relative',
                        isToday
                          ? 'bg-purple-50/80 dark:bg-purple-950/30 border-purple-400 dark:border-purple-600 ring-2 ring-purple-500/30'
                          : isSelected
                          ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-950/30 ring-2 ring-primary-500/20'
                          : 'border-gray-100 dark:border-gray-800/80 hover:border-gray-300 dark:hover:border-gray-700 hover:bg-gray-50/80 dark:hover:bg-gray-800/40'
                      )}
                    >
                      <div className="flex items-center justify-between gap-0.5">
                        <span className={cn(
                          'w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center rounded-full text-[11px] sm:text-xs font-bold',
                          isToday
                            ? 'bg-purple-600 text-white shadow-xs'
                            : isSelected
                            ? 'bg-primary-600 text-white'
                            : 'text-gray-700 dark:text-gray-300'
                        )}>
                          {day}
                        </span>
                        {hasLiveClass && (
                          <>
                            <span className="sm:hidden w-1.5 h-1.5 rounded-full bg-purple-500 flex-shrink-0" />
                            <span className="hidden sm:inline-block text-[10px] font-black px-1.5 py-0.2 rounded-md bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300">
                              6-7 PM
                            </span>
                          </>
                        )}
                      </div>

                      <div className="space-y-1 mt-1.5 overflow-hidden">
                        {dayEvents.slice(0, 2).map(event => (
                          <div
                            key={event.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              const lc = liveClassSchedule.find(c => c.id === event.id);
                              if (lc) {
                                setActiveSession(lc);
                              } else {
                                setSelectedDate(event.date);
                              }
                            }}
                            className={cn(
                              'text-[10px] truncate px-1.5 py-0.5 rounded-md font-semibold text-white shadow-2xs hover:brightness-110 transition-all cursor-pointer',
                              event.type === 'live_class'
                                ? 'bg-gradient-to-r from-purple-600 to-indigo-600'
                                : event.type === 'assignment'
                                ? 'bg-rose-500'
                                : event.type === 'exam'
                                ? 'bg-red-600'
                                : 'bg-amber-500'
                            )}
                            title={event.title}
                          >
                            {event.type === 'live_class' ? '🔴 6-7 PM Class' : event.title}
                          </div>
                        ))}
                        {dayEvents.length > 2 && (
                          <p className="text-[9px] text-gray-400 font-bold pl-0.5">
                            +{dayEvents.length - 2} more
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800 flex flex-wrap gap-4 items-center justify-between text-xs">
                <div className="flex flex-wrap gap-4">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-purple-600" />
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Daily 6:00–7:00 PM Live Class</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Assignment Deadlines</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-600" />
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Official Certification Exam</span>
                  </div>
                </div>

                <span className="text-purple-600 dark:text-purple-400 font-bold text-[11px]">
                  Batch Schedule: Monday–Saturday 6:00 PM
                </span>
              </div>
            </CardBody>
          </Card>

          {/* Sidebar: Selected Date Details & Upcoming 6-7 PM Classes */}
          <div className="space-y-5">
            {/* Selected Date Card */}
            {selectedDate && (
              <Card className="border border-purple-200/70 dark:border-purple-900/40 shadow-sm rounded-3xl overflow-hidden">
                <CardHeader className="bg-purple-50/60 dark:bg-purple-950/20 border-b border-purple-100 dark:border-purple-900/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-extrabold text-gray-900 dark:text-white text-sm">
                        Schedule for {formatDate(selectedDate)}
                      </h3>
                      <p className="text-[11px] text-purple-600 dark:text-purple-400 font-medium">
                        {selectedEvents.length} session{selectedEvents.length === 1 ? '' : 's'} scheduled
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedDate(null)}
                      className="text-xs text-gray-400 hover:text-gray-600"
                    >
                      Clear
                    </button>
                  </div>
                </CardHeader>

                <CardBody className="p-4 space-y-3">
                  {selectedEvents.length === 0 ? (
                    <div className="py-8 text-center text-xs text-gray-500">
                      No scheduled sessions on this day. Use the time for independent lab practice.
                    </div>
                  ) : (
                    selectedEvents.map(event => {
                      const isLiveClass = event.type === 'live_class';
                      const lc = liveClassSchedule.find(c => c.id === event.id);

                      return (
                        <div
                          key={event.id}
                          className={`p-3.5 rounded-2xl border transition-all ${
                            isLiveClass
                              ? 'bg-purple-50/50 dark:bg-purple-950/20 border-purple-200 dark:border-purple-900/50'
                              : 'bg-gray-50 dark:bg-gray-800/40 border-gray-200 dark:border-gray-800'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-1.5 mb-1">
                                <Badge variant={isLiveClass ? 'purple' : 'danger'} className="text-[9px] py-0 px-2 font-bold uppercase">
                                  {isLiveClass ? '6:00 PM – 7:00 PM' : event.type}
                                </Badge>
                                {isLiveClass && (
                                  <span className="text-[10px] font-semibold text-purple-600 dark:text-purple-400">
                                    Mark Chen
                                  </span>
                                )}
                              </div>
                              <h4 className="text-xs font-bold text-gray-900 dark:text-white leading-snug">
                                {event.title}
                              </h4>
                              {event.description && (
                                <p className="text-[11px] text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                                  {event.description}
                                </p>
                              )}
                            </div>
                          </div>

                          {isLiveClass && lc && (
                            <div className="mt-3 pt-2.5 border-t border-purple-200/60 dark:border-purple-900/40 flex items-center justify-between">
                              <button
                                onClick={() => setActiveSession(lc)}
                                className="text-xs text-purple-600 dark:text-purple-400 font-bold hover:underline"
                              >
                                View Agenda →
                              </button>

                              <button
                                onClick={() => {
                                  setCurrentClassroomSession(lc);
                                  setIsClassroomOpen(true);
                                }}
                                className="text-xs px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold flex items-center gap-1 shadow-xs"
                              >
                                <Video className="w-3.5 h-3.5" />
                                <span>Join Room</span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </CardBody>
              </Card>
            )}

            {/* Upcoming 6-7 PM Classes Quick List */}
            <Card className="border border-gray-200 dark:border-gray-800 shadow-sm rounded-3xl overflow-hidden">
              <CardHeader className="bg-gray-50/70 dark:bg-gray-800/40 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-gray-900 dark:text-white text-sm flex items-center gap-2">
                    <Video className="w-4 h-4 text-purple-600" />
                    <span>Upcoming 6–7 PM Sessions</span>
                  </h3>
                  <button onClick={() => setViewMode('timetable')} className="text-xs text-purple-600 font-bold hover:underline">
                    View Timetable
                  </button>
                </div>
              </CardHeader>

              <CardBody className="p-0">
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {liveClassSchedule.slice(5, 10).map(session => (
                    <div
                      key={session.id}
                      onClick={() => setActiveSession(session)}
                      className="p-3.5 hover:bg-purple-50/40 dark:hover:bg-purple-950/20 cursor-pointer transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-300 flex flex-col items-center justify-center flex-shrink-0 font-bold text-xs">
                          <span className="text-[9px] uppercase font-semibold">Nov</span>
                          <span className="text-sm font-black leading-none">{session.date.split('-')[2]}</span>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400">
                              6:00 PM – 7:00 PM
                            </span>
                            {session.status === 'live' && (
                              <span className="text-[9px] font-extrabold bg-red-500 text-white px-1.5 py-0.2 rounded-full animate-pulse">
                                LIVE NOW
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold text-gray-900 dark:text-white truncate mt-0.5">
                            {session.topicTitle}
                          </p>
                          <p className="text-[11px] text-gray-500 truncate mt-0.5">
                            {session.moduleName}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      )}

      {/* VIEW B: DEDICATED 6:00 PM – 7:00 PM WEEKLY TIMETABLE */}
      {viewMode === 'timetable' && (
        <Card className="border border-purple-200/80 dark:border-purple-900/40 shadow-sm rounded-3xl overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-purple-50/70 to-indigo-50/50 dark:from-purple-950/30 dark:to-indigo-950/20 border-b border-purple-100 dark:border-purple-900/30">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-purple-600" />
                  <h2 className="text-lg font-black text-gray-900 dark:text-white">
                    Official 6:00 PM – 7:00 PM Masterclass Timetable
                  </h2>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5">
                  Every weekday & Saturday interactive live terminal masterclass with senior DevOps architect Mark Chen
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Badge variant="purple" className="px-3 py-1 font-bold text-xs">
                  Batch: 6:00 PM – 7:00 PM IST
                </Badge>
              </div>
            </div>
          </CardHeader>

          <CardBody className="p-0 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[750px]">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/60 text-xs font-extrabold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Time Slot</th>
                  <th className="py-3 px-4">Module & Topic</th>
                  <th className="py-3 px-4">Instructor</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Classroom Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-xs">
                {liveClassSchedule.map((session, idx) => (
                  <tr
                    key={session.id}
                    className={`hover:bg-purple-50/40 dark:hover:bg-purple-950/20 transition-colors ${
                      session.status === 'live' ? 'bg-purple-50/70 dark:bg-purple-950/30 font-semibold' : ''
                    }`}
                  >
                    <td className="py-3.5 px-4 font-bold text-gray-900 dark:text-white whitespace-nowrap">
                      {formatDate(session.date)}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-purple-600 dark:text-purple-400 whitespace-nowrap">
                      {session.startTime} – {session.endTime}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-gray-900 dark:text-white">{session.topicTitle}</p>
                      <p className="text-[11px] text-gray-500 mt-0.5">{session.moduleName}</p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-gray-700 dark:text-gray-300">
                      {session.instructorName}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {session.status === 'live' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300">
                          <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
                          Live Now
                        </span>
                      ) : session.status === 'completed' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-green-100 text-green-700 dark:bg-green-950/60 dark:text-green-300">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Completed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                          <Clock className="w-3.5 h-3.5" />
                          Upcoming
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setActiveSession(session)}
                          className="px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                        >
                          Details
                        </button>

                        <button
                          onClick={() => {
                            setCurrentClassroomSession(session);
                            setIsClassroomOpen(true);
                          }}
                          className={`px-3 py-1.5 rounded-lg font-bold text-white flex items-center gap-1 shadow-xs transition-transform active:scale-95 ${
                            session.status === 'live'
                              ? 'bg-purple-600 hover:bg-purple-700 animate-pulse'
                              : 'bg-indigo-600 hover:bg-indigo-700'
                          }`}
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>{session.status === 'completed' ? 'Recording' : 'Join Room'}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardBody>
        </Card>
      )}

      {/* VIEW C: FULL AGENDA & ALL 16 CLASSES LIST */}
      {viewMode === 'agenda' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-gray-900 dark:text-white">
              Complete 16-Day Evening Class Curriculum (6:00 PM – 7:00 PM IST)
            </h2>
            <span className="text-xs text-gray-500">16 Total Classes · Days 1–16</span>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {liveClassSchedule.map((session, idx) => (
              <Card
                key={session.id}
                className="border border-gray-200 dark:border-gray-800 hover:border-purple-300 dark:hover:border-purple-700 transition-all rounded-3xl p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 flex flex-col items-center justify-center font-black flex-shrink-0">
                      <span className="text-[9px] uppercase font-semibold">Day</span>
                      <span className="text-base leading-none">{idx + 1}</span>
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="purple" className="text-[10px] py-0 px-2 font-bold">
                          6:00 PM – 7:00 PM
                        </Badge>
                        <span className="text-xs font-semibold text-gray-500">
                          {formatDate(session.date)}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-gray-900 dark:text-white mt-1">
                        {session.topicTitle}
                      </h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {session.moduleName}
                      </p>
                    </div>
                  </div>

                  {session.status === 'live' && (
                    <span className="w-3 h-3 rounded-full bg-red-500 animate-ping flex-shrink-0" />
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 space-y-2">
                  <p className="text-xs font-bold text-gray-700 dark:text-gray-300">Classroom Agenda:</p>
                  <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1 pl-4 list-disc">
                    {session.agendaPoints.slice(0, 3).map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                  <span className="text-xs text-gray-500 font-medium">
                    Trainer: <strong>{session.instructorName}</strong>
                  </span>

                  <button
                    onClick={() => {
                      setCurrentClassroomSession(session);
                      setIsClassroomOpen(true);
                    }}
                    className="text-xs px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold flex items-center gap-1.5 shadow-xs"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Enter Classroom</span>
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* ─── 4. INTERACTIVE VIRTUAL LIVE CLASSROOM MODAL (6:00 PM - 7:00 PM) ─── */}
      {isClassroomOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-gray-900 border border-gray-800 text-white rounded-2xl sm:rounded-3xl w-full max-w-6xl h-[94dvh] sm:h-[92vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Classroom Header */}
            <div className="p-3 sm:p-4 bg-gray-950 border-b border-gray-800 flex flex-wrap items-center justify-between gap-2 flex-shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-3 h-3 rounded-full bg-red-500 animate-ping flex-shrink-0" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider bg-red-500/20 text-red-400 px-2 sm:px-2.5 py-0.5 rounded-md border border-red-500/40">
                      LIVE BATCH (6:00 PM – 7:00 PM)
                    </span>
                    <span className="text-xs text-gray-400 hidden sm:inline">
                      Room: {currentClassroomSession.roomName}
                    </span>
                  </div>
                  <h2 className="text-sm sm:text-lg font-black text-white mt-0.5 truncate">
                    {currentClassroomSession.topicTitle}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => setHasMarkedAttendance(true)}
                  disabled={hasMarkedAttendance}
                  className={`text-xs px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all ${
                    hasMarkedAttendance
                      ? 'bg-green-600 text-white'
                      : 'bg-purple-600 hover:bg-purple-500 text-white'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{hasMarkedAttendance ? 'Attendance Verified (+50 XP)' : 'Mark Attendance'}</span>
                </button>

                <button
                  onClick={() => setIsClassroomOpen(false)}
                  className="p-2 hover:bg-gray-800 rounded-xl text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Classroom Main View: Terminal Screen Share + Live Chat Sidebar */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 overflow-y-auto lg:overflow-hidden">
              {/* Left 2 Cols: Simulated Terminal Screen Share & Instructor Video */}
              <div className="lg:col-span-2 flex flex-col bg-black p-4 overflow-y-auto justify-between border-b lg:border-b-0 lg:border-r border-gray-800">
                <div className="space-y-4">
                  {/* Instructor Picture-in-Picture & Stream Info */}
                  <div className="flex items-center justify-between bg-gray-900/90 rounded-2xl p-3 border border-gray-800">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center font-extrabold text-sm text-white shadow-md">
                        MC
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-bold text-white">{currentClassroomSession.instructorName}</p>
                          <Badge variant="purple" className="text-[9px] py-0 px-1.5">Trainer</Badge>
                        </div>
                        <p className="text-[11px] text-gray-400">Screen Sharing Terminal · 1080p 60fps</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <span className="flex items-center gap-1 text-green-400">
                        <Users className="w-3.5 h-3.5" /> 42 Students Joined
                      </span>
                    </div>
                  </div>

                  {/* Terminal Screen Share Box */}
                  <div className="rounded-2xl border border-gray-800 bg-[#0b0f17] overflow-hidden shadow-2xl font-mono text-xs">
                    <div className="bg-[#131924] px-4 py-2.5 border-b border-gray-800 flex items-center justify-between text-gray-400">
                      <span className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56] inline-block" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e] inline-block" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f] inline-block" />
                        <span className="text-[11px] text-gray-300 font-semibold ml-2">
                          root@learnhub-training:~# ({currentClassroomSession.topicTitle || 'Live Lab Stream'})
                        </span>
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-bold text-emerald-400 px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-800/50">
                          ● BROADCASTING
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono">
                          {currentClassroomSession.startTime} – {currentClassroomSession.endTime}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 sm:p-5 space-y-2 text-gray-200 leading-relaxed font-mono overflow-x-auto text-[11px] sm:text-xs">
                      {currentClassroomSession.moduleNumber === 4 ? (
                        <>
                          <p className="text-emerald-400/90 font-semibold"># Module 4 Live Demo: Process Triage &amp; Systemd Management</p>
                          <p><span className="text-purple-400 font-bold">root@learnhub:~#</span> <span className="text-yellow-300">ps</span> aux --sort=-%cpu | head -n 4</p>
                          <p className="text-gray-400">USER       PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND</p>
                          <p className="text-indigo-200 font-medium">deploy    2456 94.2  1.8 120480 34500 pts/0    R+   12:30   0:45 python3 worker.py</p>
                          <p className="text-gray-300">www-data  1200  0.2  0.5  48920 12080 ?        S    10:00   0:01 nginx: worker process</p>
                          <p><span className="text-purple-400 font-bold">root@learnhub:~#</span> <span className="text-yellow-300">renice</span> 15 -p 2456</p>
                          <p className="text-gray-400">2456 (process ID) old priority 0, new priority 15</p>
                          <p><span className="text-purple-400 font-bold">root@learnhub:~#</span> <span className="text-yellow-300">systemctl</span> status myapp.service</p>
                          <p className="text-emerald-400">● myapp.service - Python Production Application</p>
                          <p className="text-gray-400">     Loaded: loaded (/etc/systemd/system/myapp.service; enabled)</p>
                          <p className="text-emerald-300 font-semibold">     Active: active (running) since Sun 2026-11-08 12:00:00 IST</p>
                          <p className="text-emerald-400/90 animate-pulse"># Notice automatic restart policy and CPU quota in action!</p>
                          <p><span className="text-purple-400 font-bold">root@learnhub:~#</span> <span className="animate-pulse">_</span></p>
                        </>
                      ) : (
                        <>
                          <p className="text-emerald-400/90 font-semibold"># Live Demonstration: {currentClassroomSession.topicTitle}</p>
                          <p><span className="text-purple-400 font-bold">root@learnhub:~#</span> <span className="text-yellow-300">ls</span> -ld /var/projects/finances</p>
                          <p className="text-gray-400">drwxr-x--- 3 root finance 4096 Nov 8 18:05 /var/projects/finances</p>
                          <p><span className="text-purple-400 font-bold">root@learnhub:~#</span> <span className="text-yellow-300">setfacl</span> -m u:alice:rwx /var/projects/finances</p>
                          <p><span className="text-purple-400 font-bold">root@learnhub:~#</span> <span className="text-yellow-300">getfacl</span> /var/projects/finances</p>
                          <p className="text-indigo-300"># file: var/projects/finances</p>
                          <p className="text-indigo-300"># owner: root</p>
                          <p className="text-indigo-300"># group: finance</p>
                          <p className="text-indigo-300">user::rwx</p>
                          <p className="text-yellow-300 font-bold">user:alice:rwx</p>
                          <p className="text-indigo-300">group::r-x</p>
                          <p className="text-indigo-300">mask::rwx</p>
                          <p className="text-indigo-300">other::---</p>
                          <p className="text-emerald-400/90 animate-pulse"># Notice how alice has full read-write-execute without altering group!</p>
                          <p><span className="text-purple-400 font-bold">root@learnhub:~#</span> <span className="animate-pulse">_</span></p>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom Media Controls Bar */}
                <div className="pt-3 border-t border-gray-800 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsMicOn(prev => !prev)}
                      className={`p-2.5 rounded-xl border flex items-center gap-1.5 font-bold transition-all ${
                        isMicOn
                          ? 'bg-red-600 text-white border-red-500'
                          : 'bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700'
                      }`}
                    >
                      {isMicOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                      <span>{isMicOn ? 'Mute Mic' : 'Unmute Mic'}</span>
                    </button>

                    <div className="text-[11px] text-gray-400 pl-2 hidden sm:block">
                      Press Spacebar to push-to-talk
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-purple-400 font-bold">
                      Class Duration: 60 mins (6:00 – 7:00 PM)
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Col: Live Classroom Chat & Q&A */}
              <div className="flex flex-col bg-gray-950 border-gray-800 h-full overflow-hidden">
                <div className="p-3.5 border-b border-gray-800 flex items-center justify-between bg-gray-900/60">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-purple-400" />
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                      Live Classroom Chat
                    </h3>
                  </div>
                  <span className="text-[11px] text-gray-400">42 Online</span>
                </div>

                {/* Chat Message List */}
                <div className="flex-1 p-3.5 space-y-3 overflow-y-auto">
                  {chatMessages.map((msg, i) => (
                    <div
                      key={i}
                      className={`p-2.5 rounded-2xl text-xs space-y-1 ${
                        msg.isInstructor
                          ? 'bg-purple-950/40 border border-purple-800/50 text-purple-200'
                          : 'bg-gray-900 border border-gray-800 text-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <span className={`font-bold ${msg.isInstructor ? 'text-purple-300 font-black' : 'text-gray-400'}`}>
                          {msg.sender}
                        </span>
                        <span className="text-gray-500">{msg.time}</span>
                      </div>
                      <p className="leading-relaxed">{msg.text}</p>
                    </div>
                  ))}
                </div>

                {/* Chat Input Bar */}
                <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-800 bg-gray-900/80 flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask trainer Mark a question..."
                    className="flex-1 bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                  />
                  <button
                    type="submit"
                    className="p-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── 5. CLASS AGENDA & DETAILS MODAL ─── */}
      {activeSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl space-y-0">
            <div className="p-6 bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
              <div className="flex items-center justify-between">
                <Badge variant="purple" className="bg-white/20 text-white border-none font-bold text-xs">
                  {activeSession.startTime} – {activeSession.endTime} IST
                </Badge>
                <button
                  onClick={() => setActiveSession(null)}
                  className="p-1.5 hover:bg-white/10 rounded-xl transition-colors text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <h2 className="text-xl font-black mt-2 text-white">
                {activeSession.topicTitle}
              </h2>
              <p className="text-purple-100 text-xs mt-1">
                {activeSession.moduleName} · {formatDate(activeSession.date)}
              </p>
            </div>

            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Session Overview</h4>
                <p className="text-xs text-gray-700 dark:text-gray-300 mt-1 leading-relaxed">
                  {activeSession.description}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Classroom Agenda & Objectives</h4>
                <ul className="text-xs text-gray-700 dark:text-gray-300 mt-2 space-y-1.5 list-disc pl-4">
                  {activeSession.agendaPoints.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Prerequisites</h4>
                <div className="flex flex-wrap gap-2 mt-2">
                  {activeSession.prerequisites.map((pr, i) => (
                    <span key={i} className="text-xs bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-lg text-gray-700 dark:text-gray-300 font-medium">
                      ✓ {pr}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/40 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-gray-900 dark:text-white">Instructor: {activeSession.instructorName}</p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">{activeSession.instructorTitle}</p>
                </div>
                <Badge variant="purple" className="text-xs font-bold">Orivian Labs Lead</Badge>
              </div>
            </div>

            <div className="p-4 bg-gray-50 dark:bg-gray-800/60 border-t border-gray-100 dark:border-gray-800 flex items-center justify-end gap-3">
              <Button variant="ghost" onClick={() => setActiveSession(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  setCurrentClassroomSession(activeSession);
                  setActiveSession(null);
                  setIsClassroomOpen(true);
                }}
                className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700"
              >
                <Video className="w-4 h-4" />
                <span>Launch Virtual Classroom</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ─── 6. SCHEDULE / ADD CLASS MODAL ─── */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
              <div>
                <h3 className="font-extrabold text-base text-gray-900 dark:text-white">
                  Schedule New Class or Study Slot
                </h3>
                <p className="text-xs text-gray-500">Add an academic event to the OrivianCampus timetable</p>
              </div>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">Session Title</label>
                <Input
                  value={newEvent.title}
                  onChange={e => setNewEvent({ ...newEvent, title: e.target.value })}
                  placeholder="e.g. 6:00 PM Class · Network Security & Firewalls"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">Date</label>
                  <Input
                    type="date"
                    value={newEvent.date}
                    onChange={e => setNewEvent({ ...newEvent, date: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">Event Type</label>
                  <select
                    value={newEvent.type}
                    onChange={e => setNewEvent({ ...newEvent, type: e.target.value as any })}
                    className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs font-semibold"
                  >
                    <option value="live_class">6:00 PM Live Class</option>
                    <option value="assignment">Assignment Deadline</option>
                    <option value="milestone">Project Milestone</option>
                    <option value="exam">Certification Exam</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">Start Time</label>
                  <Input
                    value={newEvent.startTime}
                    onChange={e => setNewEvent({ ...newEvent, startTime: e.target.value })}
                    placeholder="6:00 PM"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">End Time</label>
                  <Input
                    value={newEvent.endTime}
                    onChange={e => setNewEvent({ ...newEvent, endTime: e.target.value })}
                    placeholder="7:00 PM"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1">Description</label>
                <textarea
                  value={newEvent.description}
                  onChange={e => setNewEvent({ ...newEvent, description: e.target.value })}
                  rows={2}
                  className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs"
                  placeholder="Class objectives, lab prerequisites, or meeting link..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="ghost" onClick={() => setIsCreateModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" className="bg-purple-600 hover:bg-purple-700">
                  Save to Schedule
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
