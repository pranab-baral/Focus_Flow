import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Button } from '../../../components/ui';
import { useTheme } from '../../../theme/ThemeContext';
import { radius, spacing, typography } from '../../../theme/tokens';
import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_RECURRENCES,
  TaskCategory,
  TaskItem,
  TaskPriority,
  TaskRecurrence,
} from '../types';

interface TaskDetailModalProps {
  visible: boolean;
  task: TaskItem | null;
  onClose: () => void;
  onSave: (taskId: string, patch: Partial<Omit<TaskItem, 'id' | 'createdAt'>>) => void;
  onAddSubtask: (taskId: string, title: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onDeleteSubtask: (taskId: string, subtaskId: string) => void;
  onStartFocus: (taskId: string) => void;
}

const REMINDER_OPTIONS: { value: number | null; label: string }[] = [
  { value: null, label: 'None' },
  { value: 0, label: 'At time' },
  { value: 10, label: '10m before' },
  { value: 30, label: '30m before' },
];

export function TaskDetailModal({
  visible,
  task,
  onClose,
  onSave,
  onAddSubtask,
  onToggleSubtask,
  onDeleteSubtask,
  onStartFocus,
}: TaskDetailModalProps) {
  const { colors } = useTheme();
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? 'medium');
  const [category, setCategory] = useState<TaskCategory>(task?.category ?? 'General');
  const [dueDate, setDueDate] = useState(task?.dueDate ?? '');
  const [startTime, setStartTime] = useState(task?.startTime ?? '');
  const [endTime, setEndTime] = useState(task?.endTime ?? '');
  const [recurrence, setRecurrence] = useState<TaskRecurrence>(task?.recurrence ?? 'none');
  const [reminderMinutesBefore, setReminderMinutesBefore] = useState<number | null>(
    task?.reminderMinutesBefore ?? null,
  );
  const [subtaskDraft, setSubtaskDraft] = useState('');

  if (!task) return null;

