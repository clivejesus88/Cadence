import type { LucideIcon } from 'lucide-react';

export type SoundCategoryId = 'focus' | 'ambience' | 'music';
export type FocusIntensity = 'quiet' | 'steady' | 'energized';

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
  // Factual sound details only; do not imply clinical benefits.
  tag?: string;
}

export const soundCategories: SoundCategory[] = [
  { id: 'focus', label: 'Focus' },
  { id: 'ambience', label: 'Ambience' },
  { id: 'music', label: 'Instrumental' }
];

export const focusIntensities: Array<{ id: FocusIntensity; label: string }> = [
  { id: 'quiet', label: 'Quiet' },
  { id: 'steady', label: 'Steady' },
  { id: 'energized', label: 'More energy' }
];
