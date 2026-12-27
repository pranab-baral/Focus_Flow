import { useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';

import { Button, Card } from '../../../components/ui';
import { useTheme } from '../../../theme/ThemeContext';
import { radius, spacing, typography } from '../../../theme/tokens';
import { FocusTrack } from '../../music/types';
import { FocusMode, FocusSessionRecord, SessionOutcome } from '../../timer/types';

const FOCUS_PRESETS = [15, 25, 45, 60];
const BREAK_PRESETS = [5, 10, 15, 20];

const MODE_TABS: { value: FocusMode; label: string }[] = [
  { value: 'focus', label: 'Focus' },
  { value: 'shortBreak', label: 'Short break' },
  { value: 'longBreak', label: 'Long break' },
];

export default function FocusScreen({
  mode,
  formattedTime,
  durationMinutes,
  progress,
  timerRunning,
  remainingSeconds,
  activeTaskId,
  activeTaskTitle,
  onClearActiveTask,
  todayFocusMinutes,
  weeklyFocusMinutes,
  focusStreakDays,
  sessions,
  pendingOutcomeSessionId,
  tracks,
  selectedTrack,
  playback,
  onSwitchMode,
  onToggleTimer,
  onResetTimer,
  onAdjustDuration,
  onToggleTrack,
  onOpenAudioTab,
  onSubmitOutcome,
  onDismissOutcome,
}: {
  mode: FocusMode;
  formattedTime: string;
  durationMinutes: number;
  progress: number;
  timerRunning: boolean;
  remainingSeconds: number;
  activeTaskId: string | null;
  activeTaskTitle?: string;
  onClearActiveTask: () => void;
  todayFocusMinutes: number;
  weeklyFocusMinutes: number;
  focusStreakDays: number;
  sessions: FocusSessionRecord[];
  pendingOutcomeSessionId: string | null;
  tracks: FocusTrack[];
  selectedTrack: number | null;
  playback: { playing: boolean };
  onSwitchMode: (mode: FocusMode) => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onAdjustDuration: (change: number) => void;
  onToggleTrack: (index: number) => void;
  onOpenAudioTab: () => void;
  onSubmitOutcome: (
    sessionId: string,
    outcome: SessionOutcome,
    taskId?: string | null,
    taskTitle?: string | null,
    note?: string,
  ) => void;
  onDismissOutcome: () => void;
}) {
  const { colors } = useTheme();
  const [outcomeNote, setOutcomeNote] = useState('');
  const ringRadius = 104;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const presets = mode === 'focus' ? FOCUS_PRESETS : BREAK_PRESETS;
  const recommendedTrackIndex = mode === 'focus' ? 1 : 0; // Beta waves for focus, Alpha for breaks

  const handlePickOutcome = (outcome: SessionOutcome) => {
    if (!pendingOutcomeSessionId) return;
    onSubmitOutcome(
      pendingOutcomeSessionId,
      outcome,
      activeTaskId,
      activeTaskTitle ?? null,
      outcomeNote.trim() || undefined,
    );
    setOutcomeNote('');
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>POMODORO & DEEP WORK</Text>
          <Text style={[styles.heading, { color: colors.textPrimary }]}>Focus session</Text>
        </View>

        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor: timerRunning ? colors.primaryLight : colors.surfaceElevated,
            },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: timerRunning ? colors.primary : colors.textSecondary },
            ]}
          >
            {timerRunning ? 'Active' : remainingSeconds === 0 ? 'Complete' : 'Ready'}
          </Text>
        </View>
      </View>

      {/* Mode Switcher */}
      <View style={[styles.modeRow, { backgroundColor: colors.surfaceElevated }]}>
        {MODE_TABS.map((tab) => {
          const active = mode === tab.value;
          return (
            <Pressable
              key={tab.value}
              onPress={() => onSwitchMode(tab.value)}
              style={[
                styles.modeTab,
                active && { backgroundColor: colors.surface },
              ]}
            >
              <Text
                style={[
                  styles.modeTabText,
                  { color: active ? colors.primary : colors.textSecondary },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {activeTaskTitle ? (
        <View
          style={[
            styles.activeTaskPill,
            { backgroundColor: colors.primaryLight, borderColor: colors.border },
          ]}
        >
          <Ionicons name="checkmark-circle-outline" size={16} color={colors.primary} />
          <Text style={[styles.activeTaskText, { color: colors.textPrimary }]} numberOfLines={1}>
            Working on: {activeTaskTitle}
          </Text>
          <Pressable onPress={onClearActiveTask} hitSlop={8}>
            <Ionicons name="close" size={16} color={colors.textSecondary} />
          </Pressable>
        </View>
      ) : null}

      <View style={styles.timerWrap}>
        <Svg width={228} height={228} viewBox="0 0 228 228">
          <Circle
            cx="114"
            cy="114"
            r={ringRadius}
            fill="none"
            stroke={colors.border}
            strokeWidth="9"
          />
          <Circle
            cx="114"
            cy="114"
            r={ringRadius}
            fill="none"
            stroke={mode === 'focus' ? colors.primary : colors.success}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={ringCircumference}
            strokeDashoffset={ringCircumference * (1 - progress)}
            transform="rotate(-90 114 114)"
          />
        </Svg>

        <View style={styles.timeOverlay}>
          <Text style={[styles.time, { color: colors.textPrimary }]}>{formattedTime}</Text>
          <Text style={[styles.timeSub, { color: colors.textMuted }]}>
            {durationMinutes} min {mode === 'focus' ? 'focus' : 'break'}
          </Text>
        </View>
      </View>

      <View style={styles.timerActions}>
        <Pressable
          style={({ pressed }) => [
            styles.primaryAction,
            { backgroundColor: mode === 'focus' ? colors.primary : colors.success },
            pressed && styles.pressed,
          ]}
          onPress={onToggleTimer}
          accessibilityRole="button"
        >
          <Ionicons name={timerRunning ? 'pause' : 'play'} size={17} color="#FFFFFF" />
          <Text style={styles.primaryActionText}>
            {timerRunning ? 'Pause' : remainingSeconds === 0 ? 'Start again' : 'Start'}
          </Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.secondaryAction,
            { backgroundColor: colors.surface, borderColor: colors.border },
            pressed && styles.pressed,
          ]}
          onPress={onResetTimer}
          accessibilityRole="button"
          accessibilityLabel="Reset timer"
        >
          <Ionicons name="refresh" size={16} color={colors.textSecondary} />
          <Text style={[styles.secondaryActionText, { color: colors.textSecondary }]}>
            Reset
          </Text>
        </Pressable>
      </View>

      {/* Presets & Stepper */}
      <Card style={styles.durationCard}>
        <View style={styles.presetRow}>
          {presets.map((mins) => {
            const active = durationMinutes === mins;
            return (
              <Pressable
                key={mins}
                onPress={() => onAdjustDuration(mins - durationMinutes)}
                style={[
                  styles.presetChip,
                  { backgroundColor: active ? colors.primary : colors.surfaceElevated },
                ]}
              >
                <Text
                  style={[
                    styles.presetText,
                    { color: active ? '#FFFFFF' : colors.textSecondary },
                  ]}
                >
                  {mins}m
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.durationStepper}>
          <Pressable
            style={[styles.stepButton, { backgroundColor: colors.surfaceElevated }]}
            onPress={() => onAdjustDuration(-5)}
          >
            <Ionicons name="remove" size={18} color={colors.primary} />
          </Pressable>

          <Text style={[styles.durationValue, { color: colors.textPrimary }]}>
            {durationMinutes} min
          </Text>

          <Pressable
            style={[styles.stepButton, { backgroundColor: colors.surfaceElevated }]}
            onPress={() => onAdjustDuration(5)}
          >
            <Ionicons name="add" size={18} color={colors.primary} />
          </Pressable>
        </View>
      </Card>

      {/* Focus Stats */}
      <Card style={styles.statsCard}>
        <View style={styles.statCol}>
          <Text style={[styles.statVal, { color: colors.textPrimary }]}>{todayFocusMinutes}m</Text>
          <Text style={[styles.statLbl, { color: colors.textSecondary }]}>Today</Text>
        </View>
        <View style={[styles.statDiv, { backgroundColor: colors.divider }]} />
        <View style={styles.statCol}>
          <Text style={[styles.statVal, { color: colors.textPrimary }]}>{weeklyFocusMinutes}m</Text>
          <Text style={[styles.statLbl, { color: colors.textSecondary }]}>This week</Text>
        </View>
        <View style={[styles.statDiv, { backgroundColor: colors.divider }]} />
        <View style={styles.statCol}>
          <Text style={[styles.statVal, { color: colors.primary }]}>{focusStreakDays}d</Text>
          <Text style={[styles.statLbl, { color: colors.textSecondary }]}>Streak</Text>
        </View>
      </Card>

      {/* Recommended Soundscape */}
      <View style={styles.musicHeader}>
        <Text style={[styles.section, { color: colors.textPrimary }]}>Recommended sound</Text>
        <Pressable onPress={onOpenAudioTab} hitSlop={8}>
          <Text style={[styles.seeAll, { color: colors.primary }]}>Open library</Text>
        </Pressable>
      </View>

      <Card padded={false}>
        {tracks.slice(0, 4).map((track, index) => {
          const isSelected = selectedTrack === index;
          const isPlaying = isSelected && playback.playing;
          const isRecommended = index === recommendedTrackIndex;
          const isLast = index === Math.min(tracks.length, 4) - 1;

          return (
            <Pressable
              key={track.id}
              onPress={() => onToggleTrack(index)}
              style={[
                styles.row,
                isSelected && { backgroundColor: colors.primaryTint },
                !isLast && { borderBottomWidth: 1, borderBottomColor: colors.divider },
              ]}
            >
              <Image
                source={require('../../../../assets/Background.jpg')}
                style={styles.trackImage}
              />

              <View style={styles.copy}>
                <View style={styles.titleRow}>
                  <Text style={[styles.title, { color: colors.textPrimary }]}>{track.title}</Text>
                  {isRecommended ? (
                    <Text style={[styles.recBadge, { color: colors.primary, backgroundColor: colors.primaryLight }]}>
                      Suggested
                    </Text>
                  ) : null}
                </View>
                <Text style={[styles.meta, { color: colors.textSecondary }]} numberOfLines={1}>
                  {track.description}
                </Text>
              </View>

              <View
                style={[
                  styles.play,
                  {
                    borderColor: colors.primary,
                    backgroundColor: isPlaying ? colors.primary : 'transparent',
                  },
                ]}
              >
                <Ionicons
                  name={isPlaying ? 'pause' : 'play'}
                  size={15}
                  color={isPlaying ? '#FFFFFF' : colors.primary}
                />
              </View>
            </Pressable>
          );
        })}
      </Card>

      {/* Recent Session History */}
      {sessions.length > 0 ? (
        <View style={styles.historySection}>
          <Text style={[styles.section, { color: colors.textPrimary }]}>Recent sessions</Text>
          <Card padded={false}>
            {sessions.slice(0, 4).map((s, idx) => (
              <View
                key={s.id}
                style={[
                  styles.historyRow,
                  idx < Math.min(sessions.length, 4) - 1 && {
                    borderBottomWidth: 1,
                    borderBottomColor: colors.divider,
                  },
                ]}
              >
                <Ionicons
                  name={s.mode === 'focus' ? 'timer-outline' : 'cafe-outline'}
                  size={18}
                  color={colors.primary}
                />
                <View style={styles.historyCopy}>
                  <Text style={[styles.historyTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                    {s.taskTitle ? s.taskTitle : s.mode === 'focus' ? 'Focus session' : 'Break'}
                  </Text>
                  <Text style={[styles.historyMeta, { color: colors.textSecondary }]}>
                    {s.durationMinutes}m · {s.outcome.replace('_', ' ')}
                  </Text>
                </View>
              </View>
            ))}
          </Card>
        </View>
      ) : null}

      {/* Session Outcome Modal */}
      <Modal
        visible={pendingOutcomeSessionId !== null}
        transparent
        animationType="fade"
        onRequestClose={onDismissOutcome}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              Session complete
            </Text>
            <Text style={[styles.modalSubtitle, { color: colors.textSecondary }]}>
              How did this {durationMinutes}-minute session go?
            </Text>

            <TextInput
              value={outcomeNote}
              onChangeText={setOutcomeNote}
              placeholder="Optional quick reflection..."
              placeholderTextColor={colors.textMuted}
              style={[
                styles.noteInput,
                { borderColor: colors.border, backgroundColor: colors.background, color: colors.textPrimary },
              ]}
            />

            <View style={styles.outcomeButtons}>
              <Button
                label="Completed"
                onPress={() => handlePickOutcome('completed')}
              />
              <Button
                label="Need more time"
                variant="secondary"
                onPress={() => handlePickOutcome('more_time')}
              />
              <Button
                label="Interrupted"
                variant="ghost"
                onPress={() => handlePickOutcome('interrupted')}
              />
            </View>
          </View>
        </View>
      </Modal>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eyebrow: { ...typography.eyebrow },
  heading: { ...typography.h1 },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  statusText: { ...typography.caption, fontWeight: '700' },
  modeRow: {
    flexDirection: 'row',
    borderRadius: radius.md,
    padding: 4,
    gap: 4,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
  modeTabText: { ...typography.caption, fontWeight: '700' },
  activeTaskPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  activeTaskText: { ...typography.caption, fontWeight: '600', flex: 1 },
  timerWrap: {
    width: 228,
    height: 228,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeOverlay: { position: 'absolute', alignItems: 'center' },
  time: { fontSize: 44, fontWeight: '600', fontVariant: ['tabular-nums'] },
  timeSub: { ...typography.caption, marginTop: 2 },
  timerActions: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm },
  primaryAction: {
    minWidth: 132,
    height: 46,
    borderRadius: radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
  },
  primaryActionText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  secondaryAction: {
    minWidth: 100,
    height: 46,
    borderRadius: radius.full,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
  },
  secondaryActionText: { fontSize: 14, fontWeight: '600' },
  pressed: { opacity: 0.84 },
  durationCard: { gap: spacing.sm },
  presetRow: { flexDirection: 'row', gap: spacing.xs },
  presetChip: {
    flex: 1,
    height: 36,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetText: { ...typography.caption, fontWeight: '700' },
  durationStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  stepButton: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  durationValue: {
    minWidth: 68,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  statsCard: { flexDirection: 'row', alignItems: 'center' },
  statCol: { flex: 1, alignItems: 'center' },
  statDiv: { width: 1, height: 26 },
  statVal: { ...typography.h2, fontVariant: ['tabular-nums'] },
  statLbl: { ...typography.caption },
  musicHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  section: { ...typography.h2 },
  seeAll: { ...typography.caption, fontWeight: '700' },
  row: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  trackImage: { width: 44, height: 44, borderRadius: radius.sm },
  copy: { flex: 1, marginLeft: spacing.sm },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { ...typography.bodyStrong },
  recBadge: {
    ...typography.micro,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  meta: { ...typography.caption, marginTop: 2 },
  play: {
    width: 34,
    height: 34,
    borderWidth: 1.5,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historySection: { gap: spacing.xs },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    gap: spacing.sm,
  },
  historyCopy: { flex: 1 },
  historyTitle: { ...typography.bodyStrong },
  historyMeta: { ...typography.caption },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(11, 19, 32, 0.55)',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  modalCard: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  modalTitle: { ...typography.h2 },
  modalSubtitle: { ...typography.body },
  noteInput: {
    minHeight: 44,
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    fontSize: 14,
  },
  outcomeButtons: { gap: spacing.xs, marginTop: spacing.xs },
});
