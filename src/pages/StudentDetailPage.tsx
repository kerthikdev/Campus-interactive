import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Mail, Phone, Calendar, Flame, Zap, Award, BookOpen,
  CheckCircle2, Clock, Shield, Server, Terminal, ExternalLink,
  Layers, CheckSquare, MessageSquare, AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Progress } from '../components/ui/Progress';
import { Avatar } from '../components/ui/Avatar';
import { mockUsers, mockCourses, mockAssignments, mockSubmissions } from '../data/mockData';
import { linuxAssignmentPack } from '../data/linuxAssignmentsData';
import { formatDate } from '../lib/utils';
import {
  getUserCompletedTasks,
  getUserSubmittedAssignments,
  getUserStudyMinutes,
  getUserEnrolled,
  getUserCompletedLessons,
  getUserStreak
} from '../lib/userProgress';

export function StudentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [student, setStudent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadStudent() {
      if (!id) return;
      setLoading(true);
      setError('');

      // Try fetching dynamic student record from backend MongoDB Atlas
      try {
        const res = await fetch(`/api/students/${id}`);
        if (res.ok) {
          const data = await res.json();
          setStudent(data);
          setLoading(false);
          return;
        }
      } catch (e) {
        console.warn('Backend fetch failed, checking local data:', e);
      }

      // Fallback to local memory / mockUsers with dynamic per-student metrics
      const local = mockUsers.find(u => u.id === id || u.email.toLowerCase() === id.toLowerCase());
      if (local) {
        const studentTasks = Array.from(getUserCompletedTasks(local.id));
        const studentAssignments = Array.from(getUserSubmittedAssignments(local.id));
        const studentMinutes = getUserStudyMinutes(local.id);
        const studentEnrolled = getUserEnrolled(local.id);
        const studentLessons = Array.from(getUserCompletedLessons(local.id));

        setStudent({
          id: local.id,
          name: local.name,
          email: local.email,
          role: local.role,
          avatar: local.avatar,
          department: 'Linux & DevOps Engineering',
          college: 'Orivian Labs',
          phone: '',
          skills: local.skills || ['Linux', 'Shell Scripting', 'POSIX Permissions'],
          xp: local.xp ? local.xp + (studentLessons.length * 50) : (studentLessons.length * 50 + studentTasks.length * 100),
          streak: getUserStreak(local.id).currentStreak,
          studyMinutes: studentMinutes,
          createdAt: local.joinedAt || '2024-01-15',
          completedTasks: studentTasks,
          completedAssignments: studentAssignments,
          isEnrolled: studentEnrolled
        });
      } else {
        setError('Student profile not found in MongoDB or local database.');
      }
      setLoading(false);
    }

    loadStudent();
  }, [id]);

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-gray-500 dark:text-gray-400">Loading student dossier from MongoDB Atlas...</p>
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="py-16 text-center space-y-4">
        <div className="w-12 h-12 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">Profile Unavailable</h2>
        <p className="text-sm text-gray-500 max-w-sm mx-auto">{error || 'Could not locate student.'}</p>
        <Button variant="outline" onClick={() => navigate('/students')} className="inline-flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Back to Students
        </Button>
      </div>
    );
  }

  const studyHours = ((student.studyMinutes || 0) / 60).toFixed(1);
  const submissions = mockSubmissions.filter(s => s.studentId === student.id);
  const gradedCount = submissions.filter(s => s.marks !== undefined).length;

  return (
    <div className="space-y-6 max-w-5xl animate-fade-in pb-12">
      {/* Back navigation */}
      <button
        onClick={() => navigate('/students')}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors text-sm font-medium"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Student Roster
      </button>

      {/* Dynamic Profile Hero Banner */}
      <div className="bg-gradient-to-r from-gray-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-gray-800">
        <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
          <Avatar
            src={student.avatar}
            name={student.name}
            size="xl"
            className="w-24 h-24 ring-4 ring-white/10 shadow-2xl"
          />

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{student.name}</h1>
              <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {student.id}
              </span>
              <Badge variant="success" className="capitalize text-xs">
                {student.role}
              </Badge>
            </div>

            <p className="text-gray-300 text-xs mb-3 flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-gray-400" /> {student.email}</span>
              {student.phone && (
                <>
                  <span>·</span>
                  <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-gray-400" /> {student.phone}</span>
                </>
              )}
              <span>·</span>
              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-gray-400" /> Joined {formatDate(student.createdAt)}</span>
            </p>

            <p className="text-gray-300 text-sm max-w-xl leading-relaxed mb-4">
              Track: <strong>{student.department || 'DevOps & Cloud Engineering'}</strong>
              {student.college ? ` · Institution: ${student.college}` : ''}
            </p>

            {/* Quick stats pills */}
            <div className="flex flex-wrap gap-3 justify-center sm:justify-start">
              <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl text-xs font-semibold backdrop-blur-md">
                <Flame className="w-4 h-4 text-orange-400" />
                <span>{student.streak ?? 0} Day Streak</span>
              </div>
              <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl text-xs font-semibold backdrop-blur-md">
                <Zap className="w-4 h-4 text-yellow-300" />
                <span>{(student.xp ?? 0).toLocaleString()} XP</span>
              </div>
              <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl text-xs font-semibold backdrop-blur-md">
                <Clock className="w-4 h-4 text-emerald-400" />
                <span>{studyHours}h Study Time</span>
              </div>
            </div>
          </div>

          <div className="flex sm:flex-col gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => alert(`Direct communication channel opened for ${student.name} (${student.email})`)}
              className="bg-white/10 text-white hover:bg-white/20 border-white/20 text-xs"
            >
              <MessageSquare className="w-3.5 h-3.5" /> Message
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column: Skills & Info */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h3 className="font-bold text-gray-900 dark:text-white text-base">Skills & Disciplines</h3>
            </CardHeader>
            <CardBody>
              <div className="flex flex-wrap gap-1.5">
                {(student.skills || ['Linux', 'Shell Scripting', 'Systemd']).map((sk: string) => (
                  <span
                    key={sk}
                    className="px-2.5 py-1 rounded-lg bg-primary-50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-300 font-semibold text-xs border border-primary-100 dark:border-primary-800"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h3 className="font-bold text-gray-900 dark:text-white text-base">MongoDB Database Status</h3>
            </CardHeader>
            <CardBody className="space-y-3 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-gray-100 dark:border-gray-800">
                <span className="text-gray-500">Database Engine</span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">MongoDB Atlas</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-gray-100 dark:border-gray-800">
                <span className="text-gray-500">Target Database</span>
                <span className="font-mono font-bold text-gray-800 dark:text-gray-200">orivianlabs</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-gray-100 dark:border-gray-800">
                <span className="text-gray-500">Collection</span>
                <span className="font-mono text-gray-800 dark:text-gray-200">users</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-gray-500">Record ID</span>
                <span className="font-mono text-xs text-primary-600 truncate max-w-[140px]">{student.id}</span>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Right Column: Active Course & Practical Labs */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Course */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-gray-900 dark:text-white text-base flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-primary-600" />
                  Active Course Enrollment
                </h3>
                <Badge variant="success">Enrolled &amp; Active</Badge>
              </div>
            </CardHeader>
            <CardBody>
              <div className="p-4 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/40">
                <h4 className="font-bold text-gray-900 dark:text-white text-sm mb-1">
                  Module 1: Complete Linux System Administration &amp; Management
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                  Instructor: Mark Chen · 16 Core Management Disciplines
                </p>

                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-500">Curriculum Progress</span>
                  <span className="font-bold text-primary-600">0%</span>
                </div>
                <Progress value={0} size="sm" />

                <div className="mt-4 pt-3 border-t border-gray-200/60 dark:border-gray-700/60 flex items-center justify-between text-xs text-gray-500">
                  <span>16 Topics Available</span>
                  <button
                    onClick={() => navigate('/courses/c1')}
                    className="text-primary-600 dark:text-primary-400 font-semibold hover:underline"
                  >
                    View Syllabus &rarr;
                  </button>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Practical Tasks & Submissions */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-gray-900 dark:text-white text-base flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-emerald-600" />
                  Linux Lab Assignments &amp; Projects
                </h3>
                <span className="text-xs text-gray-500">48 Assignments · 8 Mini Projects</span>
              </div>
            </CardHeader>
            <CardBody>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                    <span className="text-xs text-gray-500 block">Submitted Labs</span>
                    <span className="text-xl font-bold text-gray-900 dark:text-white">{submissions.length}</span>
                  </div>
                  <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                    <span className="text-xs text-gray-500 block">Graded Submissions</span>
                    <span className="text-xl font-bold text-emerald-600">{gradedCount}</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-primary-50/50 dark:bg-primary-950/20 border border-primary-100 dark:border-primary-900/50 text-xs text-gray-700 dark:text-gray-300">
                  <p className="font-semibold text-primary-800 dark:text-primary-300 mb-1">
                    5-Step Engineering Sequence:
                  </p>
                  <p className="text-[11px] text-gray-600 dark:text-gray-400 leading-relaxed">
                    Student submits work following: <strong>1. Build ➔ 2. Verify ➔ 3. Break ➔ 4. Debug ➔ 5. Document</strong> with execution terminal outputs and Git repository commit links.
                  </p>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}

