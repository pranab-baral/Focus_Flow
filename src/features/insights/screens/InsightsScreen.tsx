import { useMemo } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Button, Card, EmptyState } from '../../../components/ui';
import { useTheme } from '../../../theme/ThemeContext';
import { radius, spacing, typography } from '../../../theme/tokens';
import { HabitsCard } from '../../habits/components/HabitsCard';
import { HabitItem } from '../../habits/types';
import { MoodEntry } from '../../mood/types';
import { getTodayDateString } from '../../tasks/hooks/useTasks';
import { TaskItem } from '../../tasks/types';
import { FocusSessionRecord } from '../../timer/types';
import { buildSmartPlanAndInsights } from '../utils/planner';

interface InsightsScreenProps {
  tasks: TaskItem[];
  sessions: FocusSessionRecord[];
  moodEntries: MoodEntry[];
  todayMood: MoodEntry | null;
  habits: HabitItem[];
  weeklyConsistencyPercent: number;
  onAddHabit: (title: string) => void;
  onToggleHabitToday: (id: string) => void;
  onDeleteHabit: (id: string) => void;
  onStartSuggestedFocus: (taskId: string | null, minutes: number) => void;
}

export default function InsightsScreen({
  tasks,
  sessions,
  moodEntries,
  todayMood,
  habits,
  weeklyConsistencyPercent,
  onAddHabit,
  onToggleHabitToday,
  onDeleteHabit,
  onStartSuggestedFocus,
}: InsightsScreenProps) {
  const { colors } = useTheme();
  const todayStr = getTodayDateString();

  const summary = useMemo(() => {
    const anchorMs = new Date(`${todayStr}T12:00:00`).getTime();
    return buildSmartPlanAndInsights({
      tasks,
      sessions,
      moodEntries,
      todayMood,
      todayStr,
      nowMs: anchorMs,
    });
  }, [moodEntries, sessions, tasks, todayMood, todayStr]);

  const maxBarMinutes = Math.max(
    30,
    ...summary.last7DaysFocus.map((d) => d.minutes),
  );

  const handleExport = async () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      completionRatePercent: summary.completionRatePercent,
      last7DaysFocus: summary.last7DaysFocus,
      categoryBreakdown: summary.categoryBreakdown,
      habitsCount: habits.length,
      weeklyHabitConsistencyPercent: weeklyConsistencyPercent,
    };
    try {
      await Share.share({
        title: 'FocusFlow Productivity Export',
        message: JSON.stringify(payload, null, 2),
      });
    } catch (error) {
      console.warn('Export failed:', error);
    }
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>PLAN & REFLECT</Text>
          <Text style={[styles.heading, { color: colors.textPrimary }]}>Insights & habits</Text>
        </View>
        <Button
          label="Export"
          variant="secondary"
          onPress={() => void handleExport()}
          icon={<Ionicons name="share-outline" size={16} color={colors.primary} />}
          style={styles.exportBtn}
        />
      </View>

      {/* Smart Daily Plan */}
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.primary }]}>SMART DAILY PLAN</Text>
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
              Suggested focus: {summary.recommendedFocusMinutes}m / {summary.recommendedBreakMinutes}m break
            </Text>
          </View>
        </View>
        <Text style={[styles.bodyText, { color: colors.textSecondary }]}>
          {summary.recommendationReason}
        </Text>

        {summary.conflicts.length > 0 ? (
          <View style={[styles.conflictBox, { backgroundColor: colors.warningLight }]}>
            <Ionicons name="warning-outline" size={16} color={colors.warning} />
            <Text style={[styles.conflictText, { color: colors.warning }]}>
              Schedule overlap on {summary.conflicts[0].date}: &ldquo;{summary.conflicts[0].taskA}&rdquo; &amp; &ldquo;{summary.conflicts[0].taskB}&rdquo;
            </Text>
          </View>
        ) : null}

        {summary.topPriorities.length === 0 ? (
          <EmptyState
            icon="sparkles-outline"
            title="Clear schedule"
            description="Add tasks on the Today tab to get a prioritized focus plan."
          />
        ) : (
          <View style={styles.priorityList}>
            {summary.topPriorities.map((task, idx) => (
              <Pressable
                key={task.id}
                onPress={() =>
                  onStartSuggestedFocus(task.id, summary.recommendedFocusMinutes)
                }
                style={[styles.priorityRow, { backgroundColor: colors.surfaceElevated }]}
              >
                <Text style={[styles.rankBadge, { color: colors.primary }]}>#{idx + 1}</Text>
                <View style={styles.priorityCopy}>
                  <Text style={[styles.priorityTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                    {task.title}
                  </Text>
                  <Text style={[styles.priorityMeta, { color: colors.textSecondary }]}>
                    {task.priority.toUpperCase()} · {task.category}
                  </Text>
                </View>
                <Ionicons name="play-circle" size={22} color={colors.primary} />
              </Pressable>
            ))}
          </View>
        )}
      </Card>

      {/* 7-Day Focus Chart */}
      <Card style={styles.card}>
        <View style={styles.chartHeader}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.primary }]}>WEEKLY FOCUS</Text>
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
              Last 7 days
            </Text>
          </View>
          <Text style={[styles.rateBadge, { color: colors.primary }]}>
            {summary.completionRatePercent}% tasks done
          </Text>
        </View>

        <View style={styles.barChart}>
          {summary.last7DaysFocus.map((day) => {
            const heightPct = Math.max(8, Math.round((day.minutes / maxBarMinutes) * 100));
            return (
              <View key={day.dateKey} style={styles.barCol}>
                <Text style={[styles.barValue, { color: colors.textMuted }]}>
                  {day.minutes > 0 ? `${day.minutes}m` : ''}
                </Text>
                <View style={[styles.barTrack, { backgroundColor: colors.surfaceElevated }]}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        backgroundColor: day.minutes > 0 ? colors.primary : colors.divider,
                        height: `${heightPct}%`,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.barLabel, { color: colors.textSecondary }]}>
                  {day.label}
                </Text>
              </View>
            );
          })}
        </View>

        {summary.moodObservation ? (
          <Text style={[styles.observationText, { color: colors.textSecondary }]}>
            {summary.moodObservation}
          </Text>
        ) : null}
      </Card>

      {/* Category Workload */}
      {summary.categoryBreakdown.length > 0 ? (
        <Card style={styles.card}>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>WORKLOAD</Text>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>By category</Text>
          <View style={styles.catList}>
            {summary.categoryBreakdown.map((item) => (
              <View key={item.category} style={styles.catRow}>
                <Text style={[styles.catName, { color: colors.textPrimary }]}>{item.category}</Text>
                <Text style={[styles.catCounts, { color: colors.textSecondary }]}>
                  {item.pending} pending · {item.completed} done
                </Text>
              </View>
            ))}
          </View>
        </Card>
      ) : null}

      {/* Habit Tracker */}
      <HabitsCard
        habits={habits}
        weeklyConsistencyPercent={weeklyConsistencyPercent}
        onAddHabit={onAddHabit}
        onToggleHabitToday={onToggleHabitToday}
        onDeleteHabit={onDeleteHabit}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eyebrow: { ...typography.eyebrow },
  heading: { ...typography.h1 },
  exportBtn: { minHeight: 38, paddingHorizontal: spacing.sm },
  card: { gap: spacing.sm },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: { ...typography.h3, marginTop: 2 },
  bodyText: { ...typography.caption },
  conflictBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: radius.sm,
  },
  conflictText: { ...typography.caption, flex: 1, fontWeight: '600' },
  priorityList: { gap: spacing.xs },
  priorityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    borderRadius: radius.md,
    gap: spacing.sm,
  },
  rankBadge: { ...typography.h3, width: 24 },
  priorityCopy: { flex: 1 },
  priorityTitle: { ...typography.bodyStrong },
  priorityMeta: { ...typography.micro },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  rateBadge: { ...typography.caption, fontWeight: '700' },
  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 130,
    gap: spacing.xs,
    paddingTop: spacing.sm,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
    gap: 4,
  },
  barValue: { fontSize: 9, fontVariant: ['tabular-nums'] },
  barTrack: {
    width: '70%',
    flex: 1,
    borderRadius: radius.sm,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: { width: '100%', borderRadius: radius.sm },
  barLabel: { ...typography.micro },
  observationText: { ...typography.caption, fontStyle: 'italic' },
  catList: { gap: 6 },
  catRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  catName: { ...typography.bodyStrong },
  catCounts: { ...typography.caption },
});
