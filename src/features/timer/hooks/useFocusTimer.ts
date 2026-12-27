import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';

import {
  pullModuleFromCloud,
  scheduleModuleCloudSync,
} from '../../../services/cloudSync';
import {
  cancelScheduledNotification,
  scheduleFocusCompleteNotification,
} from '../../../services/notifications';
import { readStorageValue, writeStorageValue } from '../../../services/storage';
import {
  FocusMode,
  FocusSessionRecord,
  SessionOutcome,
  TimerState,
} from '../types';

const MODE_DEFAULT_MINUTES: Record<FocusMode, number> = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15,
};

function getDayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function useFocusTimer({
  uid,
  defaultMinutes = 25,
  onSessionComplete,
}: {
  uid: string;
  defaultMinutes?: number;
  onSessionComplete: (completedMode: FocusMode, durationMinutes: number) => void;
}) {
  const storageKey = `focusflow:timer:${uid}`;
  const historyKey = `focusflow:sessions:${uid}`;

  const [mode, setModeState] = useState<FocusMode>('focus');
  const [durationMinutes, setDurationMinutes] = useState(defaultMinutes);
  const [remainingSeconds, setRemainingSeconds] = useState(defaultMinutes * 60);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [timerReady, setTimerReady] = useState(false);
  const [sessions, setSessions] = useState<FocusSessionRecord[]>([]);
  const [pendingOutcomeSessionId, setPendingOutcomeSessionId] = useState<string | null>(null);
  const [statsNow, setStatsNow] = useState(() => Date.now());

  const completionGuardRef = useRef(false);
  const scheduledNotifIdRef = useRef<string | null>(null);
  const onSessionCompleteRef = useRef(onSessionComplete);

  useEffect(() => {
    onSessionCompleteRef.current = onSessionComplete;
  }, [onSessionComplete]);

  const recordCompletedSession = useCallback(
    (completedMode: FocusMode, mins: number) => {
      const now = Date.now();
      const id = `${now}-${Math.random().toString(36).slice(2, 7)}`;
      const record: FocusSessionRecord = {
        id,
        mode: completedMode,
        durationMinutes: mins,
        completedAt: now,
        outcome: 'completed',
      };
      setStatsNow(now);
      setSessions((prev) => {
        const next = [record, ...prev].slice(0, 200);
        void writeStorageValue(historyKey, next);
        scheduleModuleCloudSync(uid, 'sessions', next);
        return next;
      });
      if (completedMode === 'focus') {
        setPendingOutcomeSessionId(id);
      }
      onSessionCompleteRef.current(completedMode, mins);
    },
    [historyKey, uid],
  );

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      const [savedTimer, savedHistory] = await Promise.all([
        readStorageValue<TimerState | null>(storageKey, null),
        readStorageValue<FocusSessionRecord[]>(historyKey, []),
      ]);

      if (!isMounted) return;

      const localHistory = Array.isArray(savedHistory) ? savedHistory : [];
      setSessions(localHistory);

      void pullModuleFromCloud<FocusSessionRecord[]>(uid, 'sessions').then((cloud) => {
        if (!isMounted) return;
        if (cloud?.data && Array.isArray(cloud.data)) {
          if (localHistory.length === 0 && cloud.data.length > 0) {
            setSessions(cloud.data);
            void writeStorageValue(historyKey, cloud.data);
          }
        } else if (localHistory.length > 0) {
          scheduleModuleCloudSync(uid, 'sessions', localHistory);
        }
      });

      if (!savedTimer) return;

      const loadedMode: FocusMode =
        savedTimer.mode === 'shortBreak' || savedTimer.mode === 'longBreak'
          ? savedTimer.mode
          : 'focus';

      const nextDuration =
        typeof savedTimer.durationMinutes === 'number' &&
        Number.isFinite(savedTimer.durationMinutes)
          ? Math.min(120, Math.max(1, Math.round(savedTimer.durationMinutes)))
          : MODE_DEFAULT_MINUTES[loadedMode];

      const nextRemaining =
        typeof savedTimer.remainingSeconds === 'number' &&
        Number.isFinite(savedTimer.remainingSeconds)
          ? Math.max(0, Math.round(savedTimer.remainingSeconds))
          : nextDuration * 60;

      setModeState(loadedMode);
      setDurationMinutes(nextDuration);

      if (typeof savedTimer.endAt === 'number' && Number.isFinite(savedTimer.endAt)) {
        const secondsLeft = Math.max(0, Math.ceil((savedTimer.endAt - Date.now()) / 1000));
        setRemainingSeconds(secondsLeft);
        if (secondsLeft > 0) {
          setEndAt(savedTimer.endAt);
          completionGuardRef.current = false;
        } else {
          setEndAt(null);
          completionGuardRef.current = true;
          recordCompletedSession(loadedMode, nextDuration);
        }
        return;
      }

      setRemainingSeconds(nextRemaining);
      setEndAt(null);
    };

    load()
      .catch((error) => {
        console.warn('Failed to load timer state:', error);
      })
      .finally(() => {
        if (isMounted) setTimerReady(true);
      });

    return () => {
      isMounted = false;
    };
  }, [historyKey, recordCompletedSession, storageKey, uid]);

  useEffect(() => {
    if (timerReady && endAt === null) {
      void writeStorageValue(storageKey, {
        mode,
        durationMinutes,
        remainingSeconds,
        endAt,
      });
    } else if (timerReady && endAt !== null) {
      void writeStorageValue(storageKey, {
        mode,
        durationMinutes,
        remainingSeconds: Math.max(0, Math.ceil((endAt - Date.now()) / 1000)),
        endAt,
      });
    }
    // Only persist when timer configuration or running state changes, not every second tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [durationMinutes, endAt, mode, storageKey, timerReady]);

  useEffect(() => {
    if (endAt === null) return;

    const syncFromClock = () => {
      const nextRemaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setRemainingSeconds(nextRemaining);

      if (nextRemaining === 0 && !completionGuardRef.current) {
        completionGuardRef.current = true;
        scheduledNotifIdRef.current = null;
        setEndAt(null);
        recordCompletedSession(mode, durationMinutes);
      }
    };

    const interval = setInterval(syncFromClock, 500);
    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        syncFromClock();
      }
    });

    return () => {
      clearInterval(interval);
      appStateSub.remove();
    };
  }, [durationMinutes, endAt, mode, recordCompletedSession]);

  const startOrPause = useCallback(() => {
    if (endAt !== null) {
      const nextRemaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setRemainingSeconds(nextRemaining);
      completionGuardRef.current = false;
      setEndAt(null);
      void cancelScheduledNotification(scheduledNotifIdRef.current);
      scheduledNotifIdRef.current = null;
      return;
    }

    const seconds = remainingSeconds > 0 ? remainingSeconds : durationMinutes * 60;
    completionGuardRef.current = false;
    setRemainingSeconds(seconds);
    setEndAt(Date.now() + seconds * 1000);
    void scheduleFocusCompleteNotification(seconds, mode !== 'focus').then((id) => {
      scheduledNotifIdRef.current = id;
    });
  }, [durationMinutes, endAt, mode, remainingSeconds]);

  const resetTimer = useCallback(() => {
    completionGuardRef.current = false;
    setEndAt(null);
    setRemainingSeconds(durationMinutes * 60);
    void cancelScheduledNotification(scheduledNotifIdRef.current);
    scheduledNotifIdRef.current = null;
  }, [durationMinutes]);

  const adjustDuration = useCallback(
    (change: number) => {
      const minMins = mode === 'focus' ? 5 : 1;
      const maxMins = mode === 'focus' ? 120 : 45;
      const nextDuration = Math.min(maxMins, Math.max(minMins, durationMinutes + change));
      completionGuardRef.current = false;
      setDurationMinutes(nextDuration);
      setRemainingSeconds(nextDuration * 60);
      setEndAt(null);
      void cancelScheduledNotification(scheduledNotifIdRef.current);
      scheduledNotifIdRef.current = null;
    },
    [durationMinutes, mode],
  );

  const switchMode = useCallback((nextMode: FocusMode) => {
    const nextMins = MODE_DEFAULT_MINUTES[nextMode];
    completionGuardRef.current = false;
    setModeState(nextMode);
    setDurationMinutes(nextMins);
    setRemainingSeconds(nextMins * 60);
    setEndAt(null);
    void cancelScheduledNotification(scheduledNotifIdRef.current);
    scheduledNotifIdRef.current = null;
  }, []);

  const updateSessionOutcome = useCallback(
    (
      sessionId: string,
      outcome: SessionOutcome,
      taskId?: string | null,
      taskTitle?: string | null,
      note?: string,
    ) => {
      setSessions((prev) => {
        const next = prev.map((s) =>
          s.id === sessionId
            ? { ...s, outcome, taskId: taskId ?? s.taskId, taskTitle: taskTitle ?? s.taskTitle, note }
            : s,
        );
        void writeStorageValue(historyKey, next);
        scheduleModuleCloudSync(uid, 'sessions', next);
        return next;
      });
      setPendingOutcomeSessionId(null);
    },
    [historyKey, uid],
  );

  const dismissOutcomePrompt = useCallback(() => {
    setPendingOutcomeSessionId(null);
  }, []);

  const formattedTime = useMemo(() => {
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }, [remainingSeconds]);

  const progress = useMemo(
    () => (durationMinutes === 0 ? 0 : remainingSeconds / (durationMinutes * 60)),
    [durationMinutes, remainingSeconds],
  );

  const { todayFocusMinutes, weeklyFocusMinutes, focusStreakDays } = useMemo(() => {
    const now = statsNow;
    const todayKey = getDayKey(now);
    const weekAgo = now - 7 * 24 * 60 * 60 * 1000;

    let todayMins = 0;
    let weekMins = 0;
    const activeDays = new Set<string>();

    for (const s of sessions) {
      if (s.mode !== 'focus') continue;
      const dayKey = getDayKey(s.completedAt);
      activeDays.add(dayKey);
      if (dayKey === todayKey) todayMins += s.durationMinutes;
      if (s.completedAt >= weekAgo) weekMins += s.durationMinutes;
    }

    let streak = 0;
    const cursor = new Date(now);
    if (!activeDays.has(todayKey)) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (activeDays.has(getDayKey(cursor.getTime()))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    return {
      todayFocusMinutes: todayMins,
      weeklyFocusMinutes: weekMins,
      focusStreakDays: streak,
    };
  }, [sessions, statsNow]);

  return {
    mode,
    durationMinutes,
    remainingSeconds,
    endAt,
    formattedTime,
    progress,
    timerRunning: endAt !== null,
    timerReady,
    sessions,
    todayFocusMinutes,
    weeklyFocusMinutes,
    focusStreakDays,
    pendingOutcomeSessionId,
    startOrPause,
    resetTimer,
    adjustDuration,
    switchMode,
    updateSessionOutcome,
    dismissOutcomePrompt,
  };
}
