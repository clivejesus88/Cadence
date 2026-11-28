import { format, subDays } from 'date-fns';
import { FocusSession } from '../types/session';
import { roundWhole } from './time';

export function calculateCurrentStreak(sessions: FocusSession[]): number {
  const daysWithFocus = new Set(
    sessions.filter((s) => s.type === 'focus' && s.completed).map((s) => s.date)
  );
  let streak = 0;
  let cursor = new Date();
  while (daysWithFocus.has(format(cursor, 'yyyy-MM-dd'))) {
    streak += 1;
    cursor = subDays(cursor, 1);
  }
  return streak;
}

export function longestFocusStreak(sessions: FocusSession[]): number {
  const days = Array.from(
    new Set(sessions.filter((s) => s.type === 'focus' && s.completed).map((s) => s.date))
  ).sort();
  let best = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const day of days) {
    const d = new Date(`${day}T00:00:00`);
    if (prev && (d.getTime() - prev.getTime()) / 86400000 === 1) run += 1;
    else run = 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

export function todayFocusMinutes(sessions: FocusSession[]): number {
  const today = format(new Date(), 'yyyy-MM-dd');
  const minutes = sessions.
  filter((s) => s.date === today && s.type === 'focus' && s.completed).
  reduce((sum, s) => sum + s.durationMinutes, 0);
  return roundWhole(minutes);
}

export function weeklyFocusMinutes(sessions: FocusSession[]): {day: string;minutes: number;}[] {
  const result: {day: string;minutes: number;}[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = subDays(new Date(), i);
    const iso = format(d, 'yyyy-MM-dd');
    const minutes = sessions.
    filter((s) => s.date === iso && s.type === 'focus' && s.completed).
    reduce((sum, s) => sum + s.durationMinutes, 0);
    result.push({ day: format(d, 'EEE'), minutes: roundWhole(minutes) });
  }
  return result;
}

export function rangeFocusMinutes(sessions: FocusSession[], days: number): {day: string;minutes: number;}[] {
  const result: {day: string;minutes: number;}[] = [];
  const fmt = days > 62 ? 'MMM d' : days > 31 ? 'MMM d' : 'EEE';
  for (let i = days - 1; i >= 0; i--) {
    const d = subDays(new Date(), i);
    const iso = format(d, 'yyyy-MM-dd');
    const minutes = sessions.
    filter((s) => s.date === iso && s.type === 'focus' && s.completed).
    reduce((sum, s) => sum + s.durationMinutes, 0);
    result.push({ day: format(d, fmt), minutes: roundWhole(minutes) });
  }
  return result;
}

export function monthlyFocusMinutes(sessions: FocusSession[], months = 6): {label: string;minutes: number;}[] {
  const result: {label: string;minutes: number;}[] = [];
  const now = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const minutes = sessions.
    filter((s) => s.date.startsWith(key) && s.type === 'focus' && s.completed).
    reduce((sum, s) => sum + s.durationMinutes, 0);
    result.push({ label: format(d, 'MMM'), minutes: roundWhole(minutes) });
  }
  return result;
}