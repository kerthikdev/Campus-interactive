import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Clock, Calendar, FileText, Upload, Github, Star,
  CheckCircle, AlertCircle, Paperclip, User, Download, MessageSquare,
  Send, ExternalLink, Terminal
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Progress } from '../components/ui/Progress';
import { Avatar } from '../components/ui/Avatar';
import { mockAssignments, mockSubmissions, mockUsers } from '../data/mockData';
import { linuxAssignmentPack, linuxMiniProjects } from '../data/linuxAssignmentsData';
import { formatDate, getDaysUntil, getStatusColor, getDifficultyColor, formatStatusLabel } from '../lib/utils';
import { getUserSubmittedAssignments, saveUserSubmittedAssignments } from '../lib/userProgress';
import { MarkdownViewer } from '../components/ui/MarkdownViewer';
import type { Assignment } from '../types';

export function AssignmentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const currentUserId = user?.id || user?.email || 'guest';
  const submissionKey = `learnhub_sub_${id}_${currentUserId}`;

  let assignment: Assignment | undefined = mockAssignments.find(a => a.id === id);

  if (!assignment && id) {
    for (const mod of linuxAssignmentPack) {
      const found = mod.assignments.find(a => a.id === id);
      if (found) {
        assignment = {
          id: found.id,
          title: found.title,
          description: found.scenario,
          instructions: `Scenario: ${found.scenario}\n\nTasks:\n${found.tasks.map((t, idx) => `${idx + 1}. ${t}`).join('\n')}`,
          courseId: 'c1',
          courseName: 'Complete Linux System Administration',
          trainerId: 'u2',
          trainerName: 'Mark Chen',
          assignedTo: ['u1', 'u4', 'u5', currentUserId],
          startDate: found.assignedDate,
          deadline: found.dueDate,
          maxMarks: 100,
          difficulty: found.difficulty as any,
          status: 'published',
          attachments: [],
          createdAt: found.assignedDate,
        };
        break;
      }
    }

    if (!assignment) {
      const proj = linuxMiniProjects.find(p => p.id === id);
      if (proj) {
        assignment = {
          id: proj.id,
          title: proj.title,
          description: proj.objective,
          instructions: `Objective: ${proj.objective}\n\nScope:\n${proj.scope}\n\nDeliverables:\n${proj.deliverables.map((d, idx) => `${idx + 1}. ${d}`).join('\n')}`,
          courseId: 'c1',
          courseName: 'Complete Linux System Administration',
          trainerId: 'u2',
          trainerName: 'Mark Chen',
          assignedTo: ['u1', 'u4', 'u5', currentUserId],
          startDate: proj.assignedDate || '2026-11-08',
          deadline: proj.dueDate || '2026-11-15',
          maxMarks: 100,
          difficulty: proj.difficulty as any,
          status: 'published',
          attachments: [],
          createdAt: proj.assignedDate || '2026-11-08',
        };
      }
    }
  }

  const [githubUrl, setGithubUrl] = useState('');
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState<boolean>(() => {
    return id ? getUserSubmittedAssignments(currentUserId).has(id) : false;
  });
  const [savedData, setSavedData] = useState<{ githubUrl?: string; comment?: string; date?: string } | null>(() => {
    try {
      const raw = localStorage.getItem(submissionKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (id && getUserSubmittedAssignments(currentUserId).has(id)) {
      setSubmitted(true);
    }
  }, [id, currentUserId]);

  if (!assignment) return (
    <div className="text-center py-16">
      <p className="text-gray-500">Assignment not found.</p>
      <Button variant="ghost" onClick={() => navigate('/assignments')} className="mt-4"><ArrowLeft className="w-4 h-4" /> Back</Button>
    </div>
  );

  const mySubmission = mockSubmissions.find(s => s.assignmentId === id && s.studentId === user?.id);
  const allSubmissions = mockSubmissions.filter(s => s.assignmentId === id);
  const days = getDaysUntil(assignment.deadline);
  const isOverdue = days < 0;
  const isStudent = user?.role === 'student';
  const trainerUser = mockUsers.find(u => u.id === assignment.trainerId);

  const handleSubmit = () => {
    if (!id) return;
    const next = new Set(getUserSubmittedAssignments(currentUserId));
    next.add(id);
    saveUserSubmittedAssignments(currentUserId, next);
    const subRecord = {
      githubUrl: githubUrl.trim(),
      comment: comment.trim(),
      date: new Date().toISOString()
    };
    try {
      localStorage.setItem(submissionKey, JSON.stringify(subRecord));
    } catch (e) {
      console.warn('Failed to save submission record:', e);
    }
    setSavedData(subRecord);
    setSubmitted(true);
  };

  return (
    <div className="space-y-6 max-w-5xl animate-fade-in">
      {/* Back button */}
      <button onClick={() => navigate('/assignments')} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors text-sm font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Assignments
      </button>

      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex items-start gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className={`text-sm px-3 py-1 rounded-full font-medium ${getStatusColor(isOverdue ? 'overdue' : assignment.status)}`}>
                {formatStatusLabel(isOverdue ? 'overdue' : assignment.status)}
              </span>
              <span className={`text-sm px-3 py-1 rounded-full font-medium ${getDifficultyColor(assignment.difficulty)}`}>
                {assignment.difficulty} difficulty
              </span>
              <Badge variant="info">{assignment.courseName}</Badge>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white leading-tight">{assignment.title}</h1>
            <div className="flex items-center gap-2 mt-3">
              <Avatar role="trainer" src={trainerUser?.avatar} name={assignment.trainerName} size="sm" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Assigned by <strong className="text-gray-900 dark:text-white">{assignment.trainerName}</strong></span>
            </div>
          </div>

          <div className="flex flex-col gap-2 text-sm flex-shrink-0">
            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
              <Calendar className="w-4 h-4 text-primary-500" />
              <span>Start: {formatDate(assignment.startDate)}</span>
            </div>
            <div className={`flex items-center gap-2 font-medium ${isOverdue ? 'text-red-600' : days <= 2 ? 'text-orange-600' : 'text-gray-600 dark:text-gray-400'}`}>
              <Clock className="w-4 h-4" />
              <span>Due: {formatDate(assignment.deadline)} {isOverdue ? `(${Math.abs(days)} days overdue)` : days === 0 ? '(Today!)' : `(${days} days left)`}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
              <Star className="w-4 h-4 text-yellow-500" />
              <span>Max Marks: {assignment.maxMarks} pts</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <Card>
            <CardHeader>
              <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary-600" /> Description
              </h2>
            </CardHeader>
            <CardBody>
              <MarkdownViewer content={assignment.description} />
            </CardBody>
          </Card>

          {/* Instructions */}
          <Card>
            <CardHeader>
              <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-500" /> Lab Instructions &amp; Commands
              </h2>
            </CardHeader>
            <CardBody>
              <MarkdownViewer content={assignment.instructions} />
            </CardBody>
          </Card>

          {/* Evaluation Criteria */}
          {assignment.evaluationCriteria && (
            <Card>
              <CardHeader>
                <h2 className="font-semibold text-gray-900 dark:text-white">Evaluation Criteria</h2>
              </CardHeader>
              <CardBody>
                <p className="text-sm text-gray-600 dark:text-gray-400">{assignment.evaluationCriteria}</p>
              </CardBody>
            </Card>
          )}

          {/* Attachments */}
          {assignment.attachments.length > 0 && (
            <Card>
              <CardHeader>
                <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Paperclip className="w-4 h-4 text-primary-600" /> Attachments
                </h2>
              </CardHeader>
              <CardBody className="space-y-2">
                {assignment.attachments.map(att => (
                  <div key={att.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer">
                    <div className="w-9 h-9 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center">
                      <FileText className="w-5 h-5 text-primary-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{att.name}</p>
                      {att.size && <p className="text-xs text-gray-500">{att.size}</p>}
                    </div>
                    <Download className="w-4 h-4 text-gray-400" />
                  </div>
                ))}
              </CardBody>
            </Card>
          )}

          {/* Submission section - Student view */}
          {isStudent && (
            <Card>
              <CardHeader>
                <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Upload className="w-4 h-4 text-primary-600" /> Your Submission
                </h2>
              </CardHeader>
              <CardBody>
                {mySubmission ? (
                  <div>
                    <div className="flex items-center gap-2 mb-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <div>
                        <p className="text-sm font-medium text-green-800 dark:text-green-300">Submitted on {formatDate(mySubmission.submittedAt)}</p>
                        <p className="text-xs text-green-700 dark:text-green-400">Status: {formatStatusLabel(mySubmission.status)}</p>
                      </div>
                    </div>
                    {mySubmission.githubUrl && (
                      <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 mb-3">
                        <Github className="w-4 h-4" />
                        <a href={mySubmission.githubUrl} className="text-primary-600 hover:underline" target="_blank" rel="noopener noreferrer">{mySubmission.githubUrl}</a>
                      </div>
                    )}
                    {mySubmission.marks !== undefined && (
                      <div className="mt-4 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-xl border border-primary-100 dark:border-primary-900/40">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Your Score</span>
                          <span className="text-2xl font-bold text-primary-600">{mySubmission.marks}/{assignment.maxMarks}</span>
                        </div>
                        <Progress value={(mySubmission.marks / assignment.maxMarks) * 100} color="primary" size="md" />
                        {mySubmission.feedback && (
                          <div className="mt-3 p-3 bg-white dark:bg-gray-800 rounded-lg">
                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 flex items-center gap-1">
                              <MessageSquare className="w-3 h-3" /> Trainer Feedback
                            </p>
                            <p className="text-sm text-gray-700 dark:text-gray-300">{mySubmission.feedback}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : submitted ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-green-800 dark:text-green-300">Assignment submitted successfully!</p>
                        <p className="text-xs text-green-700 dark:text-green-400">
                          {savedData?.date ? `Submitted on ${formatDate(savedData.date)}` : 'Recorded in your learning progress'}
                        </p>
                      </div>
                    </div>
                    {savedData?.githubUrl && (
                      <div className="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300 p-2.5 bg-gray-50 dark:bg-gray-850 rounded-lg border border-gray-100 dark:border-gray-800">
                        <Github className="w-4 h-4 text-gray-500" />
                        <span className="font-semibold text-gray-600 dark:text-gray-400">Repository:</span>
                        <a href={savedData.githubUrl} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline truncate">
                          {savedData.githubUrl}
                        </a>
                      </div>
                    )}
                    {savedData?.comment && (
                      <div className="p-3 bg-gray-50 dark:bg-gray-850 rounded-lg border border-gray-100 dark:border-gray-800 text-xs">
                        <p className="font-semibold text-gray-600 dark:text-gray-400 mb-1">Your notes:</p>
                        <p className="text-gray-800 dark:text-gray-200">{savedData.comment}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">GitHub Repository URL</label>
                      <div className="relative">
                        <Github className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="url"
                          value={githubUrl}
                          onChange={e => setGithubUrl(e.target.value)}
                          placeholder="https://github.com/your-username/repo-name"
                          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Submission Comments</label>
                      <textarea
                        value={comment}
                        onChange={e => setComment(e.target.value)}
                        placeholder="Add any notes or comments about your submission..."
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm resize-none"
                      />
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                      <Upload className="w-4 h-4 text-blue-600 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-blue-800 dark:text-blue-300">File Upload</p>
                        <p className="text-xs text-blue-600 dark:text-blue-400">Drop files here or click to upload (PDF, ZIP, images)</p>
                      </div>
                    </div>
                    <Button onClick={handleSubmit} className="w-full justify-center">
                      <Send className="w-4 h-4" /> Submit Assignment
                    </Button>
                  </div>
                )}
              </CardBody>
            </Card>
          )}

          {/* Trainer view: submissions list */}
          {!isStudent && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-gray-900 dark:text-white">Submissions ({allSubmissions.length}/{assignment.assignedTo.length})</h2>
                  <Progress value={(allSubmissions.length / assignment.assignedTo.length) * 100} className="w-24" />
                </div>
              </CardHeader>
              <CardBody className="p-0">
                {allSubmissions.length === 0 ? (
                  <div className="p-8 text-center text-gray-500 text-sm">No submissions yet.</div>
                ) : (
                  <div className="divide-y divide-gray-50 dark:divide-gray-700">
                    {allSubmissions.map(sub => {
                      const student = mockUsers.find(u => u.id === sub.studentId);
                      return (
                        <div key={sub.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                          <div className="flex items-center gap-3">
                            <Avatar src={student?.avatar} name={sub.studentName} size="sm" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 dark:text-white">{sub.studentName}</p>
                              <p className="text-xs text-gray-500">Submitted {formatDate(sub.submittedAt)}</p>
                              {sub.githubUrl && (
                                <a href={sub.githubUrl} className="text-xs text-primary-600 hover:underline truncate block" target="_blank" rel="noopener noreferrer">{sub.githubUrl}</a>
                              )}
                            </div>
                            <div className="flex items-center gap-3 flex-shrink-0">
                              {sub.marks !== undefined ? (
                                <span className="text-sm font-bold text-green-600">{sub.marks}/{assignment.maxMarks}</span>
                              ) : (
                                <Button size="sm" variant="secondary">Grade</Button>
                              )}
                              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${getStatusColor(sub.status)}`}>
                                {formatStatusLabel(sub.status)}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardBody>
            </Card>
          )}
        </div>

        {/* Sidebar info */}
        <div className="space-y-4">
          <Card>
            <CardBody>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Assignment Info</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Course</span>
                  <span className="font-medium text-gray-900 dark:text-white text-right">{assignment.courseName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Trainer</span>
                  <span className="font-medium text-gray-900 dark:text-white">{assignment.trainerName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Difficulty</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getDifficultyColor(assignment.difficulty)}`}>{assignment.difficulty}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Max Marks</span>
                  <span className="font-medium text-gray-900 dark:text-white">{assignment.maxMarks}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Start Date</span>
                  <span className="font-medium text-gray-900 dark:text-white">{formatDate(assignment.startDate)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Deadline</span>
                  <span className={`font-medium ${isOverdue ? 'text-red-600' : days <= 2 ? 'text-orange-600' : 'text-gray-900 dark:text-white'}`}>{formatDate(assignment.deadline)}</span>
                </div>
              </div>
            </CardBody>
          </Card>

          {!isStudent && (
            <Card>
              <CardBody>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Assigned Students ({assignment.assignedTo.length})</h3>
                <div className="space-y-2">
                  {assignment.assignedTo.map(uid => {
                    const student = mockUsers.find(u => u.id === uid);
                    const hasSub = mockSubmissions.some(s => s.studentId === uid && s.assignmentId === id);
                    return student ? (
                      <div key={uid} className="flex items-center gap-2">
                        <Avatar src={student.avatar} name={student.name} size="xs" />
                        <span className="text-sm text-gray-700 dark:text-gray-300 flex-1">{student.name}</span>
                        {hasSub ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Clock className="w-4 h-4 text-gray-400" />}
                      </div>
                    ) : null;
                  })}
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
