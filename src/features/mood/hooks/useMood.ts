import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  pullModuleFromCloud,
  scheduleModuleCloudSync,
} from '../../../services/cloudSync';
import { readStorageValue, writeStorageValue } from '../../../services/storage';
import { getTodayDateString } from '../../tasks/hooks/useTasks';
import { MOOD_OPTIONS, MoodEntry, MoodLevel } from '../types';

export function useMood(uid: string) {
  const storageKey = `focusflow:moods:${uid}`;
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [moodReady, setMoodReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    readStorageValue<MoodEntry[]>(storageKey, [])
      .then(async (saved) => {
        if (!mounted) return;
        const local = Array.isArray(saved) ? saved : [];
        setEntries(local);

        const cloud = await pullModuleFromCloud<MoodEntry[]>(uid, 'moods');
        if (!mounted) return;
        if (cloud?.data && Array.isArray(cloud.data)) {
          if (local.length === 0 && cloud.data.length > 0) {
            setEntries(cloud.data);
            void writeStorageValue(storageKey, cloud.data);
          }
        } else if (local.length > 0) {
          scheduleModuleCloudSync(uid, 'moods', local);
        }
      })
      .finally(() => {
        if (mounted) setMoodReady(true);
      });
    return () => {
      mounted = false;
    };
  }, [storageKey, uid]);

  const logMood = useCallback(
    (mood: MoodLevel, note?: string) => {
      const today = getTodayDateString();
      const entry: MoodEntry = {
        id: `${Date.now()}`,
        date: today,
        mood,
        note: note?.trim() || undefined,
        createdAt: Date.now(),
      };

      setEntries((prev) => {
        const withoutToday = prev.filter((e) => e.date !== today);
        const next = [entry, ...withoutToday].slice(0, 90);
        void writeStorageValue(storageKey, next);
        scheduleModuleCloudSync(uid, 'moods', next);
        return next;
      });
    },
    [storageKey, uid],
  );

  const todayMood = useMemo(() => {
    const today = getTodayDateString();
    return entries.find((e) => e.date === today) ?? null;
  }, [entries]);

  const todayRecommendation = useMemo(() => {
    if (!todayMood) return null;
    return MOOD_OPTIONS.find((m) => m.value === todayMood.mood) ?? null;
  }, [todayMood]);

  return {
    entries,
    todayMood,
    todayRecommendation,
    moodReady,
    logMood,
  };
}
