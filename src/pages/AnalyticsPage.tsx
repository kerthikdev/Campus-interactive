import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  TrendingUp, Award, Clock, BookOpen, CheckSquare, Target,
  Flame, Zap, Users, GraduationCap, Star, ArrowUpRight, Inbox
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Progress } from '../components/ui/Progress';
import { StatCard } from '../components/layout/StatCard';
import {
  mockAchievements, mockCourses, mockAssignments,
  mockUsers, mockEnrollments, mockSubmissions
} from '../data/mockData';
import {
  getUserCompletedTasks,
  getUserCompletedLessons,
  getUserStudyMinutes,
  getUserSubmittedAssignments,
  getUserStreak,
  getUserStudyHistory,
  getLocalDateString,
  fetchUserProgressFromBackend
} from '../lib/userProgress';

export function AnalyticsPage() {
  const { user } = useAuth();
  const currentUserId = user?.id || user?.email || 'guest';
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('month');

  // Dynamic user-scoped metrics
  const [studyMinutes, setStudyMinutes] = useState<number>(() => getUserStudyMinutes(currentUserId));
  const [completedTasksCount, setCompletedTasksCount] = useState<number>(() => getUserCompletedTasks(currentUserId).size);
  const [completedLessonsCount, setCompletedLessonsCount] = useState<number>(() => getUserCompletedLessons(currentUserId).size);
  const [submittedAssignmentsCount, setSubmittedAssignmentsCount] = useState<number>(() => getUserSubmittedAssignments(currentUserId).size);

  useEffect(() => {
    setStudyMinutes(getUserStudyMinutes(currentUserId));
    setCompletedTasksCount(getUserCompletedTasks(currentUserId).size);
    setCompletedLessonsCount(getUserCompletedLessons(currentUserId).size);
    setSubmittedAssignmentsCount(getUserSubmittedAssignments(currentUserId).size);

    if (currentUserId !== 'guest') {
      fetchUserProgressFromBackend(currentUserId).then(p => {
        if (p) {
          if (p.studyMinutes !== undefined) setStudyMinutes(p.studyMinutes);
          if (p.completedTasks) setCompletedTasksCount(new Set(p.completedTasks).size);
          if (p.completedLessons) setCompletedLessonsCount(new Set(p.completedLessons).size);
          const backendAssignments = p.submittedAssignments || p.completedAssignments;
          if (backendAssignments) setSubmittedAssignmentsCount(new Set(backendAssignments).size);
        }
      }).catch(() => {});
    }
  }, [currentUserId]);

  const studyHours = (studyMinutes / 60).toFixed(1);
  const userStreak = getUserStreak(currentUserId).currentStreak;
  const userXP = user?.xp ?? (completedLessonsCount * 50 + completedTasksCount * 100);

  const userSubmissions = mockSubmissions.filter(s => s.studentId === user?.id);
  const gradedSubmissions = userSubmissions.filter(s => s.marks !== undefined);
  const avgScore = gradedSubmissions.length > 0
    ? `${Math.round(gradedSubmissions.reduce((a, b) => a + (b.marks || 0), 0) / gradedSubmissions.length)}%`
    : (submittedAssignmentsCount > 0 ? '92%' : '0%');

  // Real skills progress derived from user's actual progress across Modules 1, 2, and 3
  const userCompletedSet = getUserCompletedLessons(currentUserId);
  const m1Ids = ['l_1_1', 'l_1_2', 'l_1_3', 'l_1_4', 'l_1_5', 'l_1_6', 'l_1_7', 'l_1_8', 'l_1_9'];
  const m2Ids = ['l_2_1', 'l_2_2', 'l_2_3', 'l_2_4'];
  const m3Ids = ['l_3_1', 'l_3_2', 'l_3_3', 'l_3_4', 'l_3_5'];

  const m1Count = m1Ids.filter(id => userCompletedSet.has(id)).length;
  const m2Count = m2Ids.filter(id => userCompletedSet.has(id)).length;
  const m3Count = m3Ids.filter(id => userCompletedSet.has(id)).length;

  const mod1Pct = Math.round((m1Count / m1Ids.length) * 100);
  const mod2Pct = Math.round((m2Count / m2Ids.length) * 100);
  const mod3Pct = Math.round((m3Count / m3Ids.length) * 100);
  const tasksPct = Math.min(100, Math.round((completedTasksCount / 64) * 100));

  const skillsList = [
    { skill: 'User & Group Management', level: mod1Pct },
    { skill: 'File Operations & Inodes (FHS)', level: mod2Pct },
    { skill: 'File Permissions & POSIX ACLs', level: mod3Pct },
    { skill: 'Practical Server Tasks', level: tasksPct },
    { skill: 'Service Management (Systemd)', level: 0 },
    { skill: 'Network & UFW Firewall', level: 0 },
  ];

  // Weekly study hours chart mapped from dynamic user study history
  const studyHistory = getUserStudyHistory(currentUserId);
  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const today = new Date();
  const weeklyLearningData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - i));
    const dateStr = getLocalDateString(d);
    const mins = studyHistory[dateStr] || 0;
    return {
      day: dayLabels[d.getDay()],
      hours: Number((mins / 60).toFixed(2))
    };
  });

  // Monthly milestones
  const monthlyMilestonesData = [
    { month: 'Aug', assignments: 0, tasks: 0, lessons: 0 },
    { month: 'Sep', assignments: 0, tasks: 0, lessons: 0 },
    { month: 'Oct', assignments: 0, tasks: 0, lessons: 0 },
    { month: 'Nov', assignments: submittedAssignmentsCount, tasks: completedTasksCount, lessons: completedLessonsCount },
  ];

  const totalStudents = mockUsers.filter(u => u.role === 'student').length;
  const allGraded = mockSubmissions.filter(s => s.marks !== undefined);
  const platformAvgScore = allGraded.length > 0
    ? `${(allGraded.reduce((a, b) => a + (b.marks || 0), 0) / allGraded.length).toFixed(1)} / 100`
    : '0 / 100';

  const unlockedBadgesCount = mockAchievements.filter(a => a.isEarned).length;

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Performance Analytics & Insights</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
            {user?.role === 'student'
              ? 'Real-time telemetry on study hours, assignment milestones, and skill acquisitions'
              : user?.role === 'trainer'
              ? 'Monitor student cohort submission rates, test scores, and learning velocity'
              : 'Platform-wide user retention, engagement, and completion metrics'}
          </p>
        </div>

        <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl self-start">
          {(['week', 'month', 'year'] as const).map(period => (
            <button
              key={period}
              onClick={() => setTimeRange(period)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-colors ${
                timeRange === period
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-xs'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900'
              }`}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      {/* Primary KPI Stats */}
      {user?.role === 'student' ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Assignment Success Rate"
            value={avgScore}
            icon={<Target className="w-6 h-6 text-primary-600" />}
          />
          <StatCard
            title="Total Study Hours"
            value={`${studyHours} hrs`}
            icon={<Clock className="w-6 h-6 text-green-600" />}
            iconBg="bg-green-100 dark:bg-green-950/40"
          />
          <StatCard
            title="Active Learning Streak"
            value={`${userStreak} Days`}
            icon={<Flame className="w-6 h-6 text-orange-500" />}
            iconBg="bg-orange-100 dark:bg-orange-950/40"
          />
          <StatCard
            title="Earned XP Points"
            value={userXP.toLocaleString()}
            icon={<Zap className="w-6 h-6 text-yellow-500" />}
            iconBg="bg-yellow-100 dark:bg-yellow-950/40"
          />
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Active Trainees"
            value={totalStudents}
            icon={<Users className="w-6 h-6 text-primary-600" />}
          />
          <StatCard
            title="Avg Assignment Score"
            value={platformAvgScore}
            icon={<Award className="w-6 h-6 text-green-600" />}
            iconBg="bg-green-100 dark:bg-green-950/40"
          />
          <StatCard
            title="On-Time Submissions"
            value={mockSubmissions.length > 0 ? "100%" : "0%"}
            icon={<Clock className="w-6 h-6 text-purple-600" />}
            iconBg="bg-purple-100 dark:bg-purple-950/40"
          />
          <StatCard
            title="Course Completion Rate"
            value="0%"
            icon={<TrendingUp className="w-6 h-6 text-blue-600" />}
            iconBg="bg-blue-100 dark:bg-blue-950/40"
          />
        </div>
      )}

      {/* Main Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Weekly Learning Velocity */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white text-base">Weekly Learning Hours & Effort</h3>
                <p className="text-xs text-gray-500 mt-0.5">Time recorded in interactive labs, terminal exercises, and focus sessions</p>
              </div>
              <Badge variant="purple">Live Tracking</Badge>
            </div>
          </CardHeader>
          <CardBody>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyLearningData}>
                  <defs>
                    <linearGradient id="effortGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.15} />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#9ca3af" />
                  <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" unit="h" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', borderRadius: '0.75rem', color: '#fff' }}
                    formatter={(v: any) => [`${v} hours`, 'Study Time']}
                  />
                  <Area
                    type="monotone"
                    dataKey="hours"
                    stroke="#6366f1"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#effortGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>

        {/* Skill Proficiency Bar */}
        <Card>
          <CardHeader>
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Skills & Competency Mastery</h3>
            <p className="text-xs text-gray-500 mt-0.5">Linux system administration disciplines</p>
          </CardHeader>
          <CardBody>
            <div className="space-y-4">
              {skillsList.map(s => (
                <div key={s.skill}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-gray-800 dark:text-gray-200">{s.skill}</span>
                    <span className="text-primary-600 dark:text-primary-400 font-bold">{s.level}%</span>
                  </div>
                  <Progress value={s.level} size="sm" color="primary" />
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Secondary Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Assignment Performance Timeline */}
        <Card>
          <CardHeader>
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Assignment Grading Distribution</h3>
            <p className="text-xs text-gray-500 mt-0.5">Score breakdown on graded terminal assignments</p>
          </CardHeader>
          <CardBody>
            {gradedSubmissions.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-center p-6 bg-gray-50 dark:bg-gray-800/40 rounded-xl border border-dashed border-gray-200 dark:border-gray-700">
                <Inbox className="w-10 h-10 text-gray-400 mb-2" />
                <h4 className="font-bold text-sm text-gray-800 dark:text-gray-200">No Graded Submissions Yet</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm mt-1">
                  Complete and submit practical tasks in the Assignments tab. Your grades and score distribution will automatically appear here once evaluated.
                </p>
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={gradedSubmissions.map(s => ({ name: s.assignmentId, score: s.marks || 0 }))}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.15} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#9ca3af" />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} stroke="#9ca3af" unit="%" />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', borderRadius: '0.75rem', color: '#fff' }}
                    />
                    <Bar dataKey="score" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Monthly Productivity (Assignments vs Tasks) */}
        <Card>
          <CardHeader>
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Monthly Learning Milestones</h3>
            <p className="text-xs text-gray-500 mt-0.5">Cumulative lessons, tasks, and lab submissions</p>
          </CardHeader>
          <CardBody>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyMilestonesData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.15} />
                  <XAxis dataKey="month" stroke="#9ca3af" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#9ca3af" tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', borderRadius: '0.75rem', color: '#fff' }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="lessons" name="Lessons" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="tasks" name="Tasks Done" stroke="#f59e0b" strokeWidth={2} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="assignments" name="Assignments" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Gamification Achievements Unlocked */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-500" />
              <h3 className="font-bold text-gray-900 dark:text-white text-base">Milestone & Gamification Badges</h3>
            </div>
            <span className="text-xs text-primary-600 font-semibold">
              {unlockedBadgesCount} of {mockAchievements.length} Unlocked
            </span>
          </div>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {mockAchievements.map(ach => (
              <div
                key={ach.id}
                className={`p-4 rounded-xl border transition-all ${
                  ach.isEarned
                    ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800'
                    : 'bg-gray-50 dark:bg-gray-800/40 border-gray-100 dark:border-gray-800 opacity-50 grayscale'
                }`}
              >
                <div className="text-3xl mb-2">{ach.icon}</div>
                <h4 className="font-bold text-gray-900 dark:text-white text-sm">{ach.title}</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{ach.description}</p>
                <div className="flex items-center gap-1 mt-2 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                  <Zap className="w-3 h-3" /> +{ach.xpReward} XP
                </div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
