import re

with open('/Users/kerthik/Downloads/Playground/learnhub/src/pages/DashboardPage.tsx') as f:
    content = f.read()

# 1. Update imports
new_imports = '''import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen, ClipboardList, CheckSquare, TrendingUp, Clock, Star,
  Users, Award, Flame, Zap, Bell, ArrowRight, Calendar,
  BarChart3, GraduationCap, FileText, AlertCircle, Target,
  Activity, Play, Pause, RotateCcw, ShieldCheck, CheckCircle2,
  Lock, Unlock, Sparkles, Check, ChevronRight, Timer, Hourglass,
  Layers, ChevronLeft
} from 'lucide-react';'''

content = re.sub(r"import React.*?from 'lucide-react';", new_imports, content, flags=re.DOTALL)

# 2. Define the new StudentDashboard implementation
new_student_dashboard = '''function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // ─── 1. ENROLLMENT STATE ──────────────────────────────────────────────────
  const [isEnrolled, setIsEnrolled] = useState<boolean>(() => {
    const stored = localStorage.getItem('learnhub_linux_enrolled');
    return stored === null ? true : stored === 'true';
  });

  const handleEnroll = () => {
    setIsEnrolled(true);
    localStorage.setItem('learnhub_linux_enrolled', 'true');
  };

  const handleUnenroll = () => {
    setIsEnrolled(false);
    localStorage.setItem('learnhub_linux_enrolled', 'false');
  };

  // ─── 2. DAILY TIME YOU SPEND & STUDY TIMER ────────────────────────────────
  const [todayMinutes, setTodayMinutes] = useState<number>(165); // 2h 45m initial
  const [dailyGoalMinutes] = useState<number>(180); // 3h daily goal
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [timerSeconds, setTimerSeconds] = useState<number>(2712); // 45m 12s active session

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimerSeconds(prev => {
          const next = prev + 1;
          if (next % 60 === 0) {
            setTodayMinutes(m => m + 1);
          }
          return next;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning]);

  const addTime = (mins: number) => {
    setTodayMinutes(prev => prev + mins);
    setTimerSeconds(prev => prev + mins * 60);
  };

  const formatTimer = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDuration = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
  };

  const dailyGoalPct = Math.min(100, Math.round((todayMinutes / dailyGoalMinutes) * 100));

  // ─── 3. DAILY STREAKS ON THE CALENDAR ─────────────────────────────────────
  const [selectedStreakDay, setSelectedStreakDay] = useState<number>(5);
  const streakDays = [
    { day: 1, label: 'Sun', studiedMins: 135, lessons: '1. User & Group Management', completed: true },
    { day: 2, label: 'Mon', studiedMins: 190, lessons: '2. File & Directory Management', completed: true },
    { day: 3, label: 'Tue', studiedMins: 110, lessons: '3. File Permission Management', completed: true },
    { day: 4, label: 'Wed', studiedMins: 240, lessons: '4. Process & Service Daemons', completed: true },
    { day: 5, label: 'Thu', studiedMins: todayMinutes, lessons: 'Today: 16 Core Linux Management Areas', completed: true, isToday: true },
    { day: 6, label: 'Fri', studiedMins: 0, lessons: 'Upcoming: Lab 1 Submission', completed: false },
    { day: 7, label: 'Sat', studiedMins: 0, lessons: 'Upcoming: LVM Storage Engine', completed: false },
  ];

  // ─── 4. COURSE & STATS DERIVATION ─────────────────────────────────────────
  const linuxCourse = mockCourses[0];
  const myAssignments = mockAssignments.filter(a => a.assignedTo.includes(user?.id || ''));
  const pendingAssignments = myAssignments.filter(a => a.status === 'published' || a.status === 'in_progress');
  const completedAssignments = myAssignments.filter(a => a.status === 'completed');
  const myTasks = mockTasks.filter(t => t.userId === user?.id);
  const todayTasks = myTasks.filter(t => t.status !== 'completed').slice(0, 3);
  const upcomingDeadlines = myAssignments
    .filter(a => a.status !== 'completed' && getDaysUntil(a.deadline) >= 0)
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 4);

  const weeklyTimeChart = [
    { day: 'Sun', hours: 2.25 },
    { day: 'Mon', hours: 3.16 },
    { day: 'Tue', hours: 1.83 },
    { day: 'Wed', hours: 4.0 },
    { day: 'Thu', hours: Number((todayMinutes / 60).toFixed(2)) },
    { day: 'Fri', hours: 0 },
    { day: 'Sat', hours: 0 },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ─── 1. SIMULATION TOGGLE & GREETING HERO ─── */}
      <div className="bg-gradient-to-r from-gray-900 via-primary-950 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-orange-500/20 text-orange-300 border border-orange-400/30">
                <Flame className="w-3.5 h-3.5 fill-orange-400 text-orange-400" />
                {user?.streak || 7}-Day Active Streak!
              </span>
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-primary-500/20 text-primary-200 border border-primary-400/30">
                <Clock className="w-3.5 h-3.5 text-primary-300" />
                {formatDuration(todayMinutes)} Spent Today
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold mb-1">
              Welcome back, {user?.name?.split(' ')[0]}! 👋
            </h1>
            <p className="text-gray-300 text-sm max-w-xl">
              {isEnrolled
                ? `You're making solid progress on the 16 Linux Management disciplines. Today's goal is ${formatDuration(dailyGoalMinutes)}.`
                : 'Please complete your course enrollment below to unlock the Linux management labs and tracking.'}
            </p>
          </div>

          {/* Quick interactive test pill */}
          <div className="flex items-center gap-3 self-start md:self-center bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10">
            <div className="text-right">
              <p className="text-xs text-gray-300">Linux Enrollment Status</p>
              <p className="text-xs font-extrabold text-white">
                {isEnrolled ? '✓ Enrolled & Active' : '⚠ Action Required'}
              </p>
            </div>
            <button
              onClick={isEnrolled ? handleUnenroll : handleEnroll}
              className={`text-xs px-3 py-1.5 rounded-xl font-bold transition-all shadow-sm ${
                isEnrolled
                  ? 'bg-white/20 text-white hover:bg-white/30'
                  : 'bg-primary-500 text-white hover:bg-primary-600 animate-pulse'
              }`}
              title="Click to toggle enrollment status simulation"
            >
              {isEnrolled ? 'Simulate Unenroll' : 'Simulate Enroll'}
            </button>
          </div>
        </div>
      </div>

      {/* ─── 2. ENROLLMENT FIRST BANNER (IF NOT ENROLLED) ─── */}
      {!isEnrolled && (
        <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-red-500/10 border-2 border-orange-400/40 dark:border-orange-500/30 rounded-3xl p-6 sm:p-7 shadow-lg animate-bounce-subtle">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="flex items-center gap-2">
                <Badge variant="warning" className="px-3 py-0.5 text-xs font-bold uppercase tracking-wider">
                  Step 1: First Need to Enroll
                </Badge>
                <span className="text-xs font-semibold text-orange-600 dark:text-orange-400 flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5" /> Full Curriculum Locked
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
                Enroll in Module 1: Complete Linux System Administration & Management
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                Before accessing your 16 Linux management areas, terminal labs, automated daily streak tracking, and graded server assignments, you must first enroll in this masterclass.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-xs font-semibold text-gray-700 dark:text-gray-300">
                <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-green-500" /> 16 Server Disciplines</span>
                <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-green-500" /> 4 Graded Lab Assignments</span>
                <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-green-500" /> Daily Streak Calendar</span>
                <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-green-500" /> Study Time Tracker</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 flex-shrink-0">
              <button
                onClick={handleEnroll}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-700 hover:to-indigo-700 text-white font-extrabold text-sm shadow-xl shadow-primary-500/25 flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95"
              >
                <Sparkles className="w-4 h-4 text-yellow-300" />
                Enroll in Linux Course (Free 1-Click)
              </button>
              <p className="text-[11px] text-center text-gray-500 dark:text-gray-400">
                Immediate access to all lessons & assignments
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ─── 3. ENROLLED COURSE QUICK ACCESS (IF ENROLLED) ─── */}
      {isEnrolled && (
        <div className="bg-gradient-to-br from-primary-50 to-indigo-50 dark:from-primary-950/40 dark:to-indigo-950/30 border border-primary-200 dark:border-primary-800 rounded-3xl p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-primary-600 text-white flex items-center justify-center flex-shrink-0 shadow-md">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="purple" className="text-[10px] py-0 px-2 font-bold uppercase">
                    Active Learning Track
                  </Badge>
                  <span className="text-xs text-green-600 dark:text-green-400 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Enrolled
                  </span>
                </div>
                <h3 className="font-extrabold text-gray-900 dark:text-white text-base sm:text-lg">
                  {linuxCourse.title}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Instructor: {linuxCourse.instructorName} · 16 Core Management Areas
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate(`/courses/${linuxCourse.id}`)}
                className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-sm transition-all"
              >
                <Play className="w-3.5 h-3.5 fill-white" /> Continue Learning
              </button>
              <button
                onClick={() => navigate('/courses')}
                className="px-4 py-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-xs sm:text-sm font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                View Syllabus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── 4. DAILY STREAKS ON CALENDAR & DAILY TIME SPENT TRACKER (SIDE-BY-SIDE) ─── */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* CARD A: DAILY STREAKS ON THE CALENDAR */}
        <Card className="border border-gray-100 dark:border-gray-800 shadow-md overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-orange-50/60 to-amber-50/40 dark:from-orange-950/20 dark:to-amber-950/10 border-b border-orange-100/60 dark:border-orange-900/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-orange-100 dark:bg-orange-900/40 text-orange-600 flex items-center justify-center">
                  <Flame className="w-5 h-5 fill-orange-500 text-orange-500" />
                </div>
                <div>
                  <h2 className="font-extrabold text-gray-900 dark:text-white text-base">
                    Daily Streaks on Calendar
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Keep your continuous learning streak alive every single day
                  </p>
                </div>
              </div>
              <Badge variant="warning" className="font-extrabold text-xs px-2.5 py-1">
                🔥 7 Days
              </Badge>
            </div>
          </CardHeader>

          <CardBody className="p-5 space-y-5">
            {/* Streak Metrics Bar */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-2xl bg-orange-50/60 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/30">
                <p className="text-xs text-gray-500 dark:text-gray-400">Current Streak</p>
                <p className="text-xl font-black text-orange-600 dark:text-orange-400">7 Days 🔥</p>
              </div>
              <div className="p-3 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30">
                <p className="text-xs text-gray-500 dark:text-gray-400">Longest Streak</p>
                <p className="text-xl font-black text-indigo-600 dark:text-indigo-400">14 Days ⚡</p>
              </div>
              <div className="p-3 rounded-2xl bg-green-50/60 dark:bg-green-950/20 border border-green-100 dark:border-green-900/30">
                <p className="text-xs text-gray-500 dark:text-gray-400">Streak Freeze</p>
                <p className="text-xl font-black text-green-600 dark:text-green-400">2 Active 🛡️</p>
              </div>
            </div>

            {/* Interactive Weekly Streak Calendar Strip */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                  November 2026 · This Week's Streak
                </span>
                <span className="text-xs text-primary-600 dark:text-primary-400 font-semibold">
                  5/7 Days Active
                </span>
              </div>

              <div className="grid grid-cols-7 gap-2">
                {streakDays.map((sd) => {
                  const isSelected = selectedStreakDay === sd.day;
                  return (
                    <button
                      key={sd.day}
                      onClick={() => setSelectedStreakDay(sd.day)}
                      className={`flex flex-col items-center p-2.5 rounded-2xl border transition-all text-center relative ${
                        sd.isToday
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-950/40 ring-2 ring-primary-500/30'
                          : sd.completed
                          ? 'border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-950/20 hover:border-green-300'
                          : 'border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/40 opacity-60'
                      } ${isSelected ? 'scale-105 shadow-md' : ''}`}
                    >
                      <span className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase">
                        {sd.label}
                      </span>
                      <span className={`text-sm font-extrabold my-1 ${
                        sd.isToday ? 'text-primary-600 dark:text-primary-400' : 'text-gray-900 dark:text-white'
                      }`}>
                        {sd.day}
                      </span>
                      {sd.completed ? (
                        <div className="w-5 h-5 rounded-full bg-orange-500 text-white flex items-center justify-center text-[10px] shadow-sm">
                          🔥
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-[10px] text-gray-400">
                          ·
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Day Streak Detail */}
            {selectedStreakDay && (
              <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 text-xs">
                {(() => {
                  const detail = streakDays.find(d => d.day === selectedStreakDay);
                  if (!detail) return null;
                  return (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white">
                          Nov {detail.day} ({detail.label}): {detail.completed ? 'Streak Maintained ✓' : 'Upcoming Day'}
                        </p>
                        <p className="text-gray-500 dark:text-gray-400 mt-0.5">
                          {detail.lessons} · Time: <span className="font-semibold text-primary-600">{formatDuration(detail.studiedMins)}</span>
                        </p>
                      </div>
                      {detail.completed && (
                        <Badge variant="success" className="text-[10px] font-bold">
                          +50 XP
                        </Badge>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Streak Milestone Progress */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-gray-600 dark:text-gray-300 font-medium">Next Milestone: 14-Day Streak</span>
                <span className="font-bold text-indigo-600">7 of 14 Days (50%)</span>
              </div>
              <Progress value={50} size="sm" color="warning" />
            </div>
          </CardBody>
        </Card>

        {/* CARD B: DAILY TIME YOU SPEND & LIVE STUDY TIMER */}
        <Card className="border border-gray-100 dark:border-gray-800 shadow-md overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-indigo-50/60 to-primary-50/40 dark:from-indigo-950/20 dark:to-primary-950/10 border-b border-indigo-100/60 dark:border-indigo-900/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-extrabold text-gray-900 dark:text-white text-base">
                    Daily Time You Spend
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Live focus timer & daily learning hours tracking
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300">
                Goal: {formatDuration(dailyGoalMinutes)}
              </span>
            </div>
          </CardHeader>

          <CardBody className="p-5 space-y-5">
            {/* Time Metrics & Goal Radial/Bar */}
            <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-primary-500/5 border border-indigo-200/60 dark:border-indigo-900/40">
              <div>
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Today's Time Spent
                </p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl font-black text-gray-900 dark:text-white">
                    {formatDuration(todayMinutes)}
                  </span>
                  <span className="text-xs font-semibold text-primary-600 dark:text-primary-400">
                    / {formatDuration(dailyGoalMinutes)} Target
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {dailyGoalPct >= 100 ? '🎉 Daily goal accomplished!' : `${formatDuration(dailyGoalMinutes - todayMinutes)} remaining to hit goal`}
                </p>
              </div>

              {/* Circular Percentage */}
              <div className="relative w-16 h-16 flex items-center justify-center flex-shrink-0">
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                  <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#e5e7eb" strokeWidth="3.5" />
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#6366f1"
                    strokeWidth="3.5"
                    strokeDasharray={`${dailyGoalPct}, 100`}
                  />
                </svg>
                <span className="absolute text-xs font-black text-primary-600 dark:text-primary-400">
                  {dailyGoalPct}%
                </span>
              </div>
            </div>

            {/* Live Focus Session Timer */}
            <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${isTimerRunning ? 'bg-green-500 animate-ping' : 'bg-gray-400'}`} />
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                    Live Study Stopwatch:
                  </span>
                </div>
                <span className="font-mono text-base font-extrabold text-primary-600 dark:text-primary-400">
                  {formatTimer(timerSeconds)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setIsTimerRunning(prev => !prev)}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 shadow-sm transition-all ${
                    isTimerRunning
                      ? 'bg-amber-600 hover:bg-amber-700'
                      : 'bg-primary-600 hover:bg-primary-700'
                  }`}
                >
                  {isTimerRunning ? <Pause className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-white" />}
                  {isTimerRunning ? 'Pause Focus' : 'Start Focus Timer'}
                </button>

                <button
                  onClick={() => addTime(15)}
                  className="py-2 px-3 rounded-xl text-xs font-semibold bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 transition-colors"
                >
                  +15m Log
                </button>

                <button
                  onClick={() => setTimerSeconds(0)}
                  className="p-2 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-200/50 dark:hover:bg-gray-700 transition-colors"
                  title="Reset session stopwatch"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* 7-Day Time Spent Activity Mini-Chart */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-gray-700 dark:text-gray-300">Daily Time Breakdown (This Week)</span>
                <span className="text-gray-400">Total: ~13.5 hours</span>
              </div>
              <ResponsiveContainer width="100%" height={95}>
                <BarChart data={weeklyTimeChart}>
                  <XAxis dataKey="day" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(val: any) => [`${val} hours`, 'Time Spent']} />
                  <Bar dataKey="hours" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* ─── 5. STATS ROW ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Linux Course Status"
          value={isEnrolled ? "Enrolled (Active)" : "Not Enrolled"}
          icon={<BookOpen className="w-6 h-6 text-primary-600" />}
          iconBg="bg-primary-100 dark:bg-primary-900/30"
          onClick={() => navigate('/courses')}
        />
        <StatCard
          title="Pending Assignments"
          value={pendingAssignments.length}
          icon={<ClipboardList className="w-6 h-6 text-orange-600" />}
          iconBg="bg-orange-100 dark:bg-orange-900/30"
          onClick={() => navigate('/assignments')}
        />
        <StatCard
          title="Completed Labs"
          value={completedAssignments.length}
          icon={<CheckSquare className="w-6 h-6 text-green-600" />}
          iconBg="bg-green-100 dark:bg-green-900/30"
          change={{ value: 15, label: 'this week' }}
        />
        <StatCard
          title="Management Tasks"
          value={todayTasks.length}
          icon={<Target className="w-6 h-6 text-purple-600" />}
          iconBg="bg-purple-100 dark:bg-purple-900/30"
          onClick={() => navigate('/tasks')}
        />
      </div>

      {/* ─── 6. ASSIGNMENTS & TASKS ROW ─── */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Course Progress */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-primary-600" />
                <h2 className="font-semibold text-gray-900 dark:text-white">
                  16 Linux Management Disciplines
                </h2>
              </div>
              <button onClick={() => navigate('/courses')} className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1 font-medium">
                Open Curriculum <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </CardHeader>
          <CardBody className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-gray-700 dark:text-gray-300">Overall Linux System Mastery</span>
                <span className="text-primary-600 font-bold">2 of 16 Completed (12.5%)</span>
              </div>
              <Progress value={12.5} size="sm" color="primary" />
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5 pt-2">
              {[
                { name: '1. User & Group Management', done: true },
                { name: '2. File & Directory (FHS/Inodes)', done: true },
                { name: '3. Permissions & POSIX ACLs', current: true },
                { name: '4. Process & Signals (kill/nice)' },
                { name: '5. Package Management (apt/dnf)' },
                { name: '6. Storage & LVM Expansion' },
                { name: '7. Network & UFW Firewalls' },
                { name: '8. Custom Systemd Daemons' },
              ].map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => navigate(`/courses/${linuxCourse.id}`)}
                  className={`flex items-center justify-between p-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                    item.done
                      ? 'border-green-200 dark:border-green-900/40 bg-green-50/50 dark:bg-green-950/20 text-green-800 dark:text-green-300'
                      : item.current
                      ? 'border-primary-300 dark:border-primary-800 bg-primary-50/60 dark:bg-primary-950/30 text-primary-800 dark:text-primary-300 font-bold'
                      : 'border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <span className="truncate">{item.name}</span>
                  {item.done ? (
                    <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                  ) : item.current ? (
                    <span className="text-[10px] bg-primary-600 text-white px-2 py-0.5 rounded-full">Next</span>
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                  )}
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        {/* Upcoming Deadlines */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary-600" />
              <h2 className="font-semibold text-gray-900 dark:text-white">Linux Lab Deadlines</h2>
            </div>
          </CardHeader>
          <CardBody className="p-0">
            <div className="divide-y divide-gray-50 dark:divide-gray-700">
              {upcomingDeadlines.length === 0 ? (
                <div className="p-5 text-center text-sm text-gray-500">No upcoming deadlines 🎉</div>
              ) : upcomingDeadlines.map(a => {
                const days = getDaysUntil(a.deadline);
                return (
                  <div key={a.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer" onClick={() => navigate(`/assignments/${a.id}`)}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{a.title}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{a.courseName}</p>
                      </div>
                      <span className={`text-xs font-semibold px-2 py-1 rounded-full flex-shrink-0 ${days <= 2 ? 'bg-red-100 text-red-700' : days <= 5 ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                        {days === 0 ? 'Today' : days === 1 ? '1 day' : `${days} days`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>
      </div>

      {/* ─── 7. ACHIEVEMENTS ROW ─── */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-yellow-500" />
            <h2 className="font-semibold text-gray-900 dark:text-white">Recent Learning Milestones</h2>
          </div>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { icon: '🎯', title: 'First Enrollment', desc: 'Enrolled in Linux Masterclass', earned: isEnrolled },
              { icon: '🔥', title: '7-Day Streak', desc: 'Continuous learning habit', earned: true },
              { icon: '🛡️', title: 'Security Guardian', desc: 'Completed User & Sudoers Lab', earned: true },
              { icon: '⚡', title: 'Speed Learner', desc: 'Logged 2h 45m today', earned: true },
            ].map((ach, i) => (
              <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border ${
                ach.earned
                  ? 'bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/10 dark:to-amber-900/10 border-yellow-100 dark:border-yellow-900/30'
                  : 'bg-gray-50 dark:bg-gray-800/40 border-gray-200 dark:border-gray-800 opacity-50'
              }`}>
                <span className="text-2xl">{ach.icon}</span>
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{ach.title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{ach.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}'''

# Replace StudentDashboard function
start_marker = "function StudentDashboard() {"
end_marker = "function TrainerDashboard() {"

start_pos = content.find(start_marker)
end_pos = content.find(end_marker)

if start_pos != -1 and end_pos != -1:
    content = content[:start_pos] + new_student_dashboard + '\n\n' + content[end_pos:]
    with open('/Users/kerthik/Downloads/Playground/learnhub/src/pages/DashboardPage.tsx', 'w') as f:
        f.write(content)
    print("DashboardPage.tsx updated successfully with Enrollment flow, Daily Streaks on Calendar, and Daily Time Spent Tracker!")
else:
    print("Could not find function markers in DashboardPage.tsx")
