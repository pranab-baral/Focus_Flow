import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  pullModuleFromCloud,
  scheduleModuleCloudSync,
} from '../../../services/cloudSync';
import { readStorageValue, writeStorageValue } from '../../../services/storage';
import {
  SubtaskItem,
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TaskCategory,
  TaskItem,
  TaskPriority,
  TaskRecurrence,
} from '../types';

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getNextRecurrenceDate(baseDateStr: string | null | undefined, recurrence: TaskRecurrence): string {
  const base = baseDateStr ? new Date(`${baseDateStr}T00:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) {
    return getTodayDateString();
  }
  if (recurrence === 'daily') {
    base.setDate(base.getDate() + 1);
  } else if (recurrence === 'weekly') {
    base.setDate(base.getDate() + 7);
  } else if (recurrence === 'monthly') {
    base.setMonth(base.getMonth() + 1);
  }
  const y = base.getFullYear();
  const m = String(base.getMonth() + 1).padStart(2, '0');
  const d = String(base.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeSubtasks(raw: unknown): SubtaskItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (s): s is SubtaskItem =>
        Boolean(s) &&
        typeof s === 'object' &&
        typeof (s as Record<string, unknown>).id === 'string' &&
        typeof (s as Record<string, unknown>).title === 'string' &&
        typeof (s as Record<string, unknown>).completed === 'boolean',
    )
    .map((s) => ({ id: s.id, title: s.title, completed: s.completed }));
}

function normalizeTask(item: unknown): TaskItem | null {
  if (!item || typeof item !== 'object') return null;
  const c = item as Record<string, unknown>;
  if (typeof c.id !== 'string' || typeof c.title !== 'string' || typeof c.completed !== 'boolean') {
    return null;
  }

  const priority: TaskPriority = TASK_PRIORITIES.includes(c.priority as TaskPriority)
    ? (c.priority as TaskPriority)
    : 'medium';

  const category: TaskCategory = TASK_CATEGORIES.includes(c.category as TaskCategory)
    ? (c.category as TaskCategory)
    : 'General';

  const recurrence: TaskRecurrence =
    c.recurrence === 'daily' || c.recurrence === 'weekly' || c.recurrence === 'monthly'
      ? c.recurrence
      : 'none';

  return {
    id: c.id,
    title: c.title,
    description: typeof c.description === 'string' ? c.description : undefined,
    completed: c.completed,
    completedAt: typeof c.completedAt === 'number' ? c.completedAt : null,
    createdAt: typeof c.createdAt === 'number' ? c.createdAt : Date.now(),
    priority,
    category,
    dueDate: typeof c.dueDate === 'string' ? c.dueDate : getTodayDateString(),
    startTime: typeof c.startTime === 'string' ? c.startTime : null,
    endTime: typeof c.endTime === 'string' ? c.endTime : null,
    recurrence,
    reminderMinutesBefore:
      typeof c.reminderMinutesBefore === 'number' ? c.reminderMinutesBefore : null,
    subtasks: normalizeSubtasks(c.subtasks),
  };
}

function normalizeTasks(value: unknown): TaskItem[] {
  if (!Array.isArray(value)) return [];
  return value.map(normalizeTask).filter((t): t is TaskItem => t !== null);
}

export type NewTaskInput = Partial<Omit<TaskItem, 'id' | 'createdAt' | 'completed'>> & {
  title: string;
};

export function useTasks(uid: string) {
  const storageKey = `focusflow:tasks:${uid}`;

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [taskDraft, setTaskDraft] = useState('');
  const [tasksReady, setTasksReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadTasks = async () => {
      const savedTasks = await readStorageValue<unknown>(storageKey, []);
      const localNormalized = normalizeTasks(savedTasks);
      if (isMounted) {
        setTasks(localNormalized);
      }

      const cloud = await pullModuleFromCloud<unknown>(uid, 'tasks');
      if (!isMounted) return;
      if (cloud?.data) {
        const cloudNormalized = normalizeTasks(cloud.data);
        if (localNormalized.length === 0 && cloudNormalized.length > 0) {
          setTasks(cloudNormalized);
          void writeStorageValue(storageKey, cloudNormalized);
        }
      } else if (localNormalized.length > 0) {
        scheduleModuleCloudSync(uid, 'tasks', localNormalized);
      }
    };

    loadTasks()
      .catch((error) => {
        console.warn('Failed to load tasks:', error);
        if (isMounted) setTasks([]);
      })
      .finally(() => {
        if (isMounted) setTasksReady(true);
      });

    return () => {
      isMounted = false;
    };
  }, [storageKey, uid]);

  useEffect(() => {
    if (tasksReady) {
      void writeStorageValue(storageKey, tasks);
      scheduleModuleCloudSync(uid, 'tasks', tasks);
    }
  }, [storageKey, tasks, tasksReady, uid]);

  const addTask = useCallback(
    (input?: NewTaskInput) => {
      const title = (input?.title ?? taskDraft).trim();
      if (!title) return;

      const newTask: TaskItem = {
        id: createId(),
        title,
        description: input?.description?.trim() || undefined,
        completed: false,
        completedAt: null,
        createdAt: Date.now(),
        priority: input?.priority ?? 'medium',
        category: input?.category ?? 'General',
        dueDate: input?.dueDate !== undefined ? input.dueDate : getTodayDateString(),
        startTime: input?.startTime ?? null,
        endTime: input?.endTime ?? null,
        recurrence: input?.recurrence ?? 'none',
        reminderMinutesBefore: input?.reminderMinutesBefore ?? null,
        subtasks: input?.subtasks ?? [],
      };

      setTasks((prev) => [newTask, ...prev]);
      if (!input) {
        setTaskDraft('');
      }
    },
    [taskDraft],
  );

  const updateTask = useCallback((taskId: string, patch: Partial<Omit<TaskItem, 'id' | 'createdAt'>>) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, ...patch } : task)),
    );
  }, []);

  const toggleTask = useCallback((taskId: string) => {
    setTasks((prev) => {
      const nextList: TaskItem[] = [];
      for (const task of prev) {
        if (task.id !== taskId) {
          nextList.push(task);
          continue;
        }
        const nextCompleted = !task.completed;
        nextList.push({
          ...task,
          completed: nextCompleted,
          completedAt: nextCompleted ? Date.now() : null,
        });

        // Spawn next recurring occurrence when completing a recurring task
        if (nextCompleted && task.recurrence !== 'none') {
          nextList.push({
            ...task,
            id: createId(),
            completed: false,
            completedAt: null,
            createdAt: Date.now(),
            dueDate: getNextRecurrenceDate(task.dueDate, task.recurrence),
            subtasks: task.subtasks.map((s) => ({ ...s, completed: false })),
          });
        }
      }
      return nextList;
    });
  }, []);

  const deleteTask = useCallback((taskId: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
  }, []);

  const addSubtask = useCallback((taskId: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              subtasks: [
                ...task.subtasks,
                { id: createId(), title: trimmed, completed: false },
              ],
            }
          : task,
      ),
    );
  }, []);

  const toggleSubtask = useCallback((taskId: string, subtaskId: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              subtasks: task.subtasks.map((s) =>
                s.id === subtaskId ? { ...s, completed: !s.completed } : s,
              ),
            }
          : task,
      ),
    );
  }, []);

  const deleteSubtask = useCallback((taskId: string, subtaskId: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              subtasks: task.subtasks.filter((s) => s.id !== subtaskId),
            }
          : task,
      ),
    );
  }, []);

  const remainingTaskCount = useMemo(
    () => tasks.filter((task) => !task.completed).length,
    [tasks],
  );

  const completedTaskCount = useMemo(
    () => tasks.filter((task) => task.completed).length,
    [tasks],
  );

  const overdueTaskCount = useMemo(() => {
    const today = getTodayDateString();
    return tasks.filter(
      (task) => !task.completed && task.dueDate && task.dueDate < today,
    ).length;
  }, [tasks]);

  return {
    tasks,
    taskDraft,
    setTaskDraft,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    addSubtask,
    toggleSubtask,
    deleteSubtask,
    remainingTaskCount,
    completedTaskCount,
    overdueTaskCount,
    tasksReady,
  };
}
