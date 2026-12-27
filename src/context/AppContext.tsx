import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth';

import { auth } from '../firebase';
import { useHabits } from '../features/habits/hooks/useHabits';
import { HabitItem } from '../features/habits/types';
import { useMood } from '../features/mood/hooks/useMood';
import { MoodEntry, MoodLevel } from '../features/mood/types';
import { useFocusAudio } from '../features/music/hooks/useFocusAudio';
import { FocusTrack, RepeatMode } from '../features/music/types';
import { useProfile } from '../features/profile/hooks/useProfile';
import { ProfileData } from '../features/profile/types';
import { useReminders } from '../features/reminders/hooks/useReminders';
import { NotificationPreferences, ReminderItem } from '../features/reminders/types';
import { NewTaskInput, useTasks } from '../features/tasks/hooks/useTasks';
import { TaskItem } from '../features/tasks/types';
import { useFocusTimer } from '../features/timer/hooks/useFocusTimer';
import { FocusMode, FocusSessionRecord, SessionOutcome } from '../features/timer/types';
import { syncHomeScreenWidget } from '../widgets/syncWidget';

const ONBOARDING_KEY = 'focusflow:onboarding-complete';

interface AppContextValue {
  user: User | null;
  authReady: boolean;
  onboardingReady: boolean;
  hasSeenOnboarding: boolean;
  completeOnboarding: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;

  profile: ProfileData;
  nameDraft: string;
  setNameDraft: (value: string) => void;
  saveName: () => void;
  profileReady: boolean;

  tasks: TaskItem[];
  taskDraft: string;
  setTaskDraft: (value: string) => void;
  addTask: (input?: NewTaskInput) => void;
  updateTask: (taskId: string, patch: Partial<Omit<TaskItem, 'id' | 'createdAt'>>) => void;
  toggleTask: (taskId: string) => void;
  deleteTask: (taskId: string) => void;
  addSubtask: (taskId: string, title: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  deleteSubtask: (taskId: string, subtaskId: string) => void;
  remainingTaskCount: number;
  completedTaskCount: number;
  overdueTaskCount: number;
  tasksReady: boolean;

  activeTaskId: string | null;
  setActiveTaskId: (taskId: string | null) => void;

  focusMode: FocusMode;
  durationMinutes: number;
  formattedTime: string;
  progress: number;
  timerRunning: boolean;
  remainingSeconds: number;
  sessions: FocusSessionRecord[];
  todayFocusMinutes: number;
  weeklyFocusMinutes: number;
  focusStreakDays: number;
  pendingOutcomeSessionId: string | null;
  startOrPause: () => void;
  resetTimer: () => void;
  adjustDuration: (change: number) => void;
  switchMode: (mode: FocusMode) => void;
  updateSessionOutcome: (
    sessionId: string,
    outcome: SessionOutcome,
    taskId?: string | null,
    taskTitle?: string | null,
    note?: string,
  ) => void;
  dismissOutcomePrompt: () => void;

  tracks: FocusTrack[];
  selectedTrack: number | null;
  playback: { playing: boolean; currentTime: number; duration: number };
  shuffle: boolean;
  repeatMode: RepeatMode;
  volume: number;
  favoriteIds: string[];
  recentIds: string[];
  sleepRemainingSeconds: number | null;
  toggleTrack: (index: number) => void;
  playNext: () => void;
  playPrevious: () => void;
  stopAudio: () => void;
  setVolume: (vol: number) => void;
  seekTo: (seconds: number) => void;
  cycleRepeatMode: () => void;
  toggleShuffle: () => void;
  toggleFavorite: (trackId: string) => void;
  setSleepTimer: (minutes: number | null) => void;
  importLocalAudio: () => Promise<boolean>;
  removeLocalTrack: (trackId: string) => void;

  moodEntries: MoodEntry[];
  todayMood: MoodEntry | null;
  logMood: (mood: MoodLevel, note?: string) => void;

  reminders: ReminderItem[];
  notificationPreferences: NotificationPreferences;
  addReminder: (title: string, time: string, recurrence?: ReminderItem['recurrence']) => void;
  toggleReminder: (id: string) => void;
  deleteReminder: (id: string) => void;
  updateNotificationPreferences: (patch: Partial<NotificationPreferences>) => void;

  habits: HabitItem[];
  weeklyHabitConsistencyPercent: number;
  addHabit: (title: string) => void;
  toggleHabitToday: (id: string) => void;
  deleteHabit: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [onboardingReady, setOnboardingReady] = useState(false);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const logoutInProgress = useRef(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (signedInUser) => {
      setUser(signedInUser);
      setAuthReady(true);
      if (!signedInUser) {
        logoutInProgress.current = false;
        setActiveTaskId(null);
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const loadOnboarding = async () => {
      try {
        const value = await AsyncStorage.getItem(ONBOARDING_KEY);
        setHasSeenOnboarding(value === 'true');
      } catch {
        setHasSeenOnboarding(false);
      } finally {
        setOnboardingReady(true);
      }
    };
    void loadOnboarding();
  }, []);

  const completeOnboarding = useCallback(async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    } catch {
      // Continue even if storage fails.
    }
    setHasSeenOnboarding(true);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    await createUserWithEmailAndPassword(auth, email, password);
  }, []);

  const uid = user?.uid ?? 'guest';
  const email = user?.email ?? '';

  const {
    profile,
    nameDraft,
    setNameDraft,
    saveName,
    incrementCompletedSessions,
    profileReady,
  } = useProfile(uid, email);