  const handleSave = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    onSave(task.id, {
      title: trimmed,
      description: description.trim() || undefined,
      priority,
      category,
      dueDate: dueDate.trim() || null,
      startTime: startTime.trim() || null,
      endTime: endTime.trim() || null,
      recurrence,
      reminderMinutesBefore,
    });
    onClose();
  };

  const handleAddSubtask = () => {
    if (!subtaskDraft.trim()) return;
    onAddSubtask(task.id, subtaskDraft);
    setSubtaskDraft('');
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
          <View style={styles.sheetHeader}>
            <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>Task details</Text>
            <Pressable onPress={onClose} hitSlop={8} accessibilityRole="button" accessibilityLabel="Close">
              <Ionicons name="close" size={24} color={colors.textSecondary} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Title</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Task title"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                { borderColor: colors.border, backgroundColor: colors.background, color: colors.textPrimary },
              ]}
            />

            <Text style={[styles.label, { color: colors.textSecondary }]}>Notes</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Add details or context..."
              placeholderTextColor={colors.textMuted}
              multiline
              style={[
                styles.input,
                styles.multiline,
                { borderColor: colors.border, backgroundColor: colors.background, color: colors.textPrimary },
              ]}
            />

            <Text style={[styles.label, { color: colors.textSecondary }]}>Priority</Text>
            <View style={styles.chipRow}>
              {TASK_PRIORITIES.map((p) => {
                const active = priority === p;
                return (
                  <Pressable
                    key={p}
                    onPress={() => setPriority(p)}
                    style={[
                      styles.chip,
                      { backgroundColor: active ? colors.primary : colors.surfaceElevated },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? '#FFFFFF' : colors.textSecondary },
                      ]}
                    >
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.label, { color: colors.textSecondary }]}>Category</Text>
            <View style={styles.chipRowWrap}>
              {TASK_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setCategory(cat)}
                    style={[
                      styles.chip,
                      { backgroundColor: active ? colors.primary : colors.surfaceElevated },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? '#FFFFFF' : colors.textSecondary },
                      ]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.rowFields}>
              <View style={styles.halfField}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Due date (YYYY-MM-DD)</Text>
                <TextInput
                  value={dueDate}
                  onChangeText={setDueDate}
                  placeholder="2026-12-27"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.input,
                    { borderColor: colors.border, backgroundColor: colors.background, color: colors.textPrimary },
                  ]}
                />
              </View>
              <View style={styles.halfField}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Time (HH:MM)</Text>
                <View style={styles.timeInputs}>
                  <TextInput
                    value={startTime}
                    onChangeText={setStartTime}
                    placeholder="09:00"
                    placeholderTextColor={colors.textMuted}
                    style={[
                      styles.input,
                      styles.timeInput,
                      { borderColor: colors.border, backgroundColor: colors.background, color: colors.textPrimary },
                    ]}
                  />
                  <TextInput
                    value={endTime}
                    onChangeText={setEndTime}
                    placeholder="10:00"
                    placeholderTextColor={colors.textMuted}
                    style={[
                      styles.input,
                      styles.timeInput,
                      { borderColor: colors.border, backgroundColor: colors.background, color: colors.textPrimary },
                    ]}
                  />
                </View>
              </View>
            </View>

            <Text style={[styles.label, { color: colors.textSecondary }]}>Repeat</Text>
            <View style={styles.chipRow}>
              {TASK_RECURRENCES.map((rec) => {
                const active = recurrence === rec.value;
                return (
                  <Pressable
                    key={rec.value}
                    onPress={() => setRecurrence(rec.value)}
                    style={[
                      styles.chip,
                      { backgroundColor: active ? colors.primary : colors.surfaceElevated },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? '#FFFFFF' : colors.textSecondary },
                      ]}
                    >
                      {rec.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.label, { color: colors.textSecondary }]}>Reminder</Text>
            <View style={styles.chipRowWrap}>
              {REMINDER_OPTIONS.map((rem) => {
                const active = reminderMinutesBefore === rem.value;
                return (
                  <Pressable
                    key={String(rem.value)}
                    onPress={() => setReminderMinutesBefore(rem.value)}
                    style={[
                      styles.chip,
                      { backgroundColor: active ? colors.primary : colors.surfaceElevated },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? '#FFFFFF' : colors.textSecondary },
                      ]}
                    >
                      {rem.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Subtasks */}
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Subtasks ({task.subtasks.filter((s) => s.completed).length}/{task.subtasks.length})
            </Text>
            <View style={styles.subtaskInputRow}>
              <TextInput
                value={subtaskDraft}
                onChangeText={setSubtaskDraft}
                placeholder="Add a step..."
                placeholderTextColor={colors.textMuted}
                onSubmitEditing={handleAddSubtask}
                style={[
                  styles.input,
                  styles.subtaskInput,
                  { borderColor: colors.border, backgroundColor: colors.background, color: colors.textPrimary },
                ]}
              />
              <Pressable
                onPress={handleAddSubtask}
                style={[styles.subtaskAddBtn, { backgroundColor: colors.primary }]}
              >
                <Ionicons name="add" size={20} color="#FFFFFF" />
              </Pressable>
            </View>

            {task.subtasks.map((sub) => (
              <View key={sub.id} style={styles.subtaskRow}>
                <Pressable
                  onPress={() => onToggleSubtask(task.id, sub.id)}
                  style={styles.subtaskToggle}
                >
                  <Ionicons
                    name={sub.completed ? 'checkbox' : 'square-outline'}
                    size={19}
                    color={sub.completed ? colors.primary : colors.textMuted}
                  />
                  <Text
                    style={[
                      styles.subtaskText,
                      { color: sub.completed ? colors.textMuted : colors.textPrimary },
                      sub.completed && styles.completedText,
                    ]}
                  >
                    {sub.title}
                  </Text>
                </Pressable>
                <Pressable onPress={() => onDeleteSubtask(task.id, sub.id)} hitSlop={8}>
                  <Ionicons name="close" size={16} color={colors.textMuted} />
                </Pressable>
              </View>
            ))}
          </ScrollView>

          <View style={[styles.footer, { borderTopColor: colors.divider }]}>
            {!task.completed ? (
              <Button
                label="Focus"
                variant="secondary"
                onPress={() => {
                  handleSave();
                  onStartFocus(task.id);
                }}
                icon={<Ionicons name="timer-outline" size={17} color={colors.primary} />}
                style={styles.footerBtn}
              />
            ) : null}
            <Button
              label="Save changes"
              onPress={handleSave}
              disabled={!title.trim()}
              style={styles.footerBtn}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(11, 19, 32, 0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '90%',
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingTop: spacing.md,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.sm,
  },
  sheetTitle: {
    ...typography.h2,
  },
  body: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.lg,
    gap: spacing.xs,
  },
  label: {
    ...typography.caption,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  input: {
    minHeight: 42,
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    fontSize: 14,
  },
  multiline: {
    minHeight: 72,
    paddingTop: spacing.xs,
    textAlignVertical: 'top',
  },
  chipRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  chipRowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 7,
    borderRadius: radius.sm,
  },
  chipText: {
    ...typography.caption,
    fontWeight: '700',
  },
  rowFields: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  halfField: {
    flex: 1,
  },
  timeInputs: {
    flexDirection: 'row',
    gap: 6,
  },
  timeInput: {
    flex: 1,
  },
  subtaskInputRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  subtaskInput: {
    flex: 1,
  },
  subtaskAddBtn: {
    width: 42,
    height: 42,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  subtaskToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flex: 1,
  },
  subtaskText: {
    ...typography.body,
    flex: 1,
  },
  completedText: {
    textDecorationLine: 'line-through',
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
  },
  footerBtn: {
    flex: 1,
  },
});
