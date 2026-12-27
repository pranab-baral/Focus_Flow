import { MoodEntry } from '../../mood/types';
import { TaskItem, TaskPriority } from '../../tasks/types';
import { FocusSessionRecord } from '../../timer/types';

export type ScheduleConflict = {
  date: string;
  taskA: string;
  taskB: string;
  windowA: string;
  windowB: string;
};

export type DailyFocusPoint = {
  dateKey: string;
  label: string;
  minutes: number;
};

export type CategoryBreakdown = {
  category: string;
  pending: number;
  completed: number;
};

export type SmartPlanSummary = {
  topPriorities: TaskItem[];
  conflicts: ScheduleConflict[];
  recommendedFocusMinutes: number;
  recommendedBreakMinutes: number;
  recommendationReason: string;
  last7DaysFocus: DailyFocusPoint[];
  categoryBreakdown: CategoryBreakdown[];
  completionRatePercent: number;
  moodObservation: string | null;
};

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

function parseMinutesOfDay(hhmm: string | null | undefined): number | null {
  if (!hhmm || !/^\d{1,2}:\d{2}$/.test(hhmm.trim())) return null;
  const [hStr, mStr] = hhmm.trim().split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    return null;
  }
  return h * 60 + m;
}

function getDateKeyFromMs(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function buildSmartPlanAndInsights({
  tasks,
  sessions,
  moodEntries,
  todayMood,
  todayStr,
  nowMs,
}: {
  tasks: TaskItem[];
  sessions: FocusSessionRecord[];
  moodEntries: MoodEntry[];
  todayMood: MoodEntry | null;
  todayStr: string;
  nowMs: number;
}): SmartPlanSummary {
  const pending = tasks.filter((t) => !t.completed);
  const completedCount = tasks.length - pending.length;
  const completionRatePercent =
    tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  // 1. Rank top priorities (overdue first, then high priority, then earlier due date)
  const topPriorities = [...pending]
    .sort((a, b) => {
      const aOverdue = Boolean(a.dueDate && a.dueDate < todayStr) ? 1 : 0;
      const bOverdue = Boolean(b.dueDate && b.dueDate < todayStr) ? 1 : 0;
      if (aOverdue !== bOverdue) return bOverdue - aOverdue;

      const pDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      if (pDiff !== 0) return pDiff;

      return (a.dueDate ?? '9999-99-99').localeCompare(b.dueDate ?? '9999-99-99');
    })
    .slice(0, 3);

  // 2. Detect time-block overlaps on the same dueDate
  const conflicts: ScheduleConflict[] = [];
  const timedByDate = new Map<string, { task: TaskItem; start: number; end: number }[]>();

  for (const t of pending) {
    if (!t.dueDate) continue;
    const start = parseMinutesOfDay(t.startTime);
    if (start === null) continue;
    const parsedEnd = parseMinutesOfDay(t.endTime);
    const end = parsedEnd !== null && parsedEnd > start ? parsedEnd : start + 30;
    const list = timedByDate.get(t.dueDate) ?? [];
    list.push({ task: t, start, end });
    timedByDate.set(t.dueDate, list);
  }

  for (const [date, items] of timedByDate.entries()) {
    items.sort((a, b) => a.start - b.start);
    for (let i = 0; i < items.length; i += 1) {
      for (let j = i + 1; j < items.length; j += 1) {
        if (items[j].start < items[i].end) {
          conflicts.push({
            date,
            taskA: items[i].task.title,
            taskB: items[j].task.title,
            windowA: items[i].task.startTime ?? '',
            windowB: items[j].task.startTime ?? '',
          });
        }
      }
    }
  }

  // 3. Suggest realistic focus & break durations
  let recommendedFocusMinutes = 25;
  let recommendedBreakMinutes = 5;
  let recommendationReason = 'Standard 25/5 Pomodoro rhythm for steady progress.';

  if (todayMood?.mood === 'tired' || todayMood?.mood === 'stressed') {
    recommendedFocusMinutes = 15;
    recommendedBreakMinutes = 5;
    recommendationReason =
      'Shorter 15-minute blocks help reduce friction when energy feels low.';
  } else if (todayMood?.mood === 'energized' || todayMood?.mood === 'focused') {
    recommendedFocusMinutes = pending.some((t) => t.priority === 'high') ? 45 : 25;
    recommendedBreakMinutes = recommendedFocusMinutes === 45 ? 10 : 5;
    recommendationReason =
      recommendedFocusMinutes === 45
        ? 'High-priority work + strong energy: try a 45-minute deep-work block.'
        : 'Strong focus state: a 25-minute sprint fits your current list well.';
  } else if (pending.length >= 6) {
    recommendedFocusMinutes = 25;
    recommendedBreakMinutes = 5;
    recommendationReason =
      'With a fuller list today, 25-minute sprints keep momentum without burnout.';
  }

  // 4. Last 7 days focus minutes
  const focusByDay = new Map<string, number>();
  for (const s of sessions) {
    if (s.mode !== 'focus') continue;
    const key = getDateKeyFromMs(s.completedAt);
    focusByDay.set(key, (focusByDay.get(key) ?? 0) + s.durationMinutes);
  }

  const last7DaysFocus: DailyFocusPoint[] = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(nowMs);
    d.setDate(d.getDate() - i);
    const dateKey = getDateKeyFromMs(d.getTime());
    const label = d.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2);
    last7DaysFocus.push({
      dateKey,
      label,
      minutes: focusByDay.get(dateKey) ?? 0,
    });
  }

  // 5. Category workload distribution
  const catMap = new Map<string, { pending: number; completed: number }>();
  for (const t of tasks) {
    const entry = catMap.get(t.category) ?? { pending: 0, completed: 0 };
    if (t.completed) entry.completed += 1;
    else entry.pending += 1;
    catMap.set(t.category, entry);
  }
  const categoryBreakdown: CategoryBreakdown[] = Array.from(catMap.entries()).map(
    ([category, counts]) => ({ category, ...counts }),
  );

  // 6. Descriptive mood-productivity observation (never claiming causation)
  let moodObservation: string | null = null;
  if (moodEntries.length >= 2 && sessions.length >= 2) {
    const moodFocusTotals = new Map<string, { totalMins: number; days: number }>();
    for (const m of moodEntries) {
      const mins = focusByDay.get(m.date) ?? 0;
      const cur = moodFocusTotals.get(m.mood) ?? { totalMins: 0, days: 0 };
      cur.totalMins += mins;
      cur.days += 1;
      moodFocusTotals.set(m.mood, cur);
    }
    let bestMood: string | null = null;
    let bestAvg = -1;
    for (const [moodName, stats] of moodFocusTotals.entries()) {
      const avg = stats.totalMins / stats.days;
      if (avg > bestAvg && stats.totalMins > 0) {
        bestAvg = avg;
        bestMood = moodName;
      }
    }
    if (bestMood) {
      moodObservation = `Observation: Your logged focus minutes averaged ${Math.round(bestAvg)}m on days marked "${bestMood}" (correlation only, not causation).`;
    }
  }

  return {
    topPriorities,
    conflicts,
    recommendedFocusMinutes,
    recommendedBreakMinutes,
    recommendationReason,
    last7DaysFocus,
    categoryBreakdown,
    completionRatePercent,
    moodObservation,
  };
}
