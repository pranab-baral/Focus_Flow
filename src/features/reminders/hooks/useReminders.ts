import { useCallback, useEffect, useState } from 'react';

import {
  pullModuleFromCloud,
  scheduleModuleCloudSync,
} from '../../../services/cloudSync';
import {
  cancelScheduledNotification,
  scheduleDailyReminderNotification,
} from '../../../services/notifications';
import { readStorageValue, writeStorageValue } from '../../../services/storage';
import { NotificationPreferences, ReminderItem } from '../types';

const DEFAULT_PREFS: NotificationPreferences = {
  focusCompleteEnabled: true,
  breakReminderEnabled: true,
  taskRemindersEnabled: true,
  dailyPlanningReminderTime: '08:30',
};

export function useReminders(uid: string) {
  const remindersKey = `focusflow:reminders:${uid}`;
  const prefsKey = `focusflow:notif-prefs:${uid}`;

  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [preferences, setPreferences] = useState<NotificationPreferences>(DEFAULT_PREFS);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      readStorageValue<ReminderItem[]>(remindersKey, []),
      readStorageValue<NotificationPreferences>(prefsKey, DEFAULT_PREFS),
    ]).then(async ([savedReminders, savedPrefs]) => {
      if (!mounted) return;
      const localReminders = Array.isArray(savedReminders) ? savedReminders : [];
      setReminders(localReminders);
      if (savedPrefs && typeof savedPrefs === 'object') {
        setPreferences({ ...DEFAULT_PREFS, ...savedPrefs });
      }

      const cloud = await pullModuleFromCloud<ReminderItem[]>(uid, 'reminders');
      if (!mounted) return;
      if (cloud?.data && Array.isArray(cloud.data)) {
        if (localReminders.length === 0 && cloud.data.length > 0) {
          setReminders(cloud.data);
          void writeStorageValue(remindersKey, cloud.data);
        }
      } else if (localReminders.length > 0) {
        scheduleModuleCloudSync(uid, 'reminders', localReminders);
      }
    });
    return () => {
      mounted = false;
    };
  }, [prefsKey, remindersKey, uid]);

  const addReminder = useCallback(
    (title: string, time: string, recurrence: ReminderItem['recurrence'] = 'daily') => {
      const trimmed = title.trim();
      if (!trimmed) return;
      const normalizedTime = time.trim() || '09:00';
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const item: ReminderItem = {
        id,
        title: trimmed,
        time: normalizedTime,
        recurrence,
        enabled: true,
        notificationId: null,
        createdAt: Date.now(),
      };
      setReminders((prev) => {
        const next = [item, ...prev];
        void writeStorageValue(remindersKey, next);
        scheduleModuleCloudSync(uid, 'reminders', next);
        return next;
      });
      void scheduleDailyReminderNotification(trimmed, normalizedTime).then((notifId) => {
        if (!notifId) return;
        setReminders((prev) => {
          const next = prev.map((r) =>
            r.id === id ? { ...r, notificationId: notifId } : r,
          );
          void writeStorageValue(remindersKey, next);
          return next;
        });
      });
    },
    [remindersKey, uid],
  );

  const toggleReminder = useCallback(
    (id: string) => {
      setReminders((prev) => {
        const target = prev.find((r) => r.id === id);
        if (target?.enabled && target.notificationId) {
          void cancelScheduledNotification(target.notificationId);
        } else if (target && !target.enabled) {
          void scheduleDailyReminderNotification(target.title, target.time).then((notifId) => {
            if (!notifId) return;
            setReminders((cur) => {
              const updated = cur.map((r) =>
                r.id === id ? { ...r, notificationId: notifId } : r,
              );
              void writeStorageValue(remindersKey, updated);
              return updated;
            });
          });
        }
        const next = prev.map((r) =>
          r.id === id
            ? {
                ...r,
                enabled: !r.enabled,
                notificationId: r.enabled ? null : r.notificationId,
              }
            : r,
        );
        void writeStorageValue(remindersKey, next);
        scheduleModuleCloudSync(uid, 'reminders', next);
        return next;
      });
    },
    [remindersKey, uid],
  );

  const deleteReminder = useCallback(
    (id: string) => {
      setReminders((prev) => {
        const target = prev.find((r) => r.id === id);
        if (target?.notificationId) {
          void cancelScheduledNotification(target.notificationId);
        }
        const next = prev.filter((r) => r.id !== id);
        void writeStorageValue(remindersKey, next);
        scheduleModuleCloudSync(uid, 'reminders', next);
        return next;
      });
    },
    [remindersKey, uid],
  );

  const updatePreferences = useCallback(
    (patch: Partial<NotificationPreferences>) => {
      setPreferences((prev) => {
        const next = { ...prev, ...patch };
        void writeStorageValue(prefsKey, next);
        return next;
      });
    },
    [prefsKey],
  );

  return {
    reminders,
    preferences,
    addReminder,
    toggleReminder,
    deleteReminder,
    updatePreferences,
  };
}
