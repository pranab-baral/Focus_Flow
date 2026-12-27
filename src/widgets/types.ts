export type FocusWidgetProps = {
  dateLabel: string;
  pendingCount: number;
  completedCount: number;
  totalCount: number;
  focusStatus: string;
  nextReminder: string;
  topTasks: string[];
};

export const DEFAULT_WIDGET_PROPS: FocusWidgetProps = {
  dateLabel: 'Today',
  pendingCount: 0,
  completedCount: 0,
  totalCount: 0,
  focusStatus: 'Ready · 25m',
  nextReminder: 'No upcoming reminders',
  topTasks: [],
};