  const {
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
  } = useTasks(uid);

  const audio = useFocusAudio(uid);

  const handleSessionComplete = useCallback(
    (completedMode: FocusMode) => {
      if (completedMode === 'focus') {
        incrementCompletedSessions();
      }
      audio.stopAudio();
    },
    [audio, incrementCompletedSessions],
  );

  const timer = useFocusTimer({
    uid,
    onSessionComplete: handleSessionComplete,
  });

  const mood = useMood(uid);
  const remindersState = useReminders(uid);
  const habitsState = useHabits(uid);

  // Sync native home-screen widget whenever today's tasks, focus status, or reminders update
  useEffect(() => {
    if (!tasksReady) return;
    const pendingTitles = tasks.filter((t) => !t.completed).map((t) => t.title);
    const activeReminder = remindersState.reminders.find((r) => r.enabled);
    const dateLabel = new Date().toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });

    syncHomeScreenWidget({
      dateLabel,
      pendingCount: remainingTaskCount,
      completedCount: completedTaskCount,
      totalCount: tasks.length,
      focusStatus: timer.timerRunning
        ? `Active · ${timer.durationMinutes}m session`
        : `Ready · ${timer.durationMinutes}m`,
      nextReminder: activeReminder
        ? `Next: ${activeReminder.title} (${activeReminder.time})`
        : 'No upcoming reminders',
      topTasks: pendingTitles.slice(0, 3),
    });
  }, [
    completedTaskCount,
    remainingTaskCount,
    remindersState.reminders,
    tasks,
    tasksReady,
    timer.durationMinutes,
    timer.timerRunning,
  ]);

  const logout = useCallback(async () => {
    if (logoutInProgress.current) return;
    logoutInProgress.current = true;
    try {
      audio.stopAudio();
      await signOut(auth);
    } catch (error) {
      logoutInProgress.current = false;
      throw error;
    }
  }, [audio]);

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      authReady,
      onboardingReady,
      hasSeenOnboarding,
      completeOnboarding,
      login,
      signUp,
      logout,
      profile,
      nameDraft,
      setNameDraft,
      saveName,
      profileReady,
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
      activeTaskId,
      setActiveTaskId,
      focusMode: timer.mode,
      durationMinutes: timer.durationMinutes,
      formattedTime: timer.formattedTime,
      progress: timer.progress,
      timerRunning: timer.timerRunning,
      remainingSeconds: timer.remainingSeconds,
      sessions: timer.sessions,
      todayFocusMinutes: timer.todayFocusMinutes,
      weeklyFocusMinutes: timer.weeklyFocusMinutes,
      focusStreakDays: timer.focusStreakDays,
      pendingOutcomeSessionId: timer.pendingOutcomeSessionId,
      startOrPause: timer.startOrPause,
      resetTimer: timer.resetTimer,
      adjustDuration: timer.adjustDuration,
      switchMode: timer.switchMode,
      updateSessionOutcome: timer.updateSessionOutcome,
      dismissOutcomePrompt: timer.dismissOutcomePrompt,
      tracks: audio.tracks,
      selectedTrack: audio.selectedTrack,
      playback: audio.playback,
      shuffle: audio.shuffle,
      repeatMode: audio.repeatMode,
      volume: audio.volume,
      favoriteIds: audio.favoriteIds,
      recentIds: audio.recentIds,
      sleepRemainingSeconds: audio.sleepRemainingSeconds,
      toggleTrack: audio.toggleTrack,
      playNext: audio.playNext,
      playPrevious: audio.playPrevious,
      stopAudio: audio.stopAudio,
      setVolume: audio.setVolume,
      seekTo: audio.seekTo,
      cycleRepeatMode: audio.cycleRepeatMode,
      toggleShuffle: audio.toggleShuffle,
      toggleFavorite: audio.toggleFavorite,
      setSleepTimer: audio.setSleepTimer,
      importLocalAudio: audio.importLocalAudio,
      removeLocalTrack: audio.removeLocalTrack,
      moodEntries: mood.entries,
      todayMood: mood.todayMood,
      logMood: mood.logMood,
      reminders: remindersState.reminders,
      notificationPreferences: remindersState.preferences,
      addReminder: remindersState.addReminder,
      toggleReminder: remindersState.toggleReminder,
      deleteReminder: remindersState.deleteReminder,
      updateNotificationPreferences: remindersState.updatePreferences,
      habits: habitsState.habits,
      weeklyHabitConsistencyPercent: habitsState.weeklyConsistencyPercent,
      addHabit: habitsState.addHabit,
      toggleHabitToday: habitsState.toggleHabitToday,
      deleteHabit: habitsState.deleteHabit,
    }),
    [
      user,
      authReady,
      onboardingReady,
      hasSeenOnboarding,
      completeOnboarding,
      login,
      signUp,
      logout,
      profile,
      nameDraft,
      setNameDraft,
      saveName,
      profileReady,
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
      activeTaskId,
      timer,
      audio,
      mood.entries,
      mood.todayMood,
      mood.logMood,
      remindersState.reminders,
      remindersState.preferences,
      remindersState.addReminder,
      remindersState.toggleReminder,
      remindersState.deleteReminder,
      remindersState.updatePreferences,
      habitsState.habits,
      habitsState.weeklyConsistencyPercent,
      habitsState.addHabit,
      habitsState.toggleHabitToday,
      habitsState.deleteHabit,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
