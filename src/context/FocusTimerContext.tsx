import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { getStudyGoal, saveStudyGoal } from '../lib/studyPreferences';
import { useAuth } from './AuthContext';
import {
  fetchUserProgressFromBackend,
  getUserStudyHistory,
  getUserStreak,
  recordUserStudyActivity,
  getLocalDateString
} from '../lib/userProgress';

interface FocusTimerContextType {
  timerSeconds: number;
  isTimerRunning: boolean; // True when user is actively reading/scrolling/learning
  isUserActive: boolean;
  activeStatusText: string;
  todayMinutes: number;
  dailyGoalMinutes: number;
  updateDailyGoal: (minutes: number) => boolean;
  currentStreak: number;
  longestStreak: number;
  studyHistory: Record<string, number>;
  formatTimer: (totalSecs: number) => string;
  formatDuration: (mins: number) => string;
}

const FocusTimerContext = createContext<FocusTimerContextType | undefined>(undefined);

// Idle threshold: if user doesn't scroll, click, or type for 45s, pause automatic tracking
const IDLE_TIMEOUT_MS = 45000;

export function FocusTimerProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const currentUserId = user?.id || user?.email || 'guest';

  const [isUserActive, setIsUserActive] = useState<boolean>(true);
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [todayMinutes, setTodayMinutes] = useState<number>(0);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(() => getStudyGoal(currentUserId));
  const [currentStreak, setCurrentStreak] = useState<number>(0);
  const [longestStreak, setLongestStreak] = useState<number>(0);
  const [studyHistory, setStudyHistory] = useState<Record<string, number>>({});

  const lastActivityRef = useRef<number>(Date.now());
  const secondAccumulatorRef = useRef<number>(0);
  const isDocumentVisibleRef = useRef<boolean>(typeof document !== 'undefined' ? document.visibilityState === 'visible' : true);

  // Initialize data on mount or user switch
  useEffect(() => {
    if (!currentUserId) return;

    setDailyGoalMinutes(getStudyGoal(currentUserId));
    const history = getUserStudyHistory(currentUserId);
    const todayStr = getLocalDateString(new Date());
    const minsToday = history[todayStr] || 0;
    const streaks = getUserStreak(currentUserId);

    setStudyHistory(history);
    setTodayMinutes(minsToday);
    setTimerSeconds(minsToday * 60);
    setCurrentStreak(streaks.currentStreak);
    setLongestStreak(streaks.longestStreak);
    lastActivityRef.current = Date.now();
    secondAccumulatorRef.current = 0;
    let active = true;
    if (user?.role === 'student' && !user.managementRole) fetchUserProgressFromBackend(currentUserId).then(() => {
      if (!active) return;
      const savedHistory = getUserStudyHistory(currentUserId);
      const savedMinutes = savedHistory[getLocalDateString()] || 0;
      const savedStreak = getUserStreak(currentUserId);
      setStudyHistory(savedHistory);
      setTodayMinutes(previous => Math.max(previous, savedMinutes));
      setTimerSeconds(previous => Math.max(previous, savedMinutes * 60));
      setCurrentStreak(savedStreak.currentStreak);
      setLongestStreak(savedStreak.longestStreak);
    });
    return () => { active = false; };
  }, [currentUserId]);

  // Activity handler: triggered by scrolling, reading, clicking, typing, touching
  const handleUserActivity = useCallback(() => {
    lastActivityRef.current = Date.now();
    if (!isUserActive && isDocumentVisibleRef.current) {
      setIsUserActive(true);
    }
  }, [isUserActive]);

  // Setup global event listeners to detect user reading, scrolling & interactions
  useEffect(() => {
    const events = ['scroll', 'mousemove', 'keydown', 'click', 'touchstart', 'wheel'];
    
    // Throttle activity event registration
    let throttleTimeout: NodeJS.Timeout | null = null;
    const throttledHandler = () => {
      if (!throttleTimeout) {
        handleUserActivity();
        throttleTimeout = setTimeout(() => {
          throttleTimeout = null;
        }, 800);
      }
    };

    events.forEach(ev => {
      window.addEventListener(ev, throttledHandler, { passive: true });
    });

    // Custom event listener for in-app actions (e.g. running commands in terminal, quiz answering)
    const onCustomActivity = () => handleUserActivity();
    window.addEventListener('learnhub:user-activity', onCustomActivity);

    // Tab visibility handling (auto-pause if user switches tabs or minimizes)
    const handleVisibilityChange = () => {
      const visible = document.visibilityState === 'visible';
      isDocumentVisibleRef.current = visible;
      if (!visible) {
        setIsUserActive(false);
      } else {
        lastActivityRef.current = Date.now();
        setIsUserActive(true);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', () => {
      isDocumentVisibleRef.current = true;
      lastActivityRef.current = Date.now();
      setIsUserActive(true);
    });
    window.addEventListener('blur', () => {
      // Don't immediately pause on blur to allow reading dual monitors, but mark idle sooner
      lastActivityRef.current = Date.now() - (IDLE_TIMEOUT_MS - 10000);
    });

    return () => {
      events.forEach(ev => window.removeEventListener(ev, throttledHandler));
      window.removeEventListener('learnhub:user-activity', onCustomActivity);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (throttleTimeout) clearTimeout(throttleTimeout);
    };
  }, [handleUserActivity]);

  // Master Automatic Ticker: runs every second to track genuine active learning time
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const timeSinceActivity = now - lastActivityRef.current;
      const isVisible = isDocumentVisibleRef.current;

      // User is active if tab is visible AND last interaction was within idle threshold
      const activelyLearning = !user?.managementRole && user?.role === 'student' && isVisible && timeSinceActivity < IDLE_TIMEOUT_MS;

      setIsUserActive(activelyLearning);

      if (activelyLearning) {
        // Accumulate active seconds
        setTimerSeconds(prev => prev + 1);
        secondAccumulatorRef.current += 1;

        // When a full 60 seconds of active reading/learning is reached, record to persistence
        if (secondAccumulatorRef.current >= 60) {
          secondAccumulatorRef.current = 0;
          recordUserStudyActivity(currentUserId, 1);

          setTodayMinutes(prev => prev + 1);
          const updatedHistory = getUserStudyHistory(currentUserId);
          setStudyHistory(updatedHistory);
          const streaks = getUserStreak(currentUserId);
          setCurrentStreak(streaks.currentStreak);
          setLongestStreak(streaks.longestStreak);
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [currentUserId, user?.managementRole, user?.role]);

  const updateDailyGoal = (minutes: number) => {
    try { saveStudyGoal(currentUserId, minutes); setDailyGoalMinutes(minutes); return true; }
    catch { return false; }
  };

  const formatTimer = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    if (hrs > 0) {
      return `${hrs}h ${mins}m ${secs}s`;
    }
    return `${mins}m ${secs.toString().padStart(2, '0')}s`;
  };

  const formatDuration = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
  };

  return (
    <FocusTimerContext.Provider
      value={{
        timerSeconds,
        isTimerRunning: isUserActive,
        isUserActive,
        activeStatusText: isUserActive ? 'Actively Reading & Learning' : 'Idle (Paused)',
        todayMinutes,
        dailyGoalMinutes,
        updateDailyGoal,
        currentStreak,
        longestStreak,
        studyHistory,
        formatTimer,
        formatDuration
      }}
    >
      {children}
    </FocusTimerContext.Provider>
  );
}

export function useFocusTimer() {
  const context = useContext(FocusTimerContext);
  if (!context) {
    throw new Error('useFocusTimer must be used within a FocusTimerProvider');
  }
  return context;
}
