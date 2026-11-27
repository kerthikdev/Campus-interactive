import { getLocalDateString } from './userProgress';

export interface DailyPlanItem { id: string; text: string; done: boolean }
const planKey = (userId: string, date: string) => `oriviancampus_daily_plan_${userId}_${date}`;
export function readDailyPlan(userId: string, date: string): DailyPlanItem[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(planKey(userId, date)) || '[]');
    if (!Array.isArray(data)) return [];
    const ids = new Set<string>();
    return data.filter((item): item is DailyPlanItem => {
      if (!item || typeof item.id !== 'string' || ids.has(item.id) || typeof item.text !== 'string' || !item.text.trim() || item.text.length > 120 || typeof item.done !== 'boolean') return false;
      ids.add(item.id); return true;
    }).slice(0, 12);
  } catch { return []; }
}
export function writeDailyPlan(userId: string, date: string, items: DailyPlanItem[]) {
  if (items.length > 12 || items.some(item => !item.text.trim() || item.text.length > 120)) throw new RangeError('Use up to 12 tasks, with 120 characters each.');
  localStorage.setItem(planKey(userId, date), JSON.stringify(items));
}
export function buildStudyActivity(history: Record<string, number>, days: 7 | 30, todayMinutes: number, now = new Date()) {
  const rows = Array.from({ length: days }, (_, index) => {
    const date = new Date(now); date.setDate(date.getDate() - (days - 1 - index));
    const key = getLocalDateString(date);
    const value = index === days - 1 ? todayMinutes : history[key];
    return { key, date, minutes: Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0 };
  });
  const total = rows.reduce((sum, row) => sum + row.minutes, 0);
  const active = rows.filter(row => row.minutes > 0).length;
  const peak = Math.max(0, ...rows.map(row => row.minutes));
  return { rows, total, active, peak, average: Math.round(total / days) };
}
