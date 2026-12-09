import type { LucideIcon } from 'lucide-react';

export type SoundCategoryId = 'focus' | 'ambience' | 'music';
export type PlaybackLevel = 'low' | 'medium' | 'high';

export interface SoundCategory {
  id: SoundCategoryId;
  label: string;
}

export interface FocusStation {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  premium: boolean;
  category: SoundCategoryId;
  accent: string;
  provider: string;
  sourceUrl: string;
  radioBrowserId: string;
  streamUrls: string[];
  fallbackSoundId: string;
  tag?: string;
}

export const soundCategories: SoundCategory[] = [
  { id: 'focus', label: 'Focus' },
  { id: 'ambience', label: 'Ambience' },
  { id: 'music', label: 'Instrumental' }
];

export const playbackLevels: Array<{ id: PlaybackLevel; label: string }> = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' }
];
