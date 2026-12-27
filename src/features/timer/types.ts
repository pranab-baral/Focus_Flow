export type FocusMode = 'focus' | 'shortBreak' | 'longBreak';

export type SessionOutcome = 'completed' | 'more_time' | 'interrupted';

export type TimerState = {
  mode: FocusMode;
  durationMinutes: number;
  remainingSeconds: number;
  endAt: number | null;
};

export type FocusSessionRecord = {
  id: string;
  mode: FocusMode;
  durationMinutes: number;
  completedAt: number;
  taskId?: string | null;
  taskTitle?: string | null;
  outcome: SessionOutcome;
  note?: string;
};
