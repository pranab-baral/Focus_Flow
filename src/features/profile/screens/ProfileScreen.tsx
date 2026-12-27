import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Button, Card, ConfirmDialog } from '../../../components/ui';
import { ThemeMode, useTheme } from '../../../theme/ThemeContext';
import { radius, spacing, typography } from '../../../theme/tokens';
import { NotificationPreferences, ReminderItem } from '../../reminders/types';

interface ProfileScreenProps {
  email: string;
  name: string;
  onLogout: () => void;
  nameDraft: string;
  setNameDraft: (value: string) => void;
  saveName: () => void;
  completedSessions: number;
  completedTasks: number;
  reminders: ReminderItem[];
  notificationPreferences: NotificationPreferences;
  onAddReminder: (title: string, time: string) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  onUpdatePreferences: (patch: Partial<NotificationPreferences>) => void;
}

const THEME_OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function ProfileScreen({
  email,
  name,
  onLogout,
  nameDraft,
  setNameDraft,
  saveName,
  completedSessions,
  completedTasks,
  reminders,
  notificationPreferences,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
  onUpdatePreferences,
}: ProfileScreenProps) {
  const { colors, mode, setMode } = useTheme();
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [logoutConfirmVisible, setLogoutConfirmVisible] = useState(false);
  const [remTitle, setRemTitle] = useState('');
  const [remTime, setRemTime] = useState('09:00');

  const avatarLetter = (name.trim()[0] || '?').toUpperCase();
  const isSaveDisabled = !nameDraft.trim() || nameDraft.trim() === name.trim();

  const handleSaveName = () => {
    saveName();
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 1800);
  };

  const handleAddReminder = () => {
    if (!remTitle.trim()) return;
    onAddReminder(remTitle, remTime);
    setRemTitle('');
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.profileContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={[styles.eyebrow, { color: colors.primary }]}>ACCOUNT & PREFERENCES</Text>
        <Text style={[styles.heading, { color: colors.textPrimary }]}>Your profile</Text>
      </View>

      <Card style={styles.identityCard}>
        <View style={[styles.avatar, { backgroundColor: colors.primaryLight }]}>
          <Text style={[styles.avatarText, { color: colors.primary }]}>{avatarLetter}</Text>
        </View>
        <View style={styles.identityCopy}>
          <Text style={[styles.profileName, { color: colors.textPrimary }]}>{name}</Text>
          <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>{email}</Text>
        </View>
      </Card>

      {/* Stats */}
      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: colors.primaryLight }]}>
            <Ionicons name="checkmark-done-outline" size={20} color={colors.primary} />
          </View>
          <Text style={[styles.statValue, { color: colors.textPrimary }]}>
            {completedSessions}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Focus sessions
          </Text>
        </Card>

        <Card style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: colors.successLight }]}>
            <Ionicons name="checkbox-outline" size={20} color={colors.success} />
          </View>
          <Text style={[styles.statValue, { color: colors.textPrimary }]}>
            {completedTasks}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Completed tasks
          </Text>
        </Card>
      </View>

      {/* Display Name */}
      <Card style={styles.sectionCard}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Display name</Text>
        <View style={styles.nameForm}>
          <TextInput
            style={[
              styles.nameInput,
              {
                borderColor: colors.border,
                backgroundColor: colors.background,
                color: colors.textPrimary,
              },
            ]}
            value={nameDraft}
            onChangeText={setNameDraft}
            placeholder="Enter your name"
            placeholderTextColor={colors.textMuted}
            maxLength={40}
            returnKeyType="done"
            onSubmitEditing={handleSaveName}
          />
          <Button
            label={savedFeedback ? 'Saved' : 'Save'}
            onPress={handleSaveName}
            disabled={isSaveDisabled}
            style={styles.saveButton}
          />
        </View>
      </Card>

      {/* Reminders & Notification Preferences */}
      <Card style={styles.sectionCard}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Reminders & notifications
        </Text>

        <View style={styles.prefRow}>
          <Text style={[styles.prefLabel, { color: colors.textSecondary }]}>
            Focus completion alerts
          </Text>
          <Switch
            value={notificationPreferences.focusCompleteEnabled}
            onValueChange={(v) => onUpdatePreferences({ focusCompleteEnabled: v })}
            trackColor={{ true: colors.primary }}
          />
        </View>

        <View style={styles.prefRow}>
          <Text style={[styles.prefLabel, { color: colors.textSecondary }]}>
            Break reminders
          </Text>
          <Switch
            value={notificationPreferences.breakReminderEnabled}
            onValueChange={(v) => onUpdatePreferences({ breakReminderEnabled: v })}
            trackColor={{ true: colors.primary }}
          />
        </View>

        <View style={styles.prefRow}>
          <Text style={[styles.prefLabel, { color: colors.textSecondary }]}>
            Task due reminders
          </Text>
          <Switch
            value={notificationPreferences.taskRemindersEnabled}
            onValueChange={(v) => onUpdatePreferences({ taskRemindersEnabled: v })}
            trackColor={{ true: colors.primary }}
          />
        </View>

        <View style={styles.remForm}>
          <TextInput
            value={remTitle}
            onChangeText={setRemTitle}
            placeholder="Daily planning reminder..."
            placeholderTextColor={colors.textMuted}
            style={[
              styles.remInput,
              { borderColor: colors.border, backgroundColor: colors.background, color: colors.textPrimary },
            ]}
          />
          <TextInput
            value={remTime}
            onChangeText={setRemTime}
            placeholder="09:00"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.remTimeInput,
              { borderColor: colors.border, backgroundColor: colors.background, color: colors.textPrimary },
            ]}
          />
          <Pressable
            onPress={handleAddReminder}
            style={[styles.remAddBtn, { backgroundColor: colors.primary }]}
          >
            <Ionicons name="add" size={20} color="#FFFFFF" />
          </Pressable>
        </View>

        {reminders.map((rem) => (
          <View key={rem.id} style={[styles.remRow, { borderTopColor: colors.divider }]}>
            <Pressable onPress={() => onToggleReminder(rem.id)} style={styles.remToggle}>
              <Ionicons
                name={rem.enabled ? 'notifications' : 'notifications-off-outline'}
                size={18}
                color={rem.enabled ? colors.primary : colors.textMuted}
              />
              <Text style={[styles.remText, { color: colors.textPrimary }]} numberOfLines={1}>
                {rem.title} · {rem.time}
              </Text>
            </Pressable>
            <Pressable onPress={() => onDeleteReminder(rem.id)} hitSlop={8}>
              <Ionicons name="close" size={16} color={colors.textMuted} />
            </Pressable>
          </View>
        ))}
      </Card>

      {/* Theme Mode */}
      <Card style={styles.sectionCard}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Appearance</Text>
        <View style={styles.themeRow}>
          {THEME_OPTIONS.map((opt) => {
            const active = mode === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => setMode(opt.value)}
                style={[
                  styles.themeChip,
                  { backgroundColor: active ? colors.primary : colors.surfaceElevated },
                ]}
              >
                <Text
                  style={[
                    styles.themeChipText,
                    { color: active ? '#FFFFFF' : colors.textSecondary },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <Button
        label="Sign out"
        variant="danger"
        onPress={() => setLogoutConfirmVisible(true)}
        icon={<Ionicons name="log-out-outline" size={18} color={colors.error} />}
      />

      <ConfirmDialog
        visible={logoutConfirmVisible}
        title="Sign out?"
        message="You can sign back in anytime with your email and password."
        confirmLabel="Sign out"
        destructive
        onCancel={() => setLogoutConfirmVisible(false)}
        onConfirm={() => {
          setLogoutConfirmVisible(false);
          onLogout();
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  profileContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  header: { gap: 4 },
  eyebrow: { ...typography.eyebrow },
  heading: { ...typography.h1 },
  identityCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 24, fontWeight: '700' },
  identityCopy: { flex: 1 },
  profileName: { ...typography.h2 },
  profileEmail: { ...typography.caption, marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: spacing.sm },
  statCard: { flex: 1, alignItems: 'flex-start', gap: spacing.xs },
  statIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: { ...typography.h1, fontVariant: ['tabular-nums'] },
  statLabel: { ...typography.caption },
  sectionCard: { gap: spacing.xs },
  sectionTitle: { ...typography.h3 },
  nameForm: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.xs },
  nameInput: {
    flex: 1,
    minWidth: 0,
    height: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    fontSize: 14,
  },
  saveButton: { minWidth: 80 },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  prefLabel: { ...typography.body },
  remForm: { flexDirection: 'row', gap: 6, marginTop: spacing.xs },
  remInput: {
    flex: 1,
    height: 40,
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    fontSize: 13,
  },
  remTimeInput: {
    width: 66,
    height: 40,
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingHorizontal: 8,
    fontSize: 13,
    textAlign: 'center',
  },
  remAddBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  remRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.xs,
    borderTopWidth: 1,
  },
  remToggle: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  remText: { ...typography.caption, flex: 1 },
  themeRow: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.xs },
  themeChip: {
    flex: 1,
    height: 38,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeChipText: { ...typography.caption, fontWeight: '700' },
});
