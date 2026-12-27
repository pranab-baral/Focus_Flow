export type AudioCategory =
  | 'All'
  | 'Deep Focus'
  | 'Study'
  | 'Work'
  | 'Relaxation'
  | 'Sleep'
  | 'Local';

export type RepeatMode = 'off' | 'one' | 'all';

export type FocusTrack = {
  id: string;
  title: string;
  description: string;
  category: Exclude<AudioCategory, 'All'>;
  fileName: string;
  source: number | { uri: string };
  isLocal?: boolean;
};

export const AUDIO_CATEGORIES: AudioCategory[] = [
  'All',
  'Deep Focus',
  'Study',
  'Work',
  'Relaxation',
  'Sleep',
  'Local',
];
