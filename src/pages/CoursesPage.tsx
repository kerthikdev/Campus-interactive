import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, BookOpen, Users, Clock, Star, Filter, Plus, Play } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card, CardBody } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Progress } from '../components/ui/Progress';
import { Avatar } from '../components/ui/Avatar';
import { EmptyState } from '../components/ui/EmptyState';
import { mockCourses, mockEnrollments } from '../data/mockData';
import {
  getUserEnrolled,
  saveUserEnrolled,
  getUserCompletedLessons
} from '../lib/userProgress';
import { cn } from '../lib/utils';

const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];
const categories = ['All', ...Array.from(new Set(mockCourses.map(c => c.category)))];

const levelColors: Record<string, string> = {
  beginner: 'bg-green-100 text-green-700',
  intermediate: 'bg-yellow-100 text-yellow-700',
  advanced: 'bg-red-100 text-red-700',
};

export function CoursesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const currentUserId = user?.id || user?.email || 'guest';
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Dynamic enrollment and progress
  const isEnrolledInLinux = getUserEnrolled(currentUserId);
  const completedLessons = getUserCompletedLessons(currentUserId);
  const totalLinuxLessons = mockCourses[0]?.modules?.reduce((sum, m) => sum + m.lessons.length, 0) || 78;
  const linuxProgressPct = totalLinuxLessons > 0 ? Math.round((completedLessons.size / totalLinuxLessons) * 100) : 0;

  const myEnrollments = Array.from(
    new Map(
      mockEnrollments
        .filter(e => e.userId === user?.id || (isEnrolledInLinux && e.courseId === 'c1'))
        .map(e => [e.courseId, {
          ...e,
          completionPercentage: e.courseId === 'c1' ? linuxProgressPct : e.completionPercentage
        }])
    ).values()
  );

  if (isEnrolledInLinux && !myEnrollments.some(e => e.courseId === 'c1')) {
    myEnrollments.push({
      id: `enr_${currentUserId}_c1`,
      userId: currentUserId,
      courseId: 'c1',
      enrolledAt: new Date().toISOString(),
      completionPercentage: linuxProgressPct,
      lastAccessedAt: new Date().toISOString()
    });
  }

  const enrolledIds = new Set(myEnrollments.map(e => e.courseId));

  const filtered = mockCourses.filter(c => {
    if (!c.isPublished && user?.role === 'student') return false;
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase()) ||
      c.instructorName.toLowerCase().includes(search.toLowerCase());
    const matchLevel = levelFilter === 'All' || c.level === levelFilter.toLowerCase();
    const matchCategory = categoryFilter === 'All' || c.category === categoryFilter;
    return matchSearch && matchLevel && matchCategory;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {user?.role === 'student' ? 'My Courses' : 'Course Management'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
            {user?.role === 'student'
              ? `${myEnrollments.length} enrolled ${myEnrollments.length === 1 ? 'course' : 'courses'}`
              : `${mockCourses.length} total ${mockCourses.length === 1 ? 'course' : 'courses'}`}
          </p>
        </div>
        {user?.role !== 'student' && (
          <Button><Plus className="w-4 h-4" /> Create Course</Button>
        )}
      </div>

      {/* Enrolled courses banner (student) */}
      {user?.role === 'student' && myEnrollments.length > 0 && (
        <div className="grid md:grid-cols-3 gap-4">
          {myEnrollments.map(enr => {
            const course = mockCourses.find(c => c.id === enr.courseId);
            if (!course) return null;
            return (
              <div key={enr.id} className="bg-gradient-to-br from-primary-50 to-indigo-50 dark:from-primary-900/20 dark:to-indigo-900/20 rounded-xl border border-primary-100 dark:border-primary-800 p-4 cursor-pointer hover:shadow-md transition-all" onClick={() => navigate(`/courses/${course.id}`)}>
                <div className="flex items-start justify-between mb-3">
                  <Badge variant="info">{course.category}</Badge>
                  <span className="text-sm font-bold text-primary-600">{enr.completionPercentage}%</span>
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-2 line-clamp-2">{course.title}</h3>
                <Progress value={enr.completionPercentage} size="sm" />
                <div className="flex items-center gap-2 mt-3">
                  <Avatar src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${course.instructorName}`} name={course.instructorName} size="xs" />
                  <span className="text-xs text-gray-600 dark:text-gray-400">{course.instructorName}</span>
                </div>
                <button className="mt-3 w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white text-sm py-2 rounded-lg font-medium transition-colors">
                  <Play className="w-3.5 h-3.5" /> Continue Learning
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search courses..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-gray-100"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {levels.map(l => (
            <button key={l} onClick={() => setLevelFilter(l)} className={cn('px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all', levelFilter === l ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700')}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Category filter */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map(cat => (
          <button key={cat} onClick={() => setCategoryFilter(cat)} className={cn('px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all', categoryFilter === cat ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600')}>
            {cat}
          </button>
        ))}
      </div>

      {/* Course Grid */}
      {filtered.length === 0 ? (
        <EmptyState icon={<BookOpen className="w-8 h-8" />} title="No courses found" description="Try adjusting your search or filters." />
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(course => {
            const enrollment = myEnrollments.find(e => e.courseId === course.id);
            const isEnrolled = enrolledIds.has(course.id);
            const totalLessons = course.modules.reduce((sum, m) => sum + m.lessons.length, 0);
            return (
              <Card key={course.id} hover onClick={() => navigate(`/courses/${course.id}`)}>
                <div className="p-5">
                  {/* Course header */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex gap-2 flex-wrap">
                      <span className={cn('text-xs px-2.5 py-1 rounded-full font-medium', levelColors[course.level])}>{course.level}</span>
                      <Badge variant="info">{course.category}</Badge>
                    </div>
                    {!course.isPublished && <Badge variant="warning">Draft</Badge>}
                  </div>

                  <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2 leading-tight">{course.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-4">{course.description}</p>

                  {/* Stats row */}
                  <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 mb-4">
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{course.duration}</span>
                    <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" />{totalLessons} lessons</span>
                    <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{course.enrolledCount}</span>
                  </div>

                  {/* Instructor */}
                  <div className="flex items-center gap-2 pb-4 border-b border-gray-100 dark:border-gray-700">
                    <Avatar src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${course.instructorName}`} name={course.instructorName} size="xs" />
                    <span className="text-xs text-gray-600 dark:text-gray-400">{course.instructorName}</span>
                  </div>

                  {/* Progress / action */}
                  <div className="pt-4">
                    {isEnrolled && enrollment ? (
                      <>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs text-gray-500">Progress</span>
                          <span className="text-xs font-semibold text-primary-600">{enrollment.completionPercentage}%</span>
                        </div>
                        <Progress value={enrollment.completionPercentage} size="sm" />
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/courses/${course.id}`);
                          }}
                          className="mt-3 w-full flex items-center justify-center gap-2 bg-primary-50 dark:bg-primary-900/30 hover:bg-primary-100 dark:hover:bg-primary-900/50 text-primary-700 dark:text-primary-400 text-sm py-2 rounded-lg font-medium transition-colors"
                        >
                          <Play className="w-3.5 h-3.5" /> Continue
                        </button>
                      </>
                    ) : user?.role === 'student' ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          saveUserEnrolled(currentUserId, true);
                          navigate(`/courses/${course.id}`);
                        }}
                        className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white text-sm py-2 rounded-lg font-medium transition-colors"
                      >
                        Enroll Now
                      </button>
                    ) : (
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5 text-yellow-500" />{course.completionRate}% completion rate</span>
                        <span>{course.enrolledCount} students</span>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
