import { UserProfile } from '../types/user';

export type FeatureKey = 'premiumSounds' | 'blockingRules';

const PREMIUM_FEATURES_UNLOCKED = true;

export function isPro(profile: UserProfile | null | undefined): boolean {
  return profile?.plan === 'pro';
}

export function hasPremiumAccess(profile: UserProfile | null | undefined): boolean {
  return PREMIUM_FEATURES_UNLOCKED || isPro(profile);
}

export const FEATURE_COPY: Record<FeatureKey, { title: string; desc: string }> = {
  premiumSounds: { title: 'Premium soundscapes', desc: 'The full focus sound library is available during launch.' },
  blockingRules: { title: 'Advanced distraction plan', desc: 'Choose what to avoid by schedule, per app, or per website during launch.' }
};