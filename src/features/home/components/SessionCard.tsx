import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../../../theme/ThemeContext';
import { getCardShadow, radius, spacing, typography } from '../../../theme/tokens';

export default function SessionCard({
  durationMinutes,
  timerRunning,
  formattedTime,
  activeTaskTitle,
  onPress,
}: {
  durationMinutes: number;
  timerRunning: boolean;
  formattedTime: string;
  activeTaskTitle?: string;
  onPress: () => void;
}) {
  const { colors, isDark } = useTheme();

  return (
    <Pressable
      style={({ pressed }) => [
        styles.sessionCard,
        { backgroundColor: colors.surface },
        getCardShadow(isDark),
        pressed && styles.pressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        timerRunning
          ? `Open active focus session, ${formattedTime} remaining`
          : `Start ${durationMinutes} minute focus session`
      }
    >
      <View
        style={[
          styles.sessionIcon,
          { backgroundColor: timerRunning ? colors.primary : colors.primaryLight },
        ]}
      >
        <Ionicons
          name={timerRunning ? 'pulse' : 'timer-outline'}
          size={22}
          color={timerRunning ? '#FFFFFF' : colors.primary}
        />
      </View>

      <View style={styles.sessionCopy}>
        <Text style={[styles.sessionEyebrow, { color: colors.primary }]}>
          {timerRunning ? 'SESSION IN PROGRESS' : 'NEXT FOCUS BLOCK'}
        </Text>

        <Text style={[styles.sessionTitle, { color: colors.textPrimary }]} numberOfLines={1}>
          {timerRunning
            ? `${formattedTime} remaining`
            : `Focus for ${durationMinutes} minutes`}
        </Text>

        <Text style={[styles.sessionDescription, { color: colors.textSecondary }]} numberOfLines={1}>
          {activeTaskTitle
            ? `Task: ${activeTaskTitle}`
            : 'Tap to choose a sound and begin'}
        </Text>
      </View>

      <View style={[styles.arrowBadge, { backgroundColor: colors.primaryLight }]}>
        <Ionicons name="arrow-forward" size={18} color={colors.primary} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sessionCard: {
    minHeight: 88,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
  sessionIcon: {
    width: 46,
    height: 46,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sessionCopy: {
    flex: 1,
  },
  sessionEyebrow: {
    ...typography.micro,
    letterSpacing: 0.8,
  },
  sessionTitle: {
    ...typography.h3,
    marginTop: 2,
  },
  sessionDescription: {
    ...typography.caption,
    marginTop: 2,
  },
  arrowBadge: {
    width: 34,
    height: 34,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
