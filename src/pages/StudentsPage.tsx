import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap, Search, Mail, BookOpen, Award, CheckCircle2,
  ChevronRight, Filter, MessageSquare, Plus, ExternalLink, ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Avatar } from '../components/ui/Avatar';
import { Progress } from '../components/ui/Progress';
import { mockUsers, mockEnrollments, mockSubmissions } from '../data/mockData';
import { formatDate } from '../lib/utils';

export function StudentsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [studentsList, setStudentsList] = useState<any[]>(() => mockUsers.filter(u => u.role === 'student'));

  useEffect(() => {
    // Fetch live students from MongoDB Atlas via FastAPI backend
    async function fetchLiveStudents() {
      try {
        const res = await fetch('/api/students');
        if (res.ok) {
          const liveData = await res.json();
          if (Array.isArray(liveData) && liveData.length > 0) {
            setStudentsList(liveData);
          }
        }
      } catch (err) {
        console.warn('Live students fetch failed, using local list:', err);
      }
    }

    fetchLiveStudents();
  }, []);

  const allGraded = mockSubmissions.filter(s => s.marks !== undefined);
  const avgCohortGrade = allGraded.length > 0
    ? `${Math.round(allGraded.reduce((a, b) => a + (b.marks || 0), 0) / allGraded.length)}%`
    : '0%';
  const pendingReviews = mockSubmissions.filter(s => s.status === 'under_review').length;

  const filteredStudents = studentsList.filter(s => {
    const matchQuery = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase());
    return matchQuery;
  });

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Trainee & Student Management</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
            Monitor enrolled cohort progress, individual assignment scores, and learning velocity
          </p>
        </div>
        <Button onClick={() => navigate('/signup')}>
          <Plus className="w-4 h-4" /> Enroll New Student
        </Button>
      </div>

      {/* Trainee Stats Header */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Enrolled', value: studentsList.length, color: 'text-primary-600', bg: 'bg-primary-50 dark:bg-primary-950/30' },
          { label: 'Active This Week', value: studentsList.length, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-950/30' },
          { label: 'Avg Cohort Grade', value: avgCohortGrade, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/30' },
          { label: 'Pending Reviews', value: pendingReviews, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-950/30' },
        ].map(s => (
          <div key={s.label} className={`${s.bg} p-4 rounded-xl border border-gray-100 dark:border-gray-800`}>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">{s.label}</p>
            <p className={`text-2xl font-semibold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filter and search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search student by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-gray-100"
          />
        </div>
      </div>

      {/* Student List Cards */}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredStudents.map(student => {
          const submissions = mockSubmissions.filter(s => s.studentId === student.id);
          const gradedSubmissions = submissions.filter(s => s.marks !== undefined);
          const avgScore = gradedSubmissions.length > 0
            ? `${Math.round(gradedSubmissions.reduce((a, b) => a + (b.marks || 0), 0) / gradedSubmissions.length)}%`
            : '0%';

          return (
            <Card key={student.id} hover className="flex flex-col justify-between">
              <CardBody className="p-5">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div
                    className="flex items-center gap-3 cursor-pointer group"
                    onClick={() => navigate(`/students/${student.id}`)}
                  >
                    <Avatar src={student.avatar} name={student.name} size="md" />
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white text-base leading-tight group-hover:text-primary-600 transition-colors">
                        {student.name}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-0.5">
                        <Mail className="w-3 h-3" /> {student.email}
                      </p>
                    </div>
                  </div>
                  <Badge variant="success">Active</Badge>
                </div>

                <div className="grid grid-cols-3 gap-2 p-3 bg-gray-50 dark:bg-gray-800/60 rounded-xl mb-4 text-center">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-gray-400">Courses</span>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">1</p>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-gray-400">Avg Score</span>
                    <p className="text-sm font-semibold text-green-600">{avgScore}</p>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-gray-400">Streak</span>
                    <p className="text-sm font-semibold text-orange-500">{student.streak ?? 0}d</p>
                  </div>
                </div>

                {/* Skills Preview */}
                <div className="mb-4">
                  <p className="text-xs font-semibold text-gray-500 mb-1.5">Acquired Skills</p>
                  <div className="flex flex-wrap gap-1">
                    {(student.skills?.length ? student.skills : ['Linux', 'Shell Scripting']).map((skill: string) => (
                      <span key={skill} className="text-[11px] px-2 py-0.5 bg-primary-50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-300 rounded font-medium">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-gray-100 dark:border-gray-800">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 justify-center text-xs"
                    onClick={() => alert(`Direct message channel opened for ${student.name} (${student.email})`)}
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> Message
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1 justify-center text-xs"
                    onClick={() => navigate(`/students/${student.id}`)}
                  >
                    Dynamic Dossier &rarr;
                  </Button>
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
