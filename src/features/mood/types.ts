export type MoodLevel = 'energized' | 'focused' | 'calm' | 'tired' | 'stressed';

export type MoodEntry = {
  id: string;
  date: string; // YYYY-MM-DD
  mood: MoodLevel;
  note?: string;
  createdAt: number;
};

export const MOOD_OPTIONS: {
  value: MoodLevel;
  label: string;
  icon: 'flash-outline' | 'eye-outline' | 'leaf-outline' | 'moon-outline' | 'thunderstorm-outline';
  recommendedTrackIndex: number;
  recommendationLabel: string;
}[] = [
  {
    value: 'energized',
    label: 'Energized',
    icon: 'flash-outline',
    recommendedTrackIndex: 2,
    recommendationLabel: 'Try Gamma waves for deep analytical work',
  },
  {
    value: 'focused',
    label: 'Focused',
    icon: 'eye-outline',
    recommendedTrackIndex: 1,
    recommendationLabel: 'Try Beta waves to maintain steady momentum',
  },
  {
    value: 'calm',
    label: 'Calm',
    icon: 'leaf-outline',
    recommendedTrackIndex: 0,
    recommendationLabel: 'Try Alpha waves for relaxed concentration',
  },
  {
    value: 'tired',
    label: 'Tired',
    icon: 'moon-outline',
    recommendedTrackIndex: 3,
    recommendationLabel: 'Try Theta waves or a shorter 15m session',
  },
  {
    value: 'stressed',
    label: 'Stressed',
    icon: 'thunderstorm-outline',
    recommendedTrackIndex: 0,
    recommendationLabel: 'Try Alpha waves to settle in gently',
  },
];
