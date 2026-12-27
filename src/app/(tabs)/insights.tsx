import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../../context/AppContext';
import InsightsScreen from '../../features/insights/screens/InsightsScreen';
import { useTheme } from '../../theme/ThemeContext';

export default function InsightsTab() {
  const router = useRouter();
  const { colors } = useTheme();
  const {
    tasks,
    sessions,
    moodEntries,
    todayMood,
    habits,
    weeklyHabitConsistencyPercent,
    addHabit,
    toggleHabitToday,
    deleteHabit,
    setActiveTaskId,
    switchMode,
    durationMinutes,
    adjustDuration,
  } = useApp();

  const handleStartSuggestedFocus = (taskId: string | null, minutes: number) => {
    setActiveTaskId(taskId);
    switchMode('focus');
    if (minutes !== 25) {
      adjustDuration(minutes - 25);
    } else if (durationMinutes !== 25) {
      adjustDuration(25 - durationMinutes);
    }
    router.push('/(tabs)/focus');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <InsightsScreen
        tasks={tasks}
        sessions={sessions}
        moodEntries={moodEntries}
        todayMood={todayMood}
        habits={habits}
        weeklyConsistencyPercent={weeklyHabitConsistencyPercent}
        onAddHabit={addHabit}
        onToggleHabitToday={toggleHabitToday}
        onDeleteHabit={deleteHabit}
        onStartSuggestedFocus={handleStartSuggestedFocus}
      />
    </SafeAreaView>
  );
}
