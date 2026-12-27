export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskCategory = 'Work' | 'Personal' | 'Study' | 'Health' | 'General';
export type TaskRecurrence = 'none' | 'daily' | 'weekly' | 'monthly';
export type TaskViewFilter = 'today' | 'upcoming' | 'overdue' | 'all' | 'completed';

export type SubtaskItem = {
  id: string;
  title: string;
  completed: boolean;
};

export type TaskItem = {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  completedAt?: number | null;
  createdAt: number;
  priority: TaskPriority;
  category: TaskCategory;
  dueDate?: string | null; // YYYY-MM-DD
  startTime?: string | null; // HH:mm
  endTime?: string | null; // HH:mm
  recurrence: TaskRecurrence;
  reminderMinutesBefore?: number | null;
  subtasks: SubtaskItem[];
};

export const TASK_CATEGORIES: TaskCategory[] = [
  'General',
  'Work',
  'Study',
  'Personal',
  'Health',
];

export const TASK_PRIORITIES: TaskPriority[] = ['low', 'medium', 'high'];

export const TASK_RECURRENCES: { value: TaskRecurrence; label: string }[] = [
  { value: 'none', label: 'Once' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];
