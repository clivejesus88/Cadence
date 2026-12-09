import {
  AudioLinesIcon,
  Music2Icon,
  PianoIcon,
  WavesIcon
} from 'lucide-react';
import { FocusSound } from '../types/sound';

export const focusSounds: FocusSound[] = [
  {
    id: 'deep-focus',
    name: 'Brown Noise',
    description: 'Warm, low-frequency noise for blocking distractions',
    icon: WavesIcon,
    premium: false,
    category: 'focus',
    accent: '#818cf8',
    generator: 'deep-focus',
    tag: 'Noise · low and steady'
  },
  {
    id: 'study-flow',
    name: 'Study Flow',
    description: 'A gentle, rhythmic focus bed',
    icon: AudioLinesIcon,
    premium: false,
    category: 'focus',
    accent: '#f472b6',
    generator: 'study-flow',
    tag: 'Soft, evolving tones'
  },
  {
    id: 'nature-quiet',
    name: 'Quiet Rain',
    description: 'Soft filtered rain-like noise',
    icon: WavesIcon,
    premium: false,
    category: 'ambience',
    accent: '#22c55e',
    generator: 'nature-quiet',
    tag: 'Nature · steady rainfall'
  },
  {
    id: 'soft-instrumental',
    name: 'Soft Ambient',
    description: 'Slow, sustained synth chords',
    icon: AudioLinesIcon,
    premium: false,
    category: 'ambience',
    accent: '#06b6d4',
    generator: 'soft-instrumental',
    tag: 'Ambient · spacious'
  },
  {
    id: 'classical',
    name: 'Classical Drift',
    description: 'Original, classical-inspired generated tones',
    icon: PianoIcon,
    premium: false,
    category: 'music',
    accent: '#fbbf24',
    generator: 'classical',
    tag: 'Instrumental · generated'
  },
  {
    id: 'jazz',
    name: 'Jazz Lounge',
    description: 'Original, jazz-inspired generated tones',
    icon: Music2Icon,
    premium: false,
    category: 'music',
    accent: '#34d399',
    generator: 'jazz',
    tag: 'Instrumental · generated'
  }
];
