import {avatarRoleFor} from '../lib/avatarIdentity';
import React from 'react';
import {
  User as UserIcon, Mail, Calendar, Flame, Zap, Award, BookOpen,
  FolderKanban, CheckCircle2, Shield, Edit2, Share2, Github, Linkedin
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Progress } from '../components/ui/Progress';
import { Avatar } from '../components/ui/Avatar';
import {
  mockAchievements, mockEnrollments, mockCourses, mockProjects
} from '../data/mockData';
import { formatDate } from '../lib/utils';
import { getUserStreak } from '../lib/userProgress';

export function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null;

  const currentStreak = getUserStreak(user.id).currentStreak;
  const myEnrollments = Array.from(new Map(mockEnrollments.filter(e => e.userId === user.id).map(e => [e.courseId, e])).values());
  const myProjects = mockProjects.filter(p => p.studentId === user.id);
  const earnedAchievements = mockAchievements.filter(a => a.isEarned);

  return (
    <div className="space-y-6 max-w-5xl animate-fade-in">
      {/* Header Profile Hero Card */}
      <div className="bg-gradient-to-r from-primary-700 via-indigo-700 to-primary-900 rounded-2xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
          <Avatar
            src={user.avatar}
            role={avatarRoleFor(user)}
            name={user.name}
            size="xl"
            className="w-24 h-24 ring-4 ring-white/20 shadow-sm"
          />

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
              <h1 className="text-2xl sm:text-3xl font-semibold">{user.name}</h1>
              <Badge variant="purple" className="capitalize bg-white/20 text-white border-none text-xs">
                {user.role}
              </Badge>
            </div>

            <p className="text-primary-200 text-sm mb-3 flex items-center justify-center sm:justify-start gap-1.5">
              <Mail className="w-3.5 h-3.5" /> {user.email}
              <span className="mx-1">·</span>
              <Calendar className="w-3.5 h-3.5" /> Member since {formatDate(user.joinedAt)}
            </p>

            <p className="text-gray-200 text-sm max-w-xl leading-relaxed mb-4">
              {user.bio || 'Continuous learner and passionate cloud engineer building scalable DevOps automation.'}
            </p>

            {/* Quick stats pills */}
            <div className="flex flex-wrap gap-4 justify-center sm:justify-start">
              <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-xs">
                <Flame className="w-4 h-4 text-orange-400" />
                <span>{currentStreak} Day Streak</span>
              </div>
              <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-xs">
                <Zap className="w-4 h-4 text-yellow-300" />
                <span>{(user.xp ?? 0).toLocaleString()} XP</span>
              </div>
              <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-xs">
                <Award className="w-4 h-4 text-amber-300" />
                <span>{earnedAchievements.length} Badges</span>
              </div>
            </div>
          </div>

          <div className="flex sm:flex-col gap-2">
            <Button variant="secondary" size="sm" className="bg-white/20 text-white hover:bg-white/30 border-none">
              <Edit2 className="w-3.5 h-3.5" /> Edit Profile
            </Button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column: Skills & Badges */}
        <div className="space-y-6">
          {/* Skills */}
          <Card>
            <CardHeader>
              <h3 className="font-bold text-gray-900 dark:text-white text-base">Skills & Endorsements</h3>
            </CardHeader>
            <CardBody>
              <div className="flex flex-wrap gap-2">
                {(user.skills && user.skills.length > 0 ? user.skills : ['Linux']).map(skill => (
                  <span
                    key={skill}
                    className="px-3 py-1.5 rounded-xl bg-primary-50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-300 font-semibold text-xs border border-primary-100 dark:border-primary-800"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </CardBody>
          </Card>

          {/* Gamification Achievements */}
          <Card>
            <CardHeader>
              <h3 className="font-bold text-gray-900 dark:text-white text-base">Unlocked Achievements</h3>
            </CardHeader>
            <CardBody>
              {earnedAchievements.length === 0 ? (
                <p className="text-xs text-gray-500 text-center py-4">No badges unlocked yet. Complete lessons & labs to earn badges!</p>
              ) : (
                <div className="space-y-3">
                  {earnedAchievements.slice(0, 4).map(ach => (
                    <div key={ach.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700">
                      <span className="text-2xl">{ach.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-900 dark:text-white leading-tight">{ach.title}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{ach.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Right Column: Courses and Projects */}
        <div className="lg:col-span-2 space-y-6">
          {/* Courses in Progress */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-gray-900 dark:text-white text-base flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-primary-600" /> Enrolled Courses
                </h3>
                <span className="text-xs text-gray-400">{myEnrollments.length} Active</span>
              </div>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                {myEnrollments.map(enr => {
                  const course = mockCourses.find(c => c.id === enr.courseId);
                  if (!course) return null;
                  return (
                    <div key={enr.id} className="p-4 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/40">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-bold text-gray-900 dark:text-white text-sm">{course.title}</h4>
                        <span className="text-xs font-bold text-primary-600">{enr.completionPercentage}%</span>
                      </div>
                      <Progress value={enr.completionPercentage} size="sm" />
                      <div className="flex items-center justify-between text-xs text-gray-500 mt-3">
                        <span>Instructor: {course.instructorName}</span>
                        <span>Enrolled on {formatDate(enr.enrolledAt)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardBody>
          </Card>

          {/* Practical Projects */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-gray-900 dark:text-white text-base flex items-center gap-2">
                  <FolderKanban className="w-4 h-4 text-primary-600" /> Practical Projects
                </h3>
                <span className="text-xs text-gray-400">{myProjects.length} Projects</span>
              </div>
            </CardHeader>
            <CardBody>
              {myProjects.length === 0 ? (
                <p className="text-xs text-gray-500 text-center py-4">No individual projects logged yet.</p>
              ) : (
                <div className="space-y-4">
                  {myProjects.map(proj => (
                    <div key={proj.id} className="p-4 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/40">
                      <div className="flex items-center justify-between mb-1.5">
                        <h4 className="font-bold text-gray-900 dark:text-white text-sm">{proj.title}</h4>
                        <Badge variant="purple">{proj.status}</Badge>
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">{proj.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          {proj.techStack.slice(0, 3).map(tech => (
                            <span key={tech} className="text-[11px] px-2 py-0.5 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                              {tech}
                            </span>
                          ))}
                        </div>
                        {proj.githubUrl && (
                          <a href={proj.githubUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary-600 hover:underline flex items-center gap-1 font-semibold">
                            <Github className="w-3.5 h-3.5" /> Repository
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}

