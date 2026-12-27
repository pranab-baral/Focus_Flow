import { useCallback, useEffect, useRef } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../../context/AppContext';
import FocusScreen from '../../features/focus/screens/FocusScreen';
import { useTheme } from '../../theme/ThemeContext';

export default function FocusTab() {
  const router = useRouter();
  const { action } = useLocalSearchParams<{ action?: string }>();
  const { colors } = useTheme();
  const handledActionRef = useRef<string | null>(null);
  const {
    tasks,
    activeTaskId,
    setActiveTaskId,
    focusMode,
    formattedTime,
    durationMinutes,
    progress,
    timerRunning,
    remainingSeconds,
    sessions,
    todayFocusMinutes,
    weeklyFocusMinutes,
    focusStreakDays,
    pendingOutcomeSessionId,
    tracks,
    selectedTrack,
    playback,
    startOrPause,
    resetTimer,
    adjustDuration,
    switchMode,
    updateSessionOutcome,
    dismissOutcomePrompt,
    toggleTrack,
    stopAudio,
  } = useApp();

  const activeTask = tasks.find((t) => t.id === activeTaskId);

  useEffect(() => {
    if (action === 'start-focus' && handledActionRef.current !== action) {
      handledActionRef.current = action;
      if (!timerRunning) {
        startOrPause();
      }
    }
  }, [action, startOrPause, timerRunning]);

  const handleToggleTimer = useCallback(() => {
    if (timerRunning) {
      startOrPause();
      stopAudio();
      return;
    }
    startOrPause();
  }, [startOrPause, stopAudio, timerRunning]);

  const handleResetTimer = useCallback(() => {
    resetTimer();
    stopAudio();
  }, [resetTimer, stopAudio]);

  const handleAdjustDuration = useCallback(
    (change: number) => {
      adjustDuration(change);
      stopAudio();
    },
    [adjustDuration, stopAudio],
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <FocusScreen
        mode={focusMode}
        formattedTime={formattedTime}
        durationMinutes={durationMinutes}
        progress={progress}
        timerRunning={timerRunning}
        remainingSeconds={remainingSeconds}
        activeTaskId={activeTaskId}
        activeTaskTitle={activeTask?.title}
        onClearActiveTask={() => setActiveTaskId(null)}
        todayFocusMinutes={todayFocusMinutes}
        weeklyFocusMinutes={weeklyFocusMinutes}
        focusStreakDays={focusStreakDays}
        sessions={sessions}
        pendingOutcomeSessionId={pendingOutcomeSessionId}
        tracks={tracks}
        selectedTrack={selectedTrack}
        playback={playback}
        onSwitchMode={switchMode}
        onToggleTimer={handleToggleTimer}
        onResetTimer={handleResetTimer}
        onAdjustDuration={handleAdjustDuration}
        onToggleTrack={toggleTrack}
        onOpenAudioTab={() => router.push('/(tabs)/audio')}
        onSubmitOutcome={updateSessionOutcome}
        onDismissOutcome={dismissOutcomePrompt}
      />
    </SafeAreaView>
  );
}
