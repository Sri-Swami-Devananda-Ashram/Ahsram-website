import type { ScheduleEntry, TimeOfDay } from '@ashram/types';

/** Index = day number used in the database (0 = Sunday). */
export const DAY_NAMES = [
  { short: 'Sun', long: 'Sunday' },
  { short: 'Mon', long: 'Monday' },
  { short: 'Tue', long: 'Tuesday' },
  { short: 'Wed', long: 'Wednesday' },
  { short: 'Thu', long: 'Thursday' },
  { short: 'Fri', long: 'Friday' },
  { short: 'Sat', long: 'Saturday' },
] as const;

/** "06:30" → "6:30 am", "13:00" → "1:00 pm". */
export function formatTimeOfDay(time: TimeOfDay): string {
  const [h = 0, m = 0] = time.split(':').map(Number);
  const suffix = h < 12 ? 'am' : 'pm';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatTimeRange(e: Pick<ScheduleEntry, 'startTime' | 'endTime'>): string {
  return e.endTime
    ? `${formatTimeOfDay(e.startTime)} – ${formatTimeOfDay(e.endTime)}`
    : formatTimeOfDay(e.startTime);
}

/** "Every day", "Weekdays", "Weekends" or "Mon, Wed, Fri". */
export function formatDays(days: number[]): string {
  const set = new Set(days);
  if (set.size === 0 || set.size === 7) return 'Every day';
  const key = [...set].sort((a, b) => a - b).join(',');
  if (key === '1,2,3,4,5') return 'Weekdays';
  if (key === '0,6') return 'Weekends';
  return [...set]
    .sort((a, b) => a - b)
    .map((d) => DAY_NAMES[d]?.short ?? '')
    .join(', ');
}

/** Whether the entry runs on the given weekday (0 = Sunday). */
export function runsOn(e: Pick<ScheduleEntry, 'daysOfWeek'>, weekday: number): boolean {
  return e.daysOfWeek.length === 0 || e.daysOfWeek.includes(weekday);
}
