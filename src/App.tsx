import {ScreenRecorder} from './components/ScreenRecorder';
import {requiresBatchCode} from './lib/batchOnboarding';
import {WorkspaceErrorBoundary} from './components/layout/WorkspaceErrorBoundary';

import React from 'react';
import {Button} from './components/ui/Button';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { FocusTimerProvider } from './context/FocusTimerContext';
import { ToastProvider } from './components/ui/Toast';
import { AppLayout } from './components/layout/AppLayout';
import { platformCourses } from './data/platformCourses';

const AcceptOrganizationInvitation=React.lazy(()=>import('./pages/trainer/TrainerInvitations').then(module=>({default:module.AcceptOrganizationInvitation})));
const InvitationAcceptance=React.lazy(()=>import('./pages/InvitationAcceptance').then(module=>({default:module.InvitationAcceptance})));
const ClassroomEntry=React.lazy(()=>import('./pages/classroom/ClassroomPage').then(module=>({default:module.ClassroomEntry})));
const BatchCodeOnboarding=React.lazy(()=>import('./pages/BatchCodeOnboarding').then(module=>({default:module.BatchCodeOnboarding})));
const WorkWorkspace=React.lazy(()=>import('./pages/work/WorkWorkspace').then(module=>({default:module.WorkWorkspace})));
const StudentKnowledge=React.lazy(()=>import('./pages/student/StudentKnowledge').then(module=>({default:module.StudentKnowledge})));
const StudentInsights=React.lazy(()=>import('./pages/student/StudentKnowledge').then(module=>({default:module.StudentInsights})));
const StudentBatchesPage=React.lazy(()=>import('./pages/student/StudentBatchesPage').then(module=>({default:module.StudentBatchesPage})));
const StudentBatchPage=React.lazy(()=>import('./pages/student/StudentBatchPage').then(module=>({default:module.StudentBatchPage})));
const NotificationsPage=React.lazy(()=>import('./pages/NotificationsPage').then(module=>({default:module.NotificationsPage})));
const AccountPage=React.lazy(()=>import('./pages/AccountPage').then(module=>({default:module.AccountPage})));
const CalendarPage=React.lazy(()=>import('./pages/CalendarPage').then(module=>({default:module.CalendarPage})));
const PublicDrawingPage=React.lazy(()=>import('./pages/classroom/PublicDrawingPage').then(module=>({default:module.PublicDrawingPage})));
const LoginPage=React.lazy(()=>import('./pages/LoginPage').then(module=>({default:module.LoginPage})));
const SignedOutPage=React.lazy(()=>import('./pages/SignedOutPage').then(module=>({default:module.SignedOutPage})));
const SignupPage=React.lazy(()=>import('./pages/SignupPage').then(module=>({default:module.SignupPage})));
const DashboardPage=React.lazy(()=>import('./pages/DashboardPage').then(module=>({default:module.DashboardPage})));
const RoadmapPage=React.lazy(()=>import('./pages/RoadmapPage').then(module=>({default:module.RoadmapPage})));
const CoursesPage=React.lazy(()=>import('./pages/CoursesPage').then(module=>({default:module.CoursesPage})));
const CertificationEntry=React.lazy(()=>import('./pages/certifications/CertificationRoute').then(module=>({default:module.CertificationEntry})));
const WhyLinuxEntry=React.lazy(()=>import('./pages/WhyLinuxPage').then(module=>({default:module.WhyLinuxPage})));
const LinuxBasicsPage=React.lazy(()=>import('./pages/LinuxBasicsPage').then(module=>({default:module.LinuxBasicsPage})));
const MainCoursePage=React.lazy(()=>import('./pages/MainCoursePage').then(module=>({default:module.MainCoursePage})));
const CourseDetailPage=React.lazy(()=>import('./pages/CourseDetailPage').then(module=>({default:module.CourseDetailPage})));
const StudentWorkspace=React.lazy(()=>import('./pages/student/StudentWorkspace').then(module=>({default:module.StudentWorkspace})));
const AdminPortal=React.lazy(()=>import('./pages/admin/AdminPortal').then(module=>({default:module.AdminPortal})));
const ManagementPortal=React.lazy(()=>import('./pages/management/ManagementPortal').then(module=>({default:module.ManagementPortal})));
const ManagementLogin=React.lazy(()=>import('./pages/management/ManagementLogin').then(module=>({default:module.ManagementLogin})));
const TrainerPortal=React.lazy(()=>import('./pages/trainer/TrainerPortal').then(module=>({default:module.TrainerPortal})));
const LearningWorkPage=React.lazy(()=>import('./pages/trainer/LearningWorkPage').then(module=>({default:module.LearningWorkPage})));
const SandboxPage=React.lazy(()=>import('./pages/SandboxPage').then(module=>({default:module.SandboxPage})));


function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400 font-medium">Loading OrivianCampus...</p>
        </div>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if(requiresBatchCode(user))return <Navigate to="/join-batch" replace/>;
  if(user.organizationAccessBlocked)return <OrganizationBlocked/>;
  return <>{children}</>;
}

