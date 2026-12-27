import { FocusTrack } from '../types';

export const TRACKS: FocusTrack[] = [
  {
    id: 'builtin-alpha',
    title: 'Alpha waves',
    description: 'Gentle ambient tones for calm, steady concentration.',
    category: 'Relaxation',
    fileName: 'Alpha waves.mp3',
    source: require('../../../../assets/Music/Alpha waves.mp3'),
  },
  {
    id: 'builtin-beta',
    title: 'Beta waves',
    description: 'Steady rhythmic soundscape suited for active work.',
    category: 'Work',
    fileName: 'Beta waves.mp3',
    source: require('../../../../assets/Music/Beta waves.mp3'),
  },
  {
    id: 'builtin-gamma',
    title: 'Gamma waves',
    description: 'Crisp, focused audio backdrop for analytical study.',
    category: 'Deep Focus',
    fileName: 'Gamma waves.mp3',
    source: require('../../../../assets/Music/Gamma waves.mp3'),
  },
  {
    id: 'builtin-theta',
    title: 'Theta waves',
    description: 'Soft, slow-paced tones for winding down or reflection.',
    category: 'Sleep',
    fileName: 'Theta waves.mp3',
    source: require('../../../../assets/Music/Theta waves.mp3'),
  },
];
