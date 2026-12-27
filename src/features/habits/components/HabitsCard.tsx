import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Card, EmptyState } from '../../../components/ui';
import { useTheme } from '../../../theme/ThemeContext';
import { radius, spacing, typography } from '../../../theme/tokens';
import { getTodayDateString } from '../../tasks/hooks/useTasks';
import { getHabitStreak } from '../hooks/useHabits';
import { HabitItem } from '../types';

interface HabitsCardProps {
  habits: HabitItem[];
  weeklyConsistencyPercent: number;
  onAddHabit: (title: string) => void;
  onToggleHabitToday: (id: string) => void;
  onDeleteHabit: (id: string) => void;
}

export function HabitsCard({
  habits,
  weeklyConsistencyPercent,
  onAddHabit,
  onToggleHabitToday,
  onDeleteHabit,
}: HabitsCardProps) {
  const { colors } = useTheme();
  const [draft, setDraft] = useState('');
  const todayStr = getTodayDateString();

  const handleAdd = () => {
    if (!draft.trim()) return;
    onAddHabit(draft);
    setDraft('');
  };

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>DAILY HABITS</Text>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Consistency tracker</Text>
        </View>
        {habits.length > 0 ? (
          <View style={[styles.badge, { backgroundColor: colors.primaryLight }]}>
            <Text style={[styles.badgeText, { color: colors.primary }]}>
              {weeklyConsistencyPercent}% 7d
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.form}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Add a daily habit (e.g. Read 20 mins)..."
          placeholderTextColor={colors.textMuted}
          onSubmitEditing={handleAdd}
          style={[
            styles.input,
            { borderColor: colors.border, backgroundColor: colors.background, color: colors.textPrimary },
          ]}
        />
        <Pressable
          onPress={handleAdd}
          disabled={!draft.trim()}
          style={[
            styles.addBtn,
            { backgroundColor: colors.primary },
            !draft.trim() && styles.disabled,
          ]}
        >
          <Ionicons name="add" size={20} color="#FFFFFF" />
        </Pressable>
      </View>

      {habits.length === 0 ? (
        <EmptyState
          icon="repeat-outline"
          title="No daily habits yet"
          description="Track small daily routines like morning planning, reading, or stretching."
        />
      ) : (
        <View style={styles.list}>
          {habits.map((h) => {
            const doneToday = h.completedDates.includes(todayStr);
            const streak = getHabitStreak(h.completedDates, todayStr);

            return (
              <View
                key={h.id}
                style={[styles.row, { borderTopColor: colors.divider }]}
              >
                <Pressable
                  onPress={() => onToggleHabitToday(h.id)}
                  style={styles.toggle}
                >
                  <Ionicons
                    name={doneToday ? 'checkmark-circle' : 'ellipse-outline'}
                    size={22}
                    color={doneToday ? colors.success : colors.textMuted}
                  />
                  <Text
                    style={[
                      styles.habitTitle,
                      { color: doneToday ? colors.textMuted : colors.textPrimary },
                      doneToday && styles.completed,
                    ]}
                  >
                    {h.title}
                  </Text>
                </Pressable>

                <Text style={[styles.streakText, { color: colors.primary }]}>
                  {streak}d
                </Text>

                <Pressable onPress={() => onDeleteHabit(h.id)} hitSlop={8}>
                  <Ionicons name="close" size={16} color={colors.textMuted} />
                </Pressable>
              </View>
            );
          })}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  eyebrow: { ...typography.eyebrow },
  title: { ...typography.h3, marginTop: 2 },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  badgeText: { ...typography.caption, fontWeight: '700' },
  form: { flexDirection: 'row', gap: spacing.xs },
  input: {
    flex: 1,
    height: 42,
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    fontSize: 13,
  },
  addBtn: {
    width: 42,
    height: 42,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.45 },
  list: { gap: 2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    gap: spacing.xs,
  },
  toggle: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  habitTitle: { ...typography.body, flex: 1 },
  completed: { textDecorationLine: 'line-through' },
  streakText: { ...typography.caption, fontWeight: '700' },
});
