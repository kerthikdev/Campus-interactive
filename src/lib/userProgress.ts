import { apiFetch } from './api';
/**
 * Dynamic User Progress Store (Per-Student Isolation & MongoDB Sync)
 * Ensures every registered student has completely independent dynamic progress.
 */

export interface UserProgressData {
  userId: string;
  initialized?: boolean;
  lessonCompletion?: Record<string,boolean>;
  guideCheckpointChanges?: Record<string,Record<string,boolean>>;
  enrolledCourseIds?: string[];
  guideCheckpoints?: Record<string,string[]>;
  completedLessons?: string[];
  completedTasks?: string[];
  submittedAssignments?: string[];
  completedAssignments?: string[];
  submittedProjects?: Record<string, any>;
  customNotes?: Record<string, string>;
  studyMinutes?: number;
  studyHistory?: Record<string, number>;
  streak?: number;
  longestStreak?: number;
  quizAttempt?: any;
  isEnrolled?: boolean;
  updatedAt?: string;
}

// Scoped key generator
const getScopedKey = (userId: string, key: string) => `orivian_${key}_${userId || 'guest'}`;

// ─── COMPLETED LESSONS ────────────────────────────────────────────────────────
export function getUserCompletedLessons(userId: string): Set<string> {
  if (!userId) return new Set();
  try {
    const raw = localStorage.getItem(getScopedKey(userId, 'completed_lessons'));
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

export function saveUserCompletedLessons(userId: string, lessons: Set<string>) {
  if (!userId) return;
  const previous=getUserCompletedLessons(userId);
  const changes=Object.fromEntries([...new Set([...previous,...lessons])].filter(id=>previous.has(id)!==lessons.has(id)).map(id=>[id,lessons.has(id)]));
  const list = Array.from(lessons);
  try {
    localStorage.setItem(getScopedKey(userId, 'completed_lessons'), JSON.stringify(list));
  } catch (e) {
    console.warn('Failed to save completed lessons locally:', e);
  }
  // Asynchronously sync to MongoDB Atlas
  pushProgressToBackend(userId, { lessonCompletion: changes });
}

// ─── COMPLETED PRACTICAL TASKS ───────────────────────────────────────────────
export function getUserCompletedTasks(userId: string): Set<string> {
  if (!userId) return new Set();
  try {
    const raw = localStorage.getItem(getScopedKey(userId, 'completed_tasks'));
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

export function saveUserCompletedTasks(userId: string, tasks: Set<string>) {
  if (!userId) return;
  const list = Array.from(tasks);
  try {
    localStorage.setItem(getScopedKey(userId, 'completed_tasks'), JSON.stringify(list));
  } catch (e) {
    console.warn('Failed to save completed tasks locally:', e);
  }
  pushProgressToBackend(userId, { completedTasks: list });
}

// ─── SUBMITTED ASSIGNMENTS ───────────────────────────────────────────────────
export function getUserSubmittedAssignments(userId: string): Set<string> {
  if (!userId) return new Set();
  try {
    const raw = localStorage.getItem(getScopedKey(userId, 'submitted_assignments'));
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

export function saveUserSubmittedAssignments(userId: string, assignments: Set<string>) {
  if (!userId) return;
  const list = Array.from(assignments);
  try {
    localStorage.setItem(getScopedKey(userId, 'submitted_assignments'), JSON.stringify(list));
  } catch (e) {
    console.warn('Failed to save submitted assignments locally:', e);
  }
  pushProgressToBackend(userId, { submittedAssignments: list });
}

// ─── SUBMITTED MINI PROJECTS ────────────────────────────────────────────────
export function getUserSubmittedProjects(userId: string): Record<string, any> {
  if (!userId) return {};
  try {
    const raw = localStorage.getItem(getScopedKey(userId, 'submitted_projects'));
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveUserSubmittedProjects(userId: string, projects: Record<string, any>) {
  if (!userId) return;
  try {
    localStorage.setItem(getScopedKey(userId, 'submitted_projects'), JSON.stringify(projects));
  } catch (e) {
    console.warn('Failed to save submitted projects locally:', e);
  }
  pushProgressToBackend(userId, { submittedProjects: projects });
}

// ─── CUSTOM LESSON NOTES ─────────────────────────────────────────────────────
export function getUserCustomNotes(userId: string): Record<string, string> {
  if (!userId) return {};
  try {
    const raw = localStorage.getItem(getScopedKey(userId, 'custom_notes'));
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveUserCustomNotes(userId: string, notes: Record<string, string>) {
  if (!userId) return;
  try {
    localStorage.setItem(getScopedKey(userId, 'custom_notes'), JSON.stringify(notes));
  } catch (e) {
    console.warn('Failed to save custom notes locally:', e);
  }
  pushProgressToBackend(userId, { customNotes: notes });
}

// ─── STUDY MINUTES & DAILY ACTIVITY LOG ──────────────────────────────────────
export function getLocalDateString(d: Date = new Date()): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getUserStudyHistory(userId: string): Record<string, number> {
  if (!userId) return {};
  try {
    const raw = localStorage.getItem(getScopedKey(userId, 'study_history'));
    if (raw) return JSON.parse(raw);
  } catch {}

  // Baseline default for demo student Alex (u1) so they have an active streak history
  if (userId === 'u1') {
    const today = new Date();
    const d1 = new Date(today); d1.setDate(d1.getDate() - 2);
    const d2 = new Date(today); d2.setDate(d2.getDate() - 1);
    const defaults: Record<string, number> = {
      [getLocalDateString(d1)]: 45,
      [getLocalDateString(d2)]: 60,
      [getLocalDateString(today)]: 25,
    };
    try {
      localStorage.setItem(getScopedKey(userId, 'study_history'), JSON.stringify(defaults));
    } catch {}
    return defaults;
  }
  return {};
}

export function calculateStreak(history: Record<string, number>): { currentStreak: number; longestStreak: number } {
  const dates = Object.keys(history).filter(d => (history[d] || 0) > 0).sort();
  if (dates.length === 0) return { currentStreak: 0, longestStreak: 0 };

  const todayStr = getLocalDateString(new Date());
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayStr = getLocalDateString(yesterdayDate);

  let currentStreak = 0;
  let checkDate: Date | null = new Date();

  // If user hasn't studied today yet, check if yesterday was active to keep streak alive
  if (!history[todayStr] || history[todayStr] <= 0) {
    if (history[yesterdayStr] && history[yesterdayStr] > 0) {
      checkDate = yesterdayDate;
    } else {
      checkDate = null;
    }
  }

  if (checkDate) {
    const curr = new Date(checkDate);
    while (true) {
      const s = getLocalDateString(curr);
      if (history[s] && history[s] > 0) {
        currentStreak++;
        curr.setDate(curr.getDate() - 1);
      } else {
        break;
      }
    }
  }

  // Calculate longest streak across history
  let longestStreak = currentStreak;
  let running = 0;
  let prevTime: number | null = null;
  const dayMs = 86400000;

  for (const dStr of dates) {
    const time = new Date(dStr + 'T00:00:00').getTime();
    if (prevTime === null) {
      running = 1;
    } else {
      const diffDays = Math.round((time - prevTime) / dayMs);
      if (diffDays === 1) {
        running++;
      } else if (diffDays > 1) {
        running = 1;
      }
    }
    prevTime = time;
    if (running > longestStreak) longestStreak = running;
  }

  return { currentStreak, longestStreak: Math.max(longestStreak, currentStreak) };
}

export function getUserStreak(userId: string): { currentStreak: number; longestStreak: number } {
  if (!userId) return { currentStreak: 0, longestStreak: 0 };
  const history = getUserStudyHistory(userId);
  return calculateStreak(history);
}

export function recordUserStudyActivity(userId: string, minutesToAdd: number) {
  if (!userId || minutesToAdd <= 0) return;
  const history = getUserStudyHistory(userId);
  const todayStr = getLocalDateString(new Date());
  history[todayStr] = (history[todayStr] || 0) + minutesToAdd;

  try {
    localStorage.setItem(getScopedKey(userId, 'study_history'), JSON.stringify(history));
  } catch (e) {
    console.warn('Failed to save study history locally:', e);
  }

  const currentTotal = getUserStudyMinutes(userId) + minutesToAdd;
  saveUserStudyMinutes(userId, currentTotal);

  const { currentStreak, longestStreak } = calculateStreak(history);
  try {
    localStorage.setItem(getScopedKey(userId, 'current_streak'), String(currentStreak));
    localStorage.setItem(getScopedKey(userId, 'longest_streak'), String(longestStreak));
  } catch {}

  pushProgressToBackend(userId, {
    studyMinutes: currentTotal,
    studyHistory: history,
    streak: currentStreak,
    longestStreak
  });
}

// ─── PERSISTENT FOCUS TIMER STATE ────────────────────────────────────────────
export interface FocusTimerState {
  isRunning: boolean;
  startTime: number;
  accumulatedSeconds: number;
}

export function getFocusTimerState(userId: string): FocusTimerState {
  if (!userId) return { isRunning: false, startTime: 0, accumulatedSeconds: 0 };
  try {
    const raw = localStorage.getItem(getScopedKey(userId, 'focus_timer_state'));
    if (raw) return JSON.parse(raw);
  } catch {}
  return { isRunning: false, startTime: 0, accumulatedSeconds: 0 };
}

export function saveFocusTimerState(userId: string, state: FocusTimerState) {
  if (!userId) return;
  try {
    localStorage.setItem(getScopedKey(userId, 'focus_timer_state'), JSON.stringify(state));
  } catch (e) {
    console.warn('Failed to save focus timer state:', e);
  }
}

export function getUserStudyMinutes(userId: string): number {
  if (!userId) return 0;
  try {
    const raw = localStorage.getItem(getScopedKey(userId, 'study_minutes'));
    return raw ? Number(raw) : 0;
  } catch {
    return 0;
  }
}

export function saveUserStudyMinutes(userId: string, minutes: number) {
  if (!userId) return;
  try {
    localStorage.setItem(getScopedKey(userId, 'study_minutes'), String(minutes));
  } catch (e) {
    console.warn('Failed to save study minutes locally:', e);
  }
  pushProgressToBackend(userId, { studyMinutes: minutes });
}

// ─── COURSE ENROLLMENT STATUS ────────────────────────────────────────────────
export function getUserEnrolled(userId: string): boolean {
  if (!userId) return false;
  try {
    const raw = localStorage.getItem(getScopedKey(userId, 'linux_enrolled'));
    return raw !== null ? raw === 'true' : (userId === 'u1');
  } catch {
    return userId === 'u1';
  }
}

export function saveUserEnrolled(userId: string, enrolled: boolean) {
  if (!userId) return;
  try {
    localStorage.setItem(getScopedKey(userId, 'linux_enrolled'), enrolled ? 'true' : 'false');
  } catch (e) {
    console.warn('Failed to save enrollment status locally:', e);
  }
  pushProgressToBackend(userId, { isEnrolled: enrolled });
}

// ─── BACKEND SYNC (MONGODB ATLAS) ───────────────────────────────────────────
export async function fetchUserProgressFromBackend(userId: string): Promise<UserProgressData | null> {
  if (!userId) return null;
  try {
    if(hasPendingProgress(userId)&&!await flushPendingProgress(userId))return null;
    const res = await apiFetch(`/api/students/${userId}/progress`);
    if (res.ok) {
      let data: UserProgressData = await res.json();
      if(data.initialized===false) {
        // Preserve a legacy browser cache before hydrating from the new SQL store.
        const keys=['completed_lessons','completed_tasks','submitted_assignments','submitted_projects','custom_notes','study_minutes','study_history','linux_enrolled','guide_checkpoints','current_streak','longest_streak'];
        if(keys.some(key=>localStorage.getItem(getScopedKey(userId,key))!==null)){
        const snapshot:Partial<UserProgressData>={completedLessons:[...getUserCompletedLessons(userId)],completedTasks:[...getUserCompletedTasks(userId)],submittedAssignments:[...getUserSubmittedAssignments(userId)],submittedProjects:getUserSubmittedProjects(userId),customNotes:getUserCustomNotes(userId),guideCheckpoints:getGuideCheckpoints(userId),streak:getUserStreak(userId).currentStreak,longestStreak:getUserStreak(userId).longestStreak,studyMinutes:getUserStudyMinutes(userId),studyHistory:getUserStudyHistory(userId),isEnrolled:getUserEnrolled(userId)};
        const imported=await apiFetch(`/api/students/${userId}/progress`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(snapshot)});
        if(!imported.ok)return null;
        const refreshed=await apiFetch(`/api/students/${userId}/progress`);
        if(!refreshed.ok)return null;
        data=await refreshed.json();
        }
      }

      if(data.enrolledCourseIds)localStorage.setItem(getScopedKey(userId,'enrolled_course_ids'),JSON.stringify(data.enrolledCourseIds));
      if(data.guideCheckpoints)localStorage.setItem(getScopedKey(userId,'guide_checkpoints'),JSON.stringify(data.guideCheckpoints));
      // Hydrate local cache if backend has newer data
      if (data.completedLessons !== undefined) {
        localStorage.setItem(getScopedKey(userId, 'completed_lessons'), JSON.stringify(data.completedLessons));
      }
      if (data.completedTasks !== undefined) {
        localStorage.setItem(getScopedKey(userId, 'completed_tasks'), JSON.stringify(data.completedTasks));
      }
      if (data.submittedAssignments !== undefined) {
        localStorage.setItem(getScopedKey(userId, 'submitted_assignments'), JSON.stringify(data.submittedAssignments));
      }
      if (data.submittedProjects !== undefined) {
        localStorage.setItem(getScopedKey(userId, 'submitted_projects'), JSON.stringify(data.submittedProjects));
      }
      if (data.customNotes !== undefined) {
        localStorage.setItem(getScopedKey(userId, 'custom_notes'), JSON.stringify(data.customNotes));
      }
      if (data.studyMinutes !== undefined) {
        localStorage.setItem(getScopedKey(userId, 'study_minutes'), String(data.studyMinutes));
      }
      if (data.studyHistory !== undefined) {
        localStorage.setItem(getScopedKey(userId, 'study_history'), JSON.stringify(data.studyHistory));
      }
      if (data.streak !== undefined) {
        localStorage.setItem(getScopedKey(userId, 'current_streak'), String(data.streak));
      }
      if (data.longestStreak !== undefined) {
        localStorage.setItem(getScopedKey(userId, 'longest_streak'), String(data.longestStreak));
      }
      if (data.isEnrolled !== undefined) {
        localStorage.setItem(getScopedKey(userId, 'linux_enrolled'), data.isEnrolled ? 'true' : 'false');
      }

      return data;
    }
  } catch (e) {
    console.warn('Could not sync progress from backend:', e);
  }
  return null;
}

const progressWrites=new Map<string,Promise<boolean>>();
const pendingKey=(userId:string)=>getScopedKey(userId,'pending_progress');
export function hasPendingProgress(userId:string){try{return Boolean(localStorage.getItem(pendingKey(userId)));}catch{return false;}}
function signalSync(){if(typeof window!=='undefined')window.dispatchEvent(new Event('oriviancampus:progress-sync'));}
export function flushPendingProgress(userId:string):Promise<boolean>{
 const previous=progressWrites.get(userId)||Promise.resolve(true);
 const next=previous.catch(()=>false).then(async()=>{
  const raw=localStorage.getItem(pendingKey(userId));if(!raw)return true;
  try {
   const response=await apiFetch(`/api/students/${userId}/progress`,{method:'POST',headers:{'Content-Type':'application/json'},body:raw});
   if(!response.ok)throw new Error('Progress sync failed.');
   if(localStorage.getItem(pendingKey(userId))===raw)localStorage.removeItem(pendingKey(userId));
   signalSync();return true;
  }catch{signalSync();return false;}
 });
 progressWrites.set(userId,next);return next;
}
export async function pushProgressToBackend(userId:string,update:Partial<UserProgressData>){
 if(!userId)return;
 try {const previous=JSON.parse(localStorage.getItem(pendingKey(userId))||'{}');const merged={...previous,...update};if(update.lessonCompletion)merged.lessonCompletion={...previous.lessonCompletion,...update.lessonCompletion};if(update.guideCheckpoints)merged.guideCheckpoints={...previous.guideCheckpoints,...update.guideCheckpoints};if(update.guideCheckpointChanges){merged.guideCheckpointChanges={...previous.guideCheckpointChanges};for(const [guide,changes] of Object.entries(update.guideCheckpointChanges))merged.guideCheckpointChanges[guide]={...previous.guideCheckpointChanges?.[guide],...changes};}localStorage.setItem(pendingKey(userId),JSON.stringify(merged));signalSync();await flushPendingProgress(userId);}catch{signalSync();}
}
export function getUserEnrolledCourseIds(userId:string):string[]{try{return JSON.parse(localStorage.getItem(getScopedKey(userId,'enrolled_course_ids'))||'[]');}catch{return [];}}
export function saveUserEnrolledCourseIds(userId:string,ids:string[]){localStorage.setItem(getScopedKey(userId,'enrolled_course_ids'),JSON.stringify([...new Set(ids)]));void pushProgressToBackend(userId,{enrolledCourseIds:[...new Set(ids)]});}

// Reading checkpoints stay separate from academic lesson completion.
export function getGuideCheckpoints(userId:string):Record<string,string[]> {
  try{
    const value:unknown=JSON.parse(localStorage.getItem(getScopedKey(userId,'guide_checkpoints'))||'{}');
    if(!value||typeof value!=='object'||Array.isArray(value))return {};
    return Object.fromEntries(Object.entries(value).filter(([,ids])=>Array.isArray(ids)&&ids.every(id=>typeof id==='string')).map(([key,ids])=>[key,[...new Set(ids as string[])]]));
  }catch{return {};}
}
export function saveGuideCheckpoints(userId:string,guideId:string,partIds:string[]) {
  const all=getGuideCheckpoints(userId);const previous=new Set(all[guideId]||[]);const next=new Set(partIds);
  const changes=Object.fromEntries([...new Set([...previous,...next])].filter(id=>previous.has(id)!==next.has(id)).map(id=>[id,next.has(id)]));
  const checkpoints={...all,[guideId]:[...next]};
  localStorage.setItem(getScopedKey(userId,'guide_checkpoints'),JSON.stringify(checkpoints));
  void pushProgressToBackend(userId,{guideCheckpointChanges:{[guideId]:changes}});
  return checkpoints;
}
