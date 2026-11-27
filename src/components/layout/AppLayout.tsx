import React, { useEffect, useRef, useState } from 'react';
import {LearningSyncStatus} from '../workflow/LearningSyncStatus';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import {useAuth} from '../../context/AuthContext';
import {trainerDestination} from '../../lib/trainerNavigation';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import {FloatingTerminalWidget} from '../sandbox/FloatingTerminalWidget';

interface AppLayoutProps {
  title?: string;
}

export function AppLayout({ title }: AppLayoutProps) {
  const location = useLocation();
  const { pathname } = location;
  const {user} = useAuth();
  const main = useRef<HTMLElement>(null);
  useEffect(() => { main.current?.scrollTo({ top: 0, behavior: 'auto' }); main.current?.focus({ preventScroll: true }); }, [pathname]);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  if(user?.role==='trainer') return <Navigate to={trainerDestination(location.pathname+location.search+location.hash)} replace/>;

  return (
    <div className="workspace-shell flex h-[100dvh] w-full overflow-hidden bg-gray-50 dark:bg-gray-950 relative">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <Sidebar
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <Topbar
          title={title}
          onOpenMobileMenu={() => setMobileSidebarOpen(true)}
        />
        <main ref={main} id="main-content" tabIndex={-1} className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-7 pb-24 sm:pb-24">
          <div className="max-w-[1240px] mx-auto w-full"><LearningSyncStatus/><React.Suspense fallback={<p role="status" className="p-6">Loading page…</p>}><Outlet /></React.Suspense></div>
        </main>
      </div>
      <React.Suspense fallback={null}><FloatingTerminalWidget /></React.Suspense>
    </div>
  );
}