function OrganizationBlocked(){
 const {logout}=useAuth();
 return <main className="mp-access-page"><h1>Organization access is unavailable</h1><p>Your identity is retained, but your organization or membership is not enabled. Contact your administrator or review a new organization invitation.</p><AcceptOrganizationInvitation/><Button variant="ghost" onClick={logout}>Sign out</Button></main>;
}

function RoleWorkspacePage({kind}:{kind:string}){const {user}=useAuth();if(user?.managementRole)return <Navigate to="/management/organizations" replace/>;if(user?.role==='admin')return <Navigate to={kind==='reports'?'/admin/reports':kind==='calendar'?'/admin/calendar':kind==='team'?'/admin/people/trainers':'/admin/batches'} replace/>;if(user?.role==='trainer')return <Navigate to={kind==='team'?'/trainer/invitations':kind==='calendar'?'/trainer/calendar':kind==='reports'?'/trainer/work?view=reports':kind==='updates'?'/trainer/work?view=notifications':kind==='tasks'?'/trainer/work?type=task':'/trainer/work'} replace/>;if(kind==='updates')return <NotificationsPage/>;if(kind==='tasks')return <WorkWorkspace role="student" initialType="task"/>;if(kind==='team')return <Navigate to="/profile" replace/>;if(kind==='calendar')return <CalendarPage/>;if(kind==='reports')return <StudentInsights/>;if(kind==='blog')return <StudentKnowledge/>;return <LearningWorkPage projectsOnly={kind==='projects'}/>;}

function NotificationEntry(){const {user}=useAuth();return user?.managementRole?<Navigate to="/management/notifications" replace/>:user?.role==='admin'?<Navigate to="/admin/notifications" replace/>:user?.role==='trainer'?<Navigate to="/trainer/notifications" replace/>:<NotificationsPage/>;}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/trainer/*" element={<TrainerPortal />} />
      <Route path="/admin/*" element={<AdminPortal />} />
      <Route path="/management/login" element={<ManagementLogin />} />
      <Route path="/management/*" element={<ManagementPortal />} />
      <Route path="/shared-board" element={<PublicDrawingPage/>}/>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signed-out" element={<SignedOutPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/invitations/accept" element={<InvitationAcceptance />} />
      <Route path="/join-batch" element={<BatchCodeOnboarding />} />
      <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="roadmap" element={<RoadmapPage />} />
        <Route path="courses" element={<CoursesPage />} />
        <Route path="certifications" element={<CertificationEntry />} />
        <Route path="courses/devops/certifications" element={<CertificationEntry />} />
        <Route path="why-linux" element={<WhyLinuxEntry />} />
        <Route path="courses/devops/why-linux" element={<WhyLinuxEntry />} />
        <Route path="courses/why-linux" element={<WhyLinuxEntry />} />
        <Route path="linux-basics" element={<LinuxBasicsPage />} />
        <Route path="courses/linux-basics" element={<LinuxBasicsPage />} />
        <Route path="courses/c1/topic-01" element={<LinuxBasicsPage />} />
        {platformCourses.map(course=><Route key={course.id} path={'courses/'+course.id} element={<MainCoursePage courseId={course.id}/>}/>)}
        <Route path="courses/:id" element={<CourseDetailPage />} />
        <Route path="assignments" element={<RoleWorkspacePage kind="work" />} />
        <Route path="assignments/:id" element={<Navigate to="/learning-work" replace />} />
        <Route path="learning-work" element={<RoleWorkspacePage kind="work" />} />
        <Route path="work" element={<RoleWorkspacePage kind="work" />} />
        <Route path="tasks" element={<RoleWorkspacePage kind="tasks" />} />
        <Route path="classroom" element={<ClassroomEntry/>}/><Route path="my-batches" element={<StudentBatchesPage />} />
        <Route path="my-batches/:batchId" element={<StudentBatchPage />} />
        <Route path="blog" element={<RoleWorkspacePage kind="blog" />} />
        <Route path="blog/:id" element={<RoleWorkspacePage kind="blog" />} />
        <Route path="projects" element={<RoleWorkspacePage kind="projects" />} />
        <Route path="calendar" element={<RoleWorkspacePage kind="calendar" />} />
        <Route path="analytics" element={<RoleWorkspacePage kind="reports" />} />
        <Route path="notifications" element={<NotificationEntry/>} />
        <Route path="profile" element={<AccountPage />} />
        <Route path="settings" element={<AccountPage />} />
        <Route path="team" element={<RoleWorkspacePage kind="team" />} />
        <Route path="students" element={<Navigate to="/team" replace />} />
        <Route path="students/:id" element={<Navigate to="/team" replace />} />
        <Route path="users" element={<Navigate to="/team" replace />} />
        <Route path="sandbox" element={<React.Suspense fallback={<p role="status">Loading practice terminal…</p>}><SandboxPage /></React.Suspense>} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <FocusTimerProvider>
          <ToastProvider><ScreenRecorder/>
            <WorkspaceErrorBoundary><React.Suspense fallback={<p className="p-8" role="status">Loading your workspace…</p>}><AppRoutes /></React.Suspense></WorkspaceErrorBoundary>
          </ToastProvider>
        </FocusTimerProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
