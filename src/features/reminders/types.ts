export type ReminderItem = {
  id: string;
  title: string;
  time: string; // HH:mm
  recurrence: 'once' | 'daily' | 'weekly';
  enabled: boolean;
  notificationId?: string | null;
  createdAt: number;
};

export type NotificationPreferences = {
  focusCompleteEnabled: boolean;
  breakReminderEnabled: boolean;
  taskRemindersEnabled: boolean;
  dailyPlanningReminderTime: string | null; // e.g. '08:30'
};
