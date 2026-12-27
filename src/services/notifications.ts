import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const CHANNEL_ID = 'focusflow-reminders';

try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
} catch {
  // Ignore if notification handler is unavailable in this runtime (e.g. web/Expo Go limitations)
}

export async function ensureNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: 'FocusFlow Reminders',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#1769AA',
      });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    if (existingStatus === 'granted') {
      return true;
    }

    const { status } = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: false,
        allowSound: true,
      },
    });

    return status === 'granted';
  } catch (error) {
    console.warn('Notification permission check failed:', error);
    return false;
  }
}

export async function scheduleFocusCompleteNotification(
  secondsFromNow: number,
  isBreak: boolean,
): Promise<string | null> {
  if (Platform.OS === 'web' || secondsFromNow <= 0) {
    return null;
  }

  try {
    const granted = await ensureNotificationPermissions();
    if (!granted) return null;

    return await Notifications.scheduleNotificationAsync({
      content: {
        title: isBreak ? 'Break complete' : 'Focus session complete',
        body: isBreak
          ? 'Ready to jump back into your next priority?'
          : 'Great work! Take a moment to log your session outcome.',
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: Math.max(1, Math.round(secondsFromNow)),
        channelId: Platform.OS === 'android' ? CHANNEL_ID : undefined,
      },
    });
  } catch (error) {
    console.warn('Failed to schedule focus notification:', error);
    return null;
  }
}

export async function scheduleDailyReminderNotification(
  title: string,
  hhmm: string,
): Promise<string | null> {
  if (Platform.OS === 'web') return null;

  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;

  try {
    const granted = await ensureNotificationPermissions();
    if (!granted) return null;

    return await Notifications.scheduleNotificationAsync({
      content: {
        title: 'FocusFlow Reminder',
        body: title,
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId: Platform.OS === 'android' ? CHANNEL_ID : undefined,
      },
    });
  } catch (error) {
    console.warn('Failed to schedule daily reminder:', error);
    return null;
  }
}

export async function cancelScheduledNotification(id: string | null | undefined): Promise<void> {
  if (!id || Platform.OS === 'web') return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    // Ignore if already fired or cancelled
  }
}
