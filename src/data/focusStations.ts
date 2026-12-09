import {
  AudioLinesIcon,
  CloudRainIcon,
  Music2Icon,
  PianoIcon,
  RadioIcon,
  WavesIcon
} from 'lucide-react';
import { FocusStation } from '../types/sound';

export const focusStations: FocusStation[] = [
  {
    id: 'deep-focus',
    name: 'Deep Focus',
    description: 'Warm, steady noise for distraction masking',
    icon: AudioLinesIcon,
    premium: false,
    category: 'focus',
    accent: '#b45309',
    tag: 'Low stimulation · no lyrics'
  },
  {
    id: 'study-flow',
    name: 'Study Flow',
    description: 'A gentle, lyric-free instrumental pulse',
    icon: RadioIcon,
    premium: false,
    category: 'focus',
    accent: '#f472b6',
    tag: 'Soft beat · no vocals'
  },
  {
    id: 'nature-quiet',
    name: 'Nature & Quiet',
    description: 'Soft rainfall and a calm, even texture',
    icon: CloudRainIcon,
    premium: false,
    category: 'ambience',
    accent: '#38bdf8',
    tag: 'Steady ambience · no voices'
  },
  {
    id: 'soft-instrumental',
    name: 'Soft Instrumental',
    description: 'Slow, spacious chords for quieter work',
    icon: WavesIcon,
    premium: false,
    category: 'music',
    accent: '#c4b5fd',
    tag: 'Instrumental · no vocals'
  },
  {
    id: 'classical',
    name: 'Classical Radio',
    description: 'Original, gently evolving classical-style phrases',
    icon: PianoIcon,
    premium: false,
    category: 'music',
    accent: '#fbbf24',
    tag: 'Generated instrumental · no vocals'
  },
  {
    id: 'jazz',
    name: 'Jazz Radio',
    description: 'Original mellow jazz harmony and melody',
    icon: Music2Icon,
    premium: false,
    category: 'music',
    accent: '#34d399',
    tag: 'Generated instrumental · no vocals'
  }
];
