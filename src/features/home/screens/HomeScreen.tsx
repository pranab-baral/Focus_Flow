import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Logo } from '../../../components/Logo';
import { Card, EmptyState, Skeleton } from '../../../components/ui';
import { useTheme } from '../../../theme/ThemeContext';
import { radius, spacing, typography } from '../../../theme/tokens';
import { MoodCheckInCard } from '../../mood/components/MoodCheckInCard';
import { MoodEntry, MoodLevel } from '../../mood/types';
import { TaskDetailModal } from '../../tasks/components/TaskDetailModal';
import { getTodayDateString } from '../../tasks/hooks/useTasks';
import { TaskItem, TaskViewFilter } from '../../tasks/types';
import SessionCard from '../components/SessionCard';

const VIEW_FILTERS: { value: TaskViewFilter; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'all', label: 'All' },
  { value: 'completed', label: 'Done' },
];

interface HomeScreenProps {
  name: string;
  tasks: TaskItem[];
  tasksReady: boolean;
  taskDraft: string;
  setTaskDraft: (value: string) => void;
  addTask: () => void;
  updateTask: (taskId: string, patch: Partial<Omit<TaskItem, 'id' | 'createdAt'>>) => void;
  toggleTask: (taskId: string) => void;
  deleteTask: (taskId: string) => void;
  addSubtask: (taskId: string, title: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  deleteSubtask: (taskId: string, subtaskId: string) => void;
  remainingTaskCount: number;
  completedTaskCount: number;
  overdueTaskCount: number;
  completedSessions: number;
  durationMinutes: number;
  timerRunning: boolean;
  formattedTime: string;
  activeTaskId: string | null;
  nowPlayingTitle: string | null;
  isAudioPlaying: boolean;
  todayMood: MoodEntry | null;
  moodEntries: MoodEntry[];
  onLogMood: (mood: MoodLevel, note?: string) => void;
  onPlayRecommendedAudio: (trackIndex: number) => void;
  onToggleNowPlaying: () => void;
  onStartTaskFocus: (taskId: string) => void;
  onGoToFocus: () => void;
  onGoToAudio: () => void;
}

export default function HomeScreen({
  name,
  tasks,
  tasksReady,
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
  completedSessions,
  durationMinutes,
  timerRunning,
  formattedTime,
  activeTaskId,
  nowPlayingTitle,
  isAudioPlaying,
  todayMood,
  moodEntries,
  onLogMood,
  onPlayRecommendedAudio,
  onToggleNowPlaying,
  onStartTaskFocus,
  onGoToFocus,
  onGoToAudio,
}: HomeScreenProps) {
  const { colors } = useTheme();
  const [viewFilter, setViewFilter] = useState<TaskViewFilter>('today');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const todayStr = getTodayDateString();
  const totalTasks = tasks.length;
  const completionRatio = totalTasks > 0 ? completedTaskCount / totalTasks : 0;
  const activeTask = tasks.find((t) => t.id === activeTaskId);
  const nextPendingTask = tasks.find((t) => !t.completed);
  const editingTask = tasks.find((t) => t.id === editingTaskId) ?? null;

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      if (q && !t.title.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q)) {
        return false;
      }
      if (viewFilter === 'completed') return t.completed;
      if (viewFilter === 'overdue') {
        return !t.completed && Boolean(t.dueDate && t.dueDate < todayStr);
      }
      if (viewFilter === 'upcoming') {
        return !t.completed && Boolean(t.dueDate && t.dueDate > todayStr);
      }
      if (viewFilter === 'today') {
        return !t.completed && (!t.dueDate || t.dueDate <= todayStr);
      }
      return true;
    });
  }, [searchQuery, tasks, todayStr, viewFilter]);

  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const priorityColor = (p: TaskItem['priority']) => {
    if (p === 'high') return colors.error;
    if (p === 'medium') return colors.warning;
    return colors.textMuted;
  };

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.homeContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.brandHeader}>
            <Logo size={34} />
            <View>
              <Text style={[styles.heading, { color: colors.textPrimary }]}>FocusFlow</Text>
              <Text style={[styles.dateLabel, { color: colors.textMuted }]}>{todayLabel}</Text>
            </View>
          </View>

          <Pressable
            onPress={onGoToAudio}
            style={[
              styles.audioPill,
              {
                backgroundColor: isAudioPlaying ? colors.primaryLight : colors.surface,
                borderColor: isAudioPlaying ? colors.primary : colors.border,
              },
            ]}
            accessibilityRole="button"
          >
            <Ionicons
              name={isAudioPlaying ? 'musical-notes' : 'musical-notes-outline'}
              size={16}
              color={isAudioPlaying ? colors.primary : colors.textSecondary}
            />
            <Text
              style={[
                styles.audioPillText,
                { color: isAudioPlaying ? colors.primary : colors.textSecondary },
              ]}
              numberOfLines={1}
            >
              {isAudioPlaying && nowPlayingTitle ? nowPlayingTitle : 'Sounds'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.greetingBlock}>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>TODAY&apos;S PLAN</Text>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            Ready to focus, {name}?
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {nextPendingTask
              ? `Up next: ${nextPendingTask.title}`
              : totalTasks > 0
                ? 'All tasks completed for today.'
                : 'Add your top priority below to get started.'}
          </Text>
        </View>

        {/* Daily Progress Summary */}
        <Card style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryStat}>
              <Text style={[styles.summaryValue, { color: colors.textPrimary }]}>
                {completedTaskCount}/{totalTasks}
              </Text>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Tasks done</Text>
            </View>

            <View style={[styles.summaryDivider, { backgroundColor: colors.divider }]} />

            <View style={styles.summaryStat}>
              <Text
                style={[
                  styles.summaryValue,
                  { color: overdueTaskCount > 0 ? colors.error : colors.textPrimary },
                ]}
              >
                {overdueTaskCount > 0 ? overdueTaskCount : remainingTaskCount}
              </Text>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                {overdueTaskCount > 0 ? 'Overdue' : 'Remaining'}
              </Text>
            </View>

            <View style={[styles.summaryDivider, { backgroundColor: colors.divider }]} />

            <View style={styles.summaryStat}>
              <Text style={[styles.summaryValue, { color: colors.primary }]}>
                {completedSessions}
              </Text>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Sessions</Text>
            </View>
          </View>

          <View style={[styles.progressTrack, { backgroundColor: colors.divider }]}>
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: colors.primary,
                  width: `${Math.round(completionRatio * 100)}%`,
                },
              ]}
            />
          </View>
        </Card>

        {/* Next / Active Focus Session */}
        <SessionCard
          durationMinutes={durationMinutes}
          timerRunning={timerRunning}
          formattedTime={formattedTime}
          activeTaskTitle={activeTask?.title ?? nextPendingTask?.title}
          onPress={onGoToFocus}
        />

        {/* Now Playing Mini Bar */}
        {nowPlayingTitle ? (
          <Card style={styles.miniPlayer}>
            <Ionicons name="headset-outline" size={18} color={colors.primary} />
            <Text style={[styles.miniPlayerText, { color: colors.textPrimary }]} numberOfLines={1}>
              {isAudioPlaying ? `Playing: ${nowPlayingTitle}` : `Paused: ${nowPlayingTitle}`}
            </Text>
            <Pressable onPress={onToggleNowPlaying} hitSlop={8}>
              <Ionicons
                name={isAudioPlaying ? 'pause-circle' : 'play-circle'}
                size={26}
                color={colors.primary}
              />
            </Pressable>
          </Card>
        ) : null}

        {/* Mood Check-In */}
        <MoodCheckInCard
          todayMood={todayMood}
          entries={moodEntries}
          onLogMood={onLogMood}
          onPlayRecommendedAudio={onPlayRecommendedAudio}
        />

        {/* Tasks Section */}
        <View style={styles.tasksSection}>
          <View style={styles.tasksHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Tasks</Text>
            <Pressable
              onPress={() => {
                setShowSearch((prev) => !prev);
                if (showSearch) setSearchQuery('');
              }}
              hitSlop={8}
              accessibilityLabel="Search tasks"
            >
              <Ionicons
                name={showSearch ? 'close' : 'search-outline'}
                size={19}
                color={colors.textSecondary}
              />
            </Pressable>
          </View>

          {showSearch ? (
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search tasks or categories..."
              placeholderTextColor={colors.textMuted}
              style={[
                styles.searchInput,
                { borderColor: colors.border, backgroundColor: colors.surface, color: colors.textPrimary },
              ]}
            />
          ) : null}

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {VIEW_FILTERS.map((f) => {
              const active = viewFilter === f.value;
              return (
                <Pressable
                  key={f.value}
                  onPress={() => setViewFilter(f.value)}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: active ? colors.primary : colors.surface,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      { color: active ? '#FFFFFF' : colors.textSecondary },
                    ]}
                  >
                    {f.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.taskForm}>
            <TextInput
              style={[
                styles.taskInput,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                  color: colors.textPrimary,
                },
              ]}
              value={taskDraft}
              onChangeText={setTaskDraft}
              placeholder="Add a task..."
              placeholderTextColor={colors.textMuted}
              maxLength={100}
              returnKeyType="done"
              onSubmitEditing={addTask}
              accessibilityLabel="New task"
            />

            <Pressable
              style={({ pressed }) => [
                styles.addTaskButton,
                { backgroundColor: colors.primary },
                !taskDraft.trim() && styles.addTaskDisabled,
                pressed && taskDraft.trim() && styles.pressed,
              ]}
              onPress={addTask}
              disabled={!taskDraft.trim()}
              accessibilityRole="button"
              accessibilityLabel="Add task"
            >
              <Ionicons name="add" size={22} color="#FFFFFF" />
            </Pressable>
          </View>

          {!tasksReady ? (
            <View style={styles.skeletonList}>
              <Skeleton height={52} borderRadius={radius.md} />
              <Skeleton height={52} borderRadius={radius.md} />
            </View>
          ) : filteredTasks.length === 0 ? (
            <EmptyState
              icon="checkmark-circle-outline"
              title={tasks.length === 0 ? 'No tasks yet' : 'No matching tasks'}
              description={
                tasks.length === 0
                  ? 'Add a task above, then tap it to set priority, due date, subtasks, or reminders.'
                  : 'Try another filter or search term.'
              }
            />
          ) : (
            <Card padded={false} style={styles.taskListCard}>
              {filteredTasks.map((task, idx) => {
                const isLast = idx === filteredTasks.length - 1;
                const isFocused = activeTaskId === task.id;
                const isOverdue = !task.completed && Boolean(task.dueDate && task.dueDate < todayStr);
                const doneSubs = task.subtasks.filter((s) => s.completed).length;

                return (
                  <View
                    style={[
                      styles.taskRow,
                      !isLast && { borderBottomWidth: 1, borderBottomColor: colors.divider },
                    ]}
                    key={task.id}
                  >
                    <Pressable
                      style={styles.taskToggle}
                      onPress={() => toggleTask(task.id)}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: task.completed }}
                    >
                      <Ionicons
                        name={task.completed ? 'checkmark-circle' : 'ellipse-outline'}
                        size={22}
                        color={task.completed ? colors.primary : priorityColor(task.priority)}
                      />
                    </Pressable>

                    <Pressable
                      style={styles.taskBody}
                      onPress={() => setEditingTaskId(task.id)}
                    >
                      <Text
                        style={[
                          styles.taskTitle,
                          { color: task.completed ? colors.textMuted : colors.textPrimary },
                          task.completed && styles.completedTask,
                        ]}
                      >
                        {task.title}
                      </Text>

                      <View style={styles.taskMetaRow}>
                        <Text style={[styles.metaChip, { color: colors.primary, backgroundColor: colors.primaryLight }]}>
                          {task.category}
                        </Text>
                        {task.dueDate ? (
                          <Text
                            style={[
                              styles.metaText,
                              { color: isOverdue ? colors.error : colors.textMuted },
                            ]}
                          >
                            {isOverdue ? 'Overdue · ' : ''}
                            {task.dueDate}
                            {task.startTime ? ` ${task.startTime}` : ''}
                          </Text>
                        ) : null}
                        {task.subtasks.length > 0 ? (
                          <Text style={[styles.metaText, { color: colors.textMuted }]}>
                            {doneSubs}/{task.subtasks.length} steps
                          </Text>
                        ) : null}
                        {task.recurrence !== 'none' ? (
                          <Ionicons name="repeat" size={12} color={colors.textMuted} />
                        ) : null}
                      </View>
                    </Pressable>

                    {!task.completed ? (
                      <Pressable
                        style={[
                          styles.focusTaskButton,
                          {
                            backgroundColor: isFocused ? colors.primary : colors.primaryLight,
                          },
                        ]}
                        onPress={() => onStartTaskFocus(task.id)}
                        accessibilityRole="button"
                        accessibilityLabel={`Focus on ${task.title}`}
                      >
                        <Ionicons
                          name="timer-outline"
                          size={15}
                          color={isFocused ? '#FFFFFF' : colors.primary}
                        />
                      </Pressable>
                    ) : null}

                    <Pressable
                      style={styles.removeTaskButton}
                      onPress={() => deleteTask(task.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`Delete ${task.title}`}
                    >
                      <Ionicons name="close" size={18} color={colors.textMuted} />
                    </Pressable>
                  </View>
                );
              })}
            </Card>
          )}
        </View>
      </ScrollView>

      <TaskDetailModal
        key={editingTask?.id ?? 'none'}
        visible={editingTask !== null}
        task={editingTask}
        onClose={() => setEditingTaskId(null)}
        onSave={updateTask}
        onAddSubtask={addSubtask}
        onToggleSubtask={toggleSubtask}
        onDeleteSubtask={deleteSubtask}
        onStartFocus={onStartTaskFocus}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  homeContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  heading: { ...typography.h2 },
  dateLabel: { ...typography.caption },
  audioPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm,
    paddingVertical: 7,
    borderRadius: radius.full,
    borderWidth: 1,
    maxWidth: 140,
  },
  audioPillText: { ...typography.caption, fontWeight: '600' },
  greetingBlock: { marginTop: spacing.xs, gap: 4 },
  eyebrow: { ...typography.eyebrow },
  title: { ...typography.h1 },
  subtitle: { ...typography.body },
  summaryCard: { gap: spacing.sm },
  summaryRow: { flexDirection: 'row', alignItems: 'center' },
  summaryStat: { flex: 1, alignItems: 'center' },
  summaryDivider: { width: 1, height: 28 },
  summaryValue: { ...typography.h2, fontVariant: ['tabular-nums'] },
  summaryLabel: { ...typography.caption, marginTop: 2 },
  progressTrack: { height: 6, borderRadius: radius.full, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: radius.full },
  miniPlayer: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  miniPlayerText: { ...typography.bodyStrong, flex: 1 },
  tasksSection: { marginTop: spacing.xs, gap: spacing.sm },
  tasksHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { ...typography.h2 },
  searchInput: {
    height: 40,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    fontSize: 13,
  },
  filterRow: { gap: spacing.xs },
  filterChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  filterText: { ...typography.caption, fontWeight: '600' },
  taskForm: { flexDirection: 'row', gap: spacing.xs },
  taskInput: {
    flex: 1,
    minWidth: 0,
    height: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    fontSize: 14,
  },
  addTaskButton: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addTaskDisabled: { opacity: 0.45 },
  pressed: { opacity: 0.85 },
  skeletonList: { gap: spacing.xs },
  taskListCard: { overflow: 'hidden' },
  taskRow: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  taskToggle: {
    width: 34,
    height: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  taskBody: { flex: 1, gap: 3 },
  taskTitle: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  completedTask: { textDecorationLine: 'line-through' },
  taskMetaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  metaChip: {
    fontSize: 10,
    fontWeight: '700',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  metaText: { fontSize: 11 },
  focusTaskButton: {
    width: 30,
    height: 30,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.xs,
  },
  removeTaskButton: {
    width: 32,
    height: 44,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});
