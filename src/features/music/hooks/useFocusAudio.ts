import * as DocumentPicker from 'expo-document-picker';
import {
  AudioPlayer,
  AudioStatus,
  createAudioPlayer,
  setAudioModeAsync,
} from 'expo-audio';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { readStorageValue, writeStorageValue } from '../../../services/storage';
import { TRACKS } from '../constants/tracks';
import { FocusTrack, RepeatMode } from '../types';

type StoredLocalTrack = {
  id: string;
  title: string;
  fileName: string;
  uri: string;
};

type PlaybackSummary = {
  playing: boolean;
  currentTime: number;
  duration: number;
};

export function useFocusAudio(uid: string) {
  const localTracksKey = `focusflow:local-tracks:${uid}`;
  const favoritesKey = `focusflow:audio-favorites:${uid}`;
  const recentsKey = `focusflow:audio-recents:${uid}`;

  const [localTracks, setLocalTracks] = useState<FocusTrack[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [selectedTrack, setSelectedTrack] = useState<number | null>(null);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('all');
  const [volume, setVolumeState] = useState(0.85);
  const [sleepEndAt, setSleepEndAt] = useState<number | null>(null);
  const [sleepRemainingSeconds, setSleepRemainingSeconds] = useState<number | null>(null);
  const [playback, setPlayback] = useState<PlaybackSummary>({
    playing: false,
    currentTime: 0,
    duration: 0,
  });

  const playerRef = useRef<AudioPlayer | null>(null);
  const handledFinishRef = useRef(false);
  const tracks = useMemo(() => [...TRACKS, ...localTracks], [localTracks]);

  const stateRef = useRef({
    tracks,
    selectedTrack,
    shuffle,
    repeatMode,
    volume,
  });

  useEffect(() => {
    stateRef.current = { tracks, selectedTrack, shuffle, repeatMode, volume };
  }, [tracks, selectedTrack, shuffle, repeatMode, volume]);

  const recordRecent = useCallback(
    (trackId: string) => {
      setRecentIds((prev) => {
        const next = [trackId, ...prev.filter((id) => id !== trackId)].slice(0, 8);
        void writeStorageValue(recentsKey, next);
        return next;
      });
    },
    [recentsKey],
  );

  const playTrackAtIndex = useCallback(
    (index: number) => {
      const p = playerRef.current;
      const { tracks: currentTracks, selectedTrack: currentIdx, repeatMode: rep, volume: vol } =
        stateRef.current;
      const target = currentTracks[index];
      if (!p || !target) return;

      handledFinishRef.current = false;
      if (currentIdx !== index) {
        p.replace(target.source);
        setSelectedTrack(index);
      }
      p.volume = vol;
      p.loop = rep === 'one';
      p.play();
      try {
        p.setActiveForLockScreen(
          true,
          {
            title: target.title,
            artist: 'FocusFlow',
            albumTitle: target.category,
          },
          { showSeekForward: true, showSeekBackward: true },
        );
      } catch {
        // Lock-screen controls may be unavailable on web or older environments
      }
      recordRecent(target.id);
    },
    [recordRecent],
  );

  // Initialize native player and subscribe to status updates
  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
      allowsRecording: false,
    }).catch((error) => {
      console.warn('Failed to set audio mode:', error);
    });

    const p = createAudioPlayer(TRACKS[0].source, { updateInterval: 500 });
    p.volume = stateRef.current.volume;
    p.loop = stateRef.current.repeatMode === 'one';
    playerRef.current = p;

    const sub = p.addListener('playbackStatusUpdate', (status: AudioStatus) => {
      setPlayback({
        playing: status.playing,
        currentTime: status.currentTime,
        duration: status.duration,
      });

      if (!status.didJustFinish) {
        handledFinishRef.current = false;
        return;
      }

      const {
        tracks: list,
        selectedTrack: idx,
        shuffle: isShuffle,
        repeatMode: rep,
      } = stateRef.current;

      if (handledFinishRef.current || rep === 'one' || list.length === 0) return;
      handledFinishRef.current = true;

      if (isShuffle && list.length > 1) {
        let nextIdx = Math.floor(Math.random() * list.length);
        if (nextIdx === idx) nextIdx = (nextIdx + 1) % list.length;
        playTrackAtIndex(nextIdx);
      } else if (rep === 'all') {
        const nextIdx = ((idx ?? -1) + 1) % list.length;
        playTrackAtIndex(nextIdx);
      } else if (idx !== null && idx < list.length - 1) {
        playTrackAtIndex(idx + 1);
      }
    });

    return () => {
      sub.remove();
      try {
        p.clearLockScreenControls();
      } catch {
        // Ignore
      }
      p.remove();
      playerRef.current = null;
    };
  }, [playTrackAtIndex]);

  // Sync loop & volume changes to active player
  useEffect(() => {
    if (playerRef.current) {
      playerRef.current.loop = repeatMode === 'one';
    }
  }, [repeatMode]);

  useEffect(() => {
    if (playerRef.current) {
      playerRef.current.volume = volume;
    }
  }, [volume]);

  // Load persisted local tracks, favorites, and recents
  useEffect(() => {
    let mounted = true;
    Promise.all([
      readStorageValue<StoredLocalTrack[]>(localTracksKey, []),
      readStorageValue<string[]>(favoritesKey, []),
      readStorageValue<string[]>(recentsKey, []),
    ]).then(([savedLocal, savedFavs, savedRecents]) => {
      if (!mounted) return;
      if (Array.isArray(savedLocal)) {
        setLocalTracks(
          savedLocal
            .filter((t) => t && typeof t.uri === 'string' && typeof t.title === 'string')
            .map((t) => ({
              id: t.id,
              title: t.title,
              description: 'Local audio file',
              category: 'Local',
              fileName: t.fileName,
              source: { uri: t.uri },
              isLocal: true,
            })),
        );
      }
      if (Array.isArray(savedFavs)) setFavoriteIds(savedFavs);
      if (Array.isArray(savedRecents)) setRecentIds(savedRecents);
    });

    return () => {
      mounted = false;
    };
  }, [favoritesKey, localTracksKey, recentsKey]);

  const toggleTrack = useCallback(
    (trackIndex: number) => {
      const p = playerRef.current;
      if (selectedTrack === trackIndex && playback.playing && p) {
        p.pause();
        return;
      }
      playTrackAtIndex(trackIndex);
    },
    [playTrackAtIndex, playback.playing, selectedTrack],
  );

  const playNext = useCallback(() => {
    if (tracks.length === 0) return;
    if (shuffle && tracks.length > 1) {
      let nextIdx = Math.floor(Math.random() * tracks.length);
      if (nextIdx === selectedTrack) {
        nextIdx = (nextIdx + 1) % tracks.length;
      }
      playTrackAtIndex(nextIdx);
      return;
    }
    const nextIdx = ((selectedTrack ?? -1) + 1) % tracks.length;
    playTrackAtIndex(nextIdx);
  }, [playTrackAtIndex, selectedTrack, shuffle, tracks.length]);

  const playPrevious = useCallback(() => {
    if (tracks.length === 0) return;
    if (playback.currentTime > 4 && playerRef.current) {
      void playerRef.current.seekTo(0);
      return;
    }
    const prevIdx = ((selectedTrack ?? 0) - 1 + tracks.length) % tracks.length;
    playTrackAtIndex(prevIdx);
  }, [playTrackAtIndex, playback.currentTime, selectedTrack, tracks.length]);

  const stopAudio = useCallback(() => {
    const p = playerRef.current;
    if (p) {
      if (p.playing) {
        p.pause();
      }
      try {
        p.clearLockScreenControls();
      } catch {
        // Ignore
      }
    }
    setSelectedTrack(null);
    setSleepEndAt(null);
    setSleepRemainingSeconds(null);
  }, []);

  // Sleep timer countdown
  useEffect(() => {
    if (sleepEndAt === null) {
      return;
    }

    const tick = () => {
      const left = Math.max(0, Math.ceil((sleepEndAt - Date.now()) / 1000));
      setSleepRemainingSeconds(left);
      if (left <= 0) {
        const p = playerRef.current;
        if (p && p.playing) {
          p.pause();
        }
        setSleepEndAt(null);
        setSleepRemainingSeconds(null);
      }
    };

    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [sleepEndAt]);

  const setSleepTimer = useCallback((minutes: number | null) => {
    if (minutes === null || minutes <= 0) {
      setSleepEndAt(null);
      setSleepRemainingSeconds(null);
      return;
    }
    setSleepEndAt(Date.now() + minutes * 60 * 1000);
    setSleepRemainingSeconds(minutes * 60);
  }, []);

  const setVolume = useCallback((nextVolume: number) => {
    const clamped = Math.min(1, Math.max(0, nextVolume));
    setVolumeState(clamped);
    if (playerRef.current) {
      playerRef.current.volume = clamped;
    }
  }, []);

  const seekTo = useCallback((seconds: number) => {
    const clamped = Math.max(0, seconds);
    if (playerRef.current) {
      void playerRef.current.seekTo(clamped);
    }
  }, []);

  const cycleRepeatMode = useCallback(() => {
    setRepeatMode((prev) => (prev === 'all' ? 'one' : prev === 'one' ? 'off' : 'all'));
  }, []);

  const toggleShuffle = useCallback(() => {
    setShuffle((prev) => !prev);
  }, []);

  const toggleFavorite = useCallback(
    (trackId: string) => {
      setFavoriteIds((prev) => {
        const exists = prev.includes(trackId);
        const next = exists ? prev.filter((id) => id !== trackId) : [trackId, ...prev];
        void writeStorageValue(favoritesKey, next);
        return next;
      });
    },
    [favoritesKey],
  );

  const importLocalAudio = useCallback(async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'audio/*',
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return false;
      }

      const asset = result.assets[0];
      const cleanTitle = asset.name.replace(/\.[^/.]+$/, '');
      const newTrack: FocusTrack = {
        id: `local-${Date.now()}`,
        title: cleanTitle || 'Local audio',
        description: 'Imported from device',
        category: 'Local',
        fileName: asset.name,
        source: { uri: asset.uri },
        isLocal: true,
      };

      setLocalTracks((prev) => {
        const next = [...prev, newTrack];
        const serializable: StoredLocalTrack[] = next.map((t) => ({
          id: t.id,
          title: t.title,
          fileName: t.fileName,
          uri: typeof t.source === 'object' && 'uri' in t.source ? t.source.uri : '',
        }));
        void writeStorageValue(localTracksKey, serializable);
        return next;
      });
      return true;
    } catch (error) {
      console.warn('Failed to import audio:', error);
      return false;
    }
  }, [localTracksKey]);

  const removeLocalTrack = useCallback(
    (trackId: string) => {
      setLocalTracks((prev) => {
        const next = prev.filter((t) => t.id !== trackId);
        const serializable: StoredLocalTrack[] = next.map((t) => ({
          id: t.id,
          title: t.title,
          fileName: t.fileName,
          uri: typeof t.source === 'object' && 'uri' in t.source ? t.source.uri : '',
        }));
        void writeStorageValue(localTracksKey, serializable);
        return next;
      });
    },
    [localTracksKey],
  );

  return {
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
    setVolume,
    seekTo,
    cycleRepeatMode,
    toggleShuffle,
    toggleFavorite,
    setSleepTimer,
    importLocalAudio,
    removeLocalTrack,
  };
}
