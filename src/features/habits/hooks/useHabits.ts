import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  pullModuleFromCloud,
  scheduleModuleCloudSync,
} from '../../../services/cloudSync';
import { readStorageValue, writeStorageValue } from '../../../services/storage';
import { getTodayDateString } from '../../tasks/hooks/useTasks';
import { HabitItem } from '../types';

function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getHabitStreak(completedDates: string[], todayStr: string): number {
  const set = new Set(completedDates);
  const cursor = new Date(`${todayStr}T00:00:00`);
  if (!set.has(todayStr)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let streak = 0;
  while (set.has(formatDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function useHabits(uid: string) {
  const storageKey = `focusflow:habits:${uid}`;
  const [habits, setHabits] = useState<HabitItem[]>([]);
  const [habitsReady, setHabitsReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    readStorageValue<HabitItem[]>(storageKey, [])
      .then(async (saved) => {
        if (!mounted) return;
        const local = Array.isArray(saved)
          ? saved.filter(
              (h) =>
                h &&
                typeof h.id === 'string' &&
                typeof h.title === 'string' &&
                Array.isArray(h.completedDates),
            )
          : [];
        setHabits(local);

        const cloud = await pullModuleFromCloud<HabitItem[]>(uid, 'habits');
        if (!mounted) return;
        if (cloud?.data && Array.isArray(cloud.data)) {
          if (local.length === 0 && cloud.data.length > 0) {
            setHabits(cloud.data);
            void writeStorageValue(storageKey, cloud.data);
          }
        } else if (local.length > 0) {
          scheduleModuleCloudSync(uid, 'habits', local);
        }
      })
      .finally(() => {
        if (mounted) setHabitsReady(true);
      });
    return () => {
      mounted = false;
    };
  }, [storageKey, uid]);

  const addHabit = useCallback(
    (title: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      const item: HabitItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: trimmed,
        completedDates: [],
        createdAt: Date.now(),
      };
      setHabits((prev) => {
        const next = [...prev, item];
        void writeStorageValue(storageKey, next);
        scheduleModuleCloudSync(uid, 'habits', next);
        return next;
      });
    },
    [storageKey, uid],
  );

  const toggleHabitToday = useCallback(
    (habitId: string) => {
      const today = getTodayDateString();
      setHabits((prev) => {
        const next = prev.map((h) => {
          if (h.id !== habitId) return h;
          const hasToday = h.completedDates.includes(today);
          return {
            ...h,
            completedDates: hasToday
              ? h.completedDates.filter((d) => d !== today)
              : [...h.completedDates, today],
          };
        });
        void writeStorageValue(storageKey, next);
        scheduleModuleCloudSync(uid, 'habits', next);
        return next;
      });
    },
    [storageKey, uid],
  );

  const deleteHabit = useCallback(
    (habitId: string) => {
      setHabits((prev) => {
        const next = prev.filter((h) => h.id !== habitId);
        void writeStorageValue(storageKey, next);
        scheduleModuleCloudSync(uid, 'habits', next);
        return next;
      });
    },
    [storageKey, uid],
  );

  const weeklyConsistencyPercent = useMemo(() => {
    if (habits.length === 0) return 0;
    const today = new Date();
    const last7: string[] = [];
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      last7.push(formatDateKey(d));
    }
    let doneCount = 0;
    for (const h of habits) {
      const set = new Set(h.completedDates);
      for (const day of last7) {
        if (set.has(day)) doneCount += 1;
      }
    }
    return Math.round((doneCount / (habits.length * 7)) * 100);
  }, [habits]);

  return {
    habits,
    habitsReady,
    weeklyConsistencyPercent,
    addHabit,
    toggleHabitToday,
    deleteHabit,
  };
}
