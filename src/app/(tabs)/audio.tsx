import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '../../context/AppContext';
import AudioScreen from '../../features/music/screens/AudioScreen';
import { useTheme } from '../../theme/ThemeContext';

export default function AudioTab() {
  const { colors } = useTheme();
  const {
    tracks,
    selectedTrack,
    playback,
    shuffle,
    repeatMode,
    volume,
    favoriteIds,
    recentIds,
    sleepRemainingSeconds,
    toggleTrack,
    playNext,
    playPrevious,
    stopAudio,
    toggleShuffle,
    cycleRepeatMode,
    setVolume,
    seekTo,
    toggleFavorite,
    setSleepTimer,
    importLocalAudio,
    removeLocalTrack,
  } = useApp();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <AudioScreen
        tracks={tracks}
        selectedTrack={selectedTrack}
        playback={playback}
        shuffle={shuffle}
        repeatMode={repeatMode}
        volume={volume}
        favoriteIds={favoriteIds}
        recentIds={recentIds}
        sleepRemainingSeconds={sleepRemainingSeconds}
        onToggleTrack={toggleTrack}
        onNext={playNext}
        onPrevious={playPrevious}
        onStopAudio={stopAudio}
        onToggleShuffle={toggleShuffle}
        onCycleRepeat={cycleRepeatMode}
        onChangeVolume={setVolume}
        onSeek={seekTo}
        onToggleFavorite={toggleFavorite}
        onSetSleepTimer={setSleepTimer}
        onImportLocalAudio={importLocalAudio}
        onRemoveLocalTrack={removeLocalTrack}
      />
    </SafeAreaView>
  );
}
