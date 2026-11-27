// Core Types for OrivianCampus Platform

export type UserRole = 'admin' | 'trainer' | 'student';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  onboardingRequired?: boolean;
  onboardingRole?: 'student'|'trainer'|'admin';
  onboardingBatchId?: string|null;
  organizationAccessBlocked?: boolean;
  managementRole?: 'owner' | 'operations' | 'billing' | 'support' | 'analyst' | null;
  avatar?: string;
  bio?: string;
  skills?: string[];
  xp?: number;
  streak?: number;
  joinedAt: string;
  isActive: boolean;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  instructorId: string;
  instructorName: string;
  duration: string;
  thumbnail?: string;
  category: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  enrolledCount: number;
  completionRate: number;
  modules: Module[];
  tags: string[];
  createdAt: string;
  isPublished: boolean;
}

export interface Module {
  id: string;
  courseId: string;
  title: string;
  order: number;
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  type: 'video' | 'pdf' | 'exercise' | 'quiz' | 'guide';
  duration?: string;
  resourceUrl?: string;
  isCompleted?: boolean;
  order: number;
  description?: string;
  content?: string;
}

export interface CourseEnrollment {
  id: string;
  userId: string;
  courseId: string;
  enrolledAt: string;
  completionPercentage: number;
  lastAccessedAt: string;
}

export type AssignmentStatus = 'draft' | 'published' | 'in_progress' | 'submitted' | 'under_review' | 'completed' | 'overdue';
export type DifficultyLevel = 'easy' | 'medium' | 'hard';
export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'completed';
export type ProjectStatus = 'not_started' | 'planning' | 'development' | 'testing' | 'completed';

export interface Assignment {
  id: string;
  title: string;
  description: string;
  instructions: string;
  courseId: string;
  courseName: string;
  trainerId: string;
  trainerName: string;
  batchId?: string;
  assignedTo: string[]; // user ids
  startDate: string;
  deadline: string;
  maxMarks: number;
  difficulty: DifficultyLevel;
  status: AssignmentStatus;
  attachments: Attachment[];
  evaluationCriteria?: string;
  createdAt: string;
  submissionCount?: number;
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  url: string;
  size?: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  submittedAt: string;
  githubUrl?: string;
  fileUrls?: string[];
  comments?: string;
  marks?: number;
  feedback?: string;
  status: 'submitted' | 'under_review' | 'graded' | 'resubmit';
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  userId: string;
  assignedBy?: string;
  status: TaskStatus;
  priority: Priority;
  dueDate?: string;
  completionPercentage: number;
  subtasks: Subtask[];
  tags?: string[];
  isRecurring?: boolean;
  recurringPattern?: string;
  createdAt: string;
}

export interface Subtask {
  id: string;
  title: string;
  isCompleted: boolean;
}

export interface Blog {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  category: string;
  tags: string[];
  coverImage?: string;
  readingTime: number;
  publishedAt: string;
  isPublished: boolean;
  likes: number;
  views: number;
  isFeatured?: boolean;
}

export interface BlogComment {
  id: string;
  blogId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  createdAt: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  studentId: string;
  studentName: string;
  trainerId: string;
  trainerName: string;
  status: ProjectStatus;
  githubUrl?: string;
  techStack: string[];
  milestones: ProjectMilestone[];
  completionPercentage: number;
  startDate: string;
  endDate?: string;
  feedback?: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  description?: string;
  dueDate: string;
  isCompleted: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'assignment' | 'course' | 'blog' | 'announcement' | 'grade' | 'reminder';
  isRead: boolean;
  createdAt: string;
  link?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  endDate?: string;
  type: 'assignment' | 'task' | 'course' | 'milestone' | 'announcement' | 'exam' | 'live_class';
  color: string;
  description?: string;
  userId: string;
  startTime?: string;
  endTime?: string;
  instructor?: string;
  meetLink?: string;
  moduleName?: string;
  recordingUrl?: string;
  isLive?: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  earnedAt?: string;
  isEarned: boolean;
  xpReward: number;
}

export interface Analytics {
  userId: string;
  assignmentCompletionRate: number;
  courseCompletionRate: number;
  weeklyLearningHours: number[];
  taskCompletionRate: number;
  blogReadingActivity: number[];
  monthlyProductivity: number[];
  skillsLearned: string[];
  currentStreak: number;
  totalXP: number;
}

