import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Card } from '../../../components/ui';
import { useTheme } from '../../../theme/ThemeContext';
import { radius, spacing, typography } from '../../../theme/tokens';
import { MOOD_OPTIONS, MoodEntry, MoodLevel } from '../types';

interface MoodCheckInCardProps {
  todayMood: MoodEntry | null;
  entries: MoodEntry[];
  onLogMood: (mood: MoodLevel, note?: string) => void;
  onPlayRecommendedAudio: (trackIndex: number) => void;
}

export function MoodCheckInCard({
  todayMood,
  entries,
  onLogMood,
  onPlayRecommendedAudio,
}: MoodCheckInCardProps) {
  const { colors } = useTheme();
  const [note, setNote] = useState('');
  const [showNoteInput, setShowNoteInput] = useState(false);

  const selectedOption = todayMood
    ? MOOD_OPTIONS.find((m) => m.value === todayMood.mood) ?? null
    : null;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>DAILY CHECK-IN</Text>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            How are you feeling today?
          </Text>
        </View>
        {entries.length > 0 ? (
          <Text style={[styles.historyCount, { color: colors.textMuted }]}>
            {entries.length}d logged
          </Text>
        ) : null}
      </View>

      <View style={styles.moodRow}>
        {MOOD_OPTIONS.map((opt) => {
          const active = todayMood?.mood === opt.value;
          return (
            <Pressable
              key={opt.value}
              onPress={() => onLogMood(opt.value, note)}
              style={[
                styles.moodItem,
                {
                  backgroundColor: active ? colors.primary : colors.surfaceElevated,
                  borderColor: active ? colors.primary : 'transparent',
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Mood: ${opt.label}`}
              accessibilityState={{ selected: active }}
            >
              <Ionicons
                name={opt.icon}
                size={18}
                color={active ? '#FFFFFF' : colors.textSecondary}
              />
              <Text
                style={[
                  styles.moodLabel,
                  { color: active ? '#FFFFFF' : colors.textSecondary },
                ]}
                numberOfLines={1}
              >
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {selectedOption ? (
        <View style={[styles.recBox, { backgroundColor: colors.primaryLight }]}>
          <Pressable
            style={styles.recRow}
            onPress={() => onPlayRecommendedAudio(selectedOption.recommendedTrackIndex)}
          >
            <Ionicons name="musical-notes" size={16} color={colors.primary} />
            <Text style={[styles.recText, { color: colors.textPrimary }]}>
              {selectedOption.recommendationLabel}
            </Text>
            <Text style={[styles.recAction, { color: colors.primary }]}>Play</Text>
          </Pressable>
        </View>
      ) : null}

      {showNoteInput ? (
        <View style={styles.noteRow}>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Optional daily reflection..."
            placeholderTextColor={colors.textMuted}
            style={[
              styles.noteInput,
              { borderColor: colors.border, backgroundColor: colors.background, color: colors.textPrimary },
            ]}
            onSubmitEditing={() => {
              if (todayMood) {
                onLogMood(todayMood.mood, note);
                setShowNoteInput(false);
              }
            }}
          />
          {todayMood ? (
            <Pressable
              onPress={() => {
                onLogMood(todayMood.mood, note);
                setShowNoteInput(false);
              }}
              style={[styles.saveNoteBtn, { backgroundColor: colors.primary }]}
            >
              <Ionicons name="checkmark" size={18} color="#FFFFFF" />
            </Pressable>
          ) : null}
        </View>
      ) : (
        <Pressable onPress={() => setShowNoteInput(true)}>
          <Text style={[styles.addReflection, { color: colors.primary }]}>
            {todayMood?.note ? `Reflection: "${todayMood.note}"` : '+ Add optional reflection'}
          </Text>
        </Pressable>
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
  historyCount: { ...typography.caption },
  moodRow: {
    flexDirection: 'row',
    gap: 6,
  },
  moodItem: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    gap: 4,
  },
  moodLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
  recBox: {
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  recRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  recText: {
    ...typography.caption,
    flex: 1,
  },
  recAction: {
    ...typography.caption,
    fontWeight: '700',
  },
  noteRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  noteInput: {
    flex: 1,
    minHeight: 40,
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    fontSize: 13,
  },
  saveNoteBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addReflection: {
    ...typography.caption,
    fontWeight: '600',
  },
});
