import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppProvider, useApp } from '../context/AppContext';
import { ThemeProvider, useTheme } from '../theme/ThemeContext';

function RootNavigator() {
  const { user, authReady, onboardingReady, hasSeenOnboarding } = useApp();
  const { colors, isDark } = useTheme();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!authReady || !onboardingReady) {
      return;
    }

    const firstSegment = segments[0];
    const inTabsGroup = firstSegment === '(tabs)';

    if (user) {
      if (!inTabsGroup) {
        router.replace('/(tabs)');
      }
      return;
    }

    if (!hasSeenOnboarding) {
      if (firstSegment !== 'onboarding') {
        router.replace('/onboarding');
      }
      return;
    }

    if (firstSegment !== 'login' && firstSegment !== 'signup') {
      router.replace('/login');
    }
  }, [authReady, onboardingReady, user, hasSeenOnboarding, segments, router]);

  if (!authReady || !onboardingReady) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="login" />
        <Stack.Screen name="signup" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppProvider>
          <RootNavigator />
        </AppProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
