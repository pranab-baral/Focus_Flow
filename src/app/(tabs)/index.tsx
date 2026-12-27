import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../../context/AppContext';
import HomeScreen from '../../features/home/screens/HomeScreen';
import { useTheme } from '../../theme/ThemeContext';

export default function TodayTab() {
  const router = useRouter();
  const { colors } = useTheme();
  const {
    profile,
    tasks,
    tasksReady,
    taskDraft,
    setTaskDraft,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    addSubtask,
    toggleSubtask,
    deleteSubtask,
    remainingTaskCount,
    completedTaskCount,
    overdueTaskCount,
    durationMinutes,
    timerRunning,
    formattedTime,
    activeTaskId,
    setActiveTaskId,
    tracks,
    selectedTrack,
    playback,
    toggleTrack,
    moodEntries,
    todayMood,
    logMood,
  } = useApp();

  const nowPlayingTitle =
    selectedTrack !== null ? tracks[selectedTrack]?.title ?? null : null;

  const handleToggleNowPlaying = () => {
    if (selectedTrack !== null) {
      toggleTrack(selectedTrack);
    }
  };

  const handleStartTaskFocus = (taskId: string) => {
    setActiveTaskId(taskId);
    router.push('/(tabs)/focus');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <HomeScreen
        name={profile.name}
        tasks={tasks}
        tasksReady={tasksReady}
        taskDraft={taskDraft}
        setTaskDraft={setTaskDraft}
        addTask={() => addTask()}
        updateTask={updateTask}
        toggleTask={toggleTask}
        deleteTask={deleteTask}
        addSubtask={addSubtask}
        toggleSubtask={toggleSubtask}
        deleteSubtask={deleteSubtask}
        remainingTaskCount={remainingTaskCount}
        completedTaskCount={completedTaskCount}
        overdueTaskCount={overdueTaskCount}
        completedSessions={profile.completedSessions}
        durationMinutes={durationMinutes}
        timerRunning={timerRunning}
        formattedTime={formattedTime}
        activeTaskId={activeTaskId}
        nowPlayingTitle={nowPlayingTitle}
        isAudioPlaying={playback.playing}
        todayMood={todayMood}
        moodEntries={moodEntries}
        onLogMood={logMood}
        onPlayRecommendedAudio={(trackIndex) => toggleTrack(trackIndex)}
        onToggleNowPlaying={handleToggleNowPlaying}
        onStartTaskFocus={handleStartTaskFocus}
        onGoToFocus={() => router.push('/(tabs)/focus')}
        onGoToAudio={() => router.push('/(tabs)/audio')}
      />
    </SafeAreaView>
  );
}
