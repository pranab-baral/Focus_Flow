import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Logo } from '../components/Logo';
import { useApp } from '../context/AppContext';
import { useTheme } from '../theme/ThemeContext';
import { radius, spacing, typography } from '../theme/tokens';

export default function OnboardingRoute() {
  const { completeOnboarding } = useApp();
  const { colors } = useTheme();

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <View style={styles.brand}>
            <Logo size={34} />
            <Text style={[styles.brandName, { color: colors.textPrimary }]}>
              FocusFlow
            </Text>
          </View>

          <View style={styles.intro}>
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="leaf-outline" size={25} color={colors.primary} />
            </View>

            <Text style={[styles.eyebrow, { color: colors.primary }]}>
              A CALMER WAY TO WORK
            </Text>

            <Text style={[styles.title, { color: colors.textPrimary }]}>
              Make space for focus.
            </Text>

            <Text style={[styles.description, { color: colors.textSecondary }]}>
              Plan your priorities, launch deep-work sessions, and listen to calming
              soundscapes in one unified flow.
            </Text>
          </View>

          <View style={styles.footer}>
            <View style={styles.pageIndicator} accessibilityLabel="Page 1 of 1">
              <View style={[styles.activeDot, { backgroundColor: colors.primary }]} />
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.button,
                { backgroundColor: colors.primary },
                pressed && styles.buttonPressed,
              ]}
              onPress={completeOnboarding}
              accessibilityRole="button"
            >
              <Text style={styles.buttonText}>Get started</Text>
              <Ionicons name="arrow-forward" size={19} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  brandName: {
    ...typography.h2,
  },
  intro: {
    marginTop: 'auto',
    marginBottom: 54,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  eyebrow: {
    ...typography.eyebrow,
  },
  title: {
    fontSize: 38,
    lineHeight: 45,
    fontWeight: '700',
    marginTop: 12,
    maxWidth: 330,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    marginTop: 14,
    maxWidth: 330,
  },
  footer: {
    gap: spacing.xl,
  },
  pageIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  activeDot: {
    width: 22,
    height: 6,
    borderRadius: 3,
  },
  button: {
    minHeight: 56,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  buttonPressed: {
    opacity: 0.86,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
