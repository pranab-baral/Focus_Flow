import { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Button, Card, EmptyState } from '../../../components/ui';
import { useTheme } from '../../../theme/ThemeContext';
import { radius, spacing, typography } from '../../../theme/tokens';
import { AUDIO_CATEGORIES, AudioCategory, FocusTrack, RepeatMode } from '../types';

function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function AudioScreen({
  tracks,
  selectedTrack,
  playback,
  shuffle,
  repeatMode,
  volume,
  favoriteIds,
  recentIds,
  sleepRemainingSeconds,
  onToggleTrack,
  onNext,
  onPrevious,
  onStopAudio,
  onToggleShuffle,
  onCycleRepeat,
  onChangeVolume,
  onSeek,
  onToggleFavorite,
  onSetSleepTimer,
  onImportLocalAudio,
  onRemoveLocalTrack,
}: {
  tracks: FocusTrack[];
  selectedTrack: number | null;
  playback: { playing: boolean; currentTime: number; duration: number };
  shuffle: boolean;
  repeatMode: RepeatMode;
  volume: number;
  favoriteIds: string[];
  recentIds: string[];
  sleepRemainingSeconds: number | null;
  onToggleTrack: (index: number) => void;
  onNext: () => void;
  onPrevious: () => void;
  onStopAudio: () => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onChangeVolume: (vol: number) => void;
  onSeek: (seconds: number) => void;
  onToggleFavorite: (trackId: string) => void;
  onSetSleepTimer: (minutes: number | null) => void;
  onImportLocalAudio: () => Promise<boolean>;
  onRemoveLocalTrack: (trackId: string) => void;
}) {
  const { colors } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState<AudioCategory>('All');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const activeTrack = selectedTrack !== null ? tracks[selectedTrack] : null;
  const progressRatio =
    playback.duration > 0 ? Math.min(1, playback.currentTime / playback.duration) : 0;

  const filteredTracks = useMemo(() => {
    return tracks
      .map((track, originalIndex) => ({ track, originalIndex }))
      .filter(({ track }) => {
        if (favoritesOnly && !favoriteIds.includes(track.id)) return false;
        if (selectedCategory !== 'All' && track.category !== selectedCategory) return false;
        return true;
      });
  }, [favoriteIds, favoritesOnly, selectedCategory, tracks]);

  const recentTracks = useMemo(() => {
    return recentIds
      .map((id) => {
        const idx = tracks.findIndex((t) => t.id === id);
        return idx >= 0 ? { track: tracks[idx], originalIndex: idx } : null;
      })
      .filter((item): item is { track: FocusTrack; originalIndex: number } => item !== null)
      .slice(0, 3);
  }, [recentIds, tracks]);

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View style={styles.headerCopy}>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>SOUND LIBRARY</Text>
          <Text style={[styles.heading, { color: colors.textPrimary }]}>Focus audio</Text>
        </View>

        <Button
          label="Import"
          variant="secondary"
          onPress={() => void onImportLocalAudio()}
          icon={<Ionicons name="folder-open-outline" size={16} color={colors.primary} />}
          style={styles.importBtn}
        />
      </View>

      {/* Now Playing Deck */}
      {activeTrack ? (
        <Card style={[styles.nowPlayingCard, { borderColor: colors.primary, borderWidth: 1 }]}>
          <View style={styles.nowPlayingTop}>
            <View style={styles.nowPlayingInfo}>
              <Text style={[styles.eyebrow, { color: colors.primary }]}>
                {playback.playing ? 'NOW PLAYING' : 'PAUSED'}
                {sleepRemainingSeconds !== null
                  ? ` · SLEEP ${formatAudioTime(sleepRemainingSeconds)}`
                  : ''}
              </Text>
              <Text style={[styles.nowPlayingTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                {activeTrack.title}
              </Text>
              <Text style={[styles.nowPlayingDesc, { color: colors.textSecondary }]} numberOfLines={1}>
                {activeTrack.category}
              </Text>
            </View>

            <Pressable onPress={onStopAudio} hitSlop={8} accessibilityLabel="Stop audio">
              <Ionicons name="close-circle-outline" size={24} color={colors.textMuted} />
            </Pressable>
          </View>

          {/* Progress Bar & Seek */}
          <View style={styles.progressSection}>
            <Pressable
              onPress={(e) => {
                if (playback.duration > 0) {
                  const ratio = Math.min(1, Math.max(0, e.nativeEvent.locationX / 280));
                  onSeek(ratio * playback.duration);
                }
              }}
              style={[styles.progressTrack, { backgroundColor: colors.divider }]}
            >
              <View
                style={[
                  styles.progressFill,
                  { backgroundColor: colors.primary, width: `${Math.round(progressRatio * 100)}%` },
                ]}
              />
            </Pressable>
            <View style={styles.timeRow}>
              <Text style={[styles.timeText, { color: colors.textMuted }]}>
                {formatAudioTime(playback.currentTime)}
              </Text>
              <Text style={[styles.timeText, { color: colors.textMuted }]}>
                {formatAudioTime(playback.duration)}
              </Text>
            </View>
          </View>

          {/* Transport Controls */}
          <View style={styles.transportRow}>
            <Pressable onPress={onToggleShuffle} hitSlop={8} accessibilityLabel="Toggle shuffle">
              <Ionicons
                name="shuffle"
                size={20}
                color={shuffle ? colors.primary : colors.textMuted}
              />
            </Pressable>

            <Pressable onPress={onPrevious} hitSlop={8} accessibilityLabel="Previous track">
              <Ionicons name="play-skip-back" size={22} color={colors.textPrimary} />
            </Pressable>

            <Pressable
              onPress={() => selectedTrack !== null && onToggleTrack(selectedTrack)}
              style={[styles.playMainBtn, { backgroundColor: colors.primary }]}
              accessibilityLabel={playback.playing ? 'Pause' : 'Play'}
            >
              <Ionicons
                name={playback.playing ? 'pause' : 'play'}
                size={22}
                color="#FFFFFF"
              />
            </Pressable>

            <Pressable onPress={onNext} hitSlop={8} accessibilityLabel="Next track">
              <Ionicons name="play-skip-forward" size={22} color={colors.textPrimary} />
            </Pressable>

            <Pressable onPress={onCycleRepeat} hitSlop={8} accessibilityLabel="Cycle repeat mode">
              <View style={styles.repeatWrap}>
                <Ionicons
                  name="repeat"
                  size={20}
                  color={repeatMode !== 'off' ? colors.primary : colors.textMuted}
                />
                {repeatMode === 'one' ? (
                  <Text style={[styles.repeatOneBadge, { color: colors.primary }]}>1</Text>
                ) : null}
              </View>
            </Pressable>
          </View>

          {/* Volume & Sleep Timer */}
          <View style={[styles.utilityRow, { borderTopColor: colors.divider }]}>
            <View style={styles.volumeControls}>
              <Ionicons name="volume-low" size={16} color={colors.textMuted} />
              <Pressable
                onPress={() => onChangeVolume(volume - 0.15)}
                style={[styles.volBtn, { backgroundColor: colors.surfaceElevated }]}
              >
                <Ionicons name="remove" size={14} color={colors.textPrimary} />
              </Pressable>
              <Text style={[styles.volText, { color: colors.textSecondary }]}>
                {Math.round(volume * 100)}%
              </Text>
              <Pressable
                onPress={() => onChangeVolume(volume + 0.15)}
                style={[styles.volBtn, { backgroundColor: colors.surfaceElevated }]}
              >
                <Ionicons name="add" size={14} color={colors.textPrimary} />
              </Pressable>
            </View>

            <View style={styles.sleepRow}>
              {[null, 15, 30, 60].map((mins) => {
                const active =
                  (mins === null && sleepRemainingSeconds === null) ||
                  (mins !== null && sleepRemainingSeconds !== null && Math.ceil(sleepRemainingSeconds / 60) <= mins && Math.ceil(sleepRemainingSeconds / 60) > (mins === 15 ? 0 : mins === 30 ? 15 : 30));
                return (
                  <Pressable
                    key={String(mins)}
                    onPress={() => onSetSleepTimer(mins)}
                    style={[
                      styles.sleepChip,
                      {
                        backgroundColor: active ? colors.primaryLight : colors.surfaceElevated,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.sleepText,
                        { color: active ? colors.primary : colors.textSecondary },
                      ]}
                    >
                      {mins === null ? 'Off' : `${mins}m`}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </Card>
      ) : null}

      {/* Recently Played */}
      {recentTracks.length > 0 ? (
        <View style={styles.sectionBlock}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Recently played</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.recentRow}>
            {recentTracks.map(({ track, originalIndex }) => (
              <Pressable
                key={track.id}
                onPress={() => onToggleTrack(originalIndex)}
                style={[
                  styles.recentPill,
                  {
                    backgroundColor: colors.surface,
                    borderColor: selectedTrack === originalIndex ? colors.primary : colors.border,
                  },
                ]}
              >
                <Ionicons name="play-circle" size={18} color={colors.primary} />
                <Text style={[styles.recentTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                  {track.title}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : null}

      {/* Category & Favorites Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
        <Pressable
          onPress={() => setFavoritesOnly((prev) => !prev)}
          style={[
            styles.categoryChip,
            {
              backgroundColor: favoritesOnly ? colors.primary : colors.surface,
              borderColor: favoritesOnly ? colors.primary : colors.border,
            },
          ]}
        >
          <Ionicons
            name={favoritesOnly ? 'heart' : 'heart-outline'}
            size={14}
            color={favoritesOnly ? '#FFFFFF' : colors.textSecondary}
          />
          <Text
            style={[
              styles.categoryText,
              { color: favoritesOnly ? '#FFFFFF' : colors.textSecondary },
            ]}
          >
            Favorites
          </Text>
        </Pressable>

        {AUDIO_CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <Pressable
              key={category}
              onPress={() => setSelectedCategory(category)}
              style={[
                styles.categoryChip,
                {
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.categoryText,
                  { color: active ? '#FFFFFF' : colors.textSecondary },
                ]}
              >
                {category}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Track List */}
      {filteredTracks.length === 0 ? (
        <EmptyState
          icon="musical-notes-outline"
          title="No matching tracks"
          description={
            selectedCategory === 'Local'
              ? 'Tap Import above to add MP3 or audio files from your device.'
              : 'Try clearing the Favorites filter or picking another category.'
          }
        />
      ) : (
        <View style={styles.grid}>
          {filteredTracks.map(({ track, originalIndex }) => {
            const isSelected = selectedTrack === originalIndex;
            const isPlaying = isSelected && playback.playing;
            const isFav = favoriteIds.includes(track.id);

            return (
              <Card key={track.id} padded={false} style={styles.trackCard}>
                <Pressable
                  onPress={() => onToggleTrack(originalIndex)}
                  style={[
                    styles.trackRow,
                    isSelected && { backgroundColor: colors.primaryTint },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`${isPlaying ? 'Pause' : 'Play'} ${track.title}`}
                >
                  <Image
                    source={require('../../../../assets/Background.jpg')}
                    style={styles.trackImage}
                  />

                  <View style={styles.trackCopy}>
                    <View style={styles.trackTitleRow}>
                      <Text style={[styles.trackTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                        {track.title}
                      </Text>
                      <Text style={[styles.categoryTag, { color: colors.primary, backgroundColor: colors.primaryLight }]}>
                        {track.category}
                      </Text>
                    </View>
                    <Text style={[styles.trackDesc, { color: colors.textSecondary }]} numberOfLines={1}>
                      {track.description}
                    </Text>
                  </View>

                  <Pressable
                    onPress={() => onToggleFavorite(track.id)}
                    hitSlop={8}
                    accessibilityLabel={`Favorite ${track.title}`}
                  >
                    <Ionicons
                      name={isFav ? 'heart' : 'heart-outline'}
                      size={18}
                      color={isFav ? colors.error : colors.textMuted}
                    />
                  </Pressable>

                  {track.isLocal ? (
                    <Pressable
                      onPress={() => onRemoveLocalTrack(track.id)}
                      hitSlop={8}
                      accessibilityLabel={`Remove ${track.title}`}
                    >
                      <Ionicons name="trash-outline" size={17} color={colors.textMuted} />
                    </Pressable>
                  ) : null}

                  <View
                    style={[
                      styles.playButton,
                      {
                        backgroundColor: isPlaying ? colors.primary : colors.primaryLight,
                      },
                    ]}
                  >
                    <Ionicons
                      name={isPlaying ? 'pause' : 'play'}
                      size={16}
                      color={isPlaying ? '#FFFFFF' : colors.primary}
                    />
                  </View>
                </Pressable>
              </Card>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerCopy: {
    gap: 2,
  },
  eyebrow: {
    ...typography.eyebrow,
  },
  heading: {
    ...typography.h1,
  },
  importBtn: {
    minHeight: 38,
    paddingHorizontal: spacing.sm,
  },
  nowPlayingCard: {
    gap: spacing.sm,
  },
  nowPlayingTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  nowPlayingInfo: {
    flex: 1,
    gap: 2,
  },
  nowPlayingTitle: {
    ...typography.h2,
  },
  nowPlayingDesc: {
    ...typography.caption,
  },
  progressSection: {
    gap: 4,
  },
  progressTrack: {
    height: 6,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.full,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeText: {
    ...typography.micro,
    fontVariant: ['tabular-nums'],
  },
  transportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: spacing.xxs,
  },
  playMainBtn: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  repeatWrap: {
    position: 'relative',
  },
  repeatOneBadge: {
    position: 'absolute',
    right: -6,
    top: -4,
    fontSize: 9,
    fontWeight: '800',
  },
  utilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    gap: spacing.xs,
  },
  volumeControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  volBtn: {
    width: 24,
    height: 24,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  volText: {
    ...typography.micro,
    minWidth: 32,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  sleepRow: {
    flexDirection: 'row',
    gap: 4,
  },
  sleepChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  sleepText: {
    ...typography.micro,
  },
  sectionBlock: {
    gap: spacing.xs,
  },
  sectionTitle: {
    ...typography.h3,
  },
  recentRow: {
    gap: spacing.xs,
  },
  recentPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    borderRadius: radius.full,
    borderWidth: 1,
    maxWidth: 160,
  },
  recentTitle: {
    ...typography.caption,
    fontWeight: '600',
  },
  categoryRow: {
    gap: spacing.xs,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 7,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  categoryText: {
    ...typography.caption,
    fontWeight: '600',
  },
  grid: {
    gap: spacing.sm,
  },
  trackCard: {
    overflow: 'hidden',
  },
  trackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    gap: spacing.xs,
  },
  trackImage: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
  },
  trackCopy: {
    flex: 1,
    gap: 2,
  },
  trackTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  trackTitle: {
    ...typography.h3,
    flexShrink: 1,
  },
  categoryTag: {
    ...typography.micro,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  trackDesc: {
    ...typography.caption,
  },
  playButton: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
