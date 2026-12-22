import { createContext, useContext, ReactNode } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';
import { updatePreferences, updateProfile as updateProfileRepo } from '../db/repo';
import { scheduleSync } from '../db/sync';
import { useAuth } from './AuthContext';
import { UserProfile, Preferences, defaultProfile, defaultPreferences } from '../types/user';
import { getLeaderboardProfile, saveLeaderboardProfile, validateLeaderboardAlias } from '../utils/leaderboard';

export type { UserProfile, Preferences };

interface SettingsContextValue {
  profile: UserProfile;
  preferences: Preferences;
  updatePreference: <K extends keyof Preferences>(key: K, value: Preferences[K]) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export function SettingsProvider({ children }: {children: ReactNode;}) {
  const { user } = useAuth();
  const uid = user?.id ?? null;

  const profile = useLiveQuery(
    async () => {
      if (uid === null) return defaultProfile;
      const row = await db.profile.get(uid);
      const base = row && !row.deleted ? row.value : defaultProfile;
      return base;
    },
    [uid],
    defaultProfile
  );

  const preferences = useLiveQuery(
    async () => {
      const row = await db.preferences.get(uid ?? 'local');
      return row && !row.deleted ? { ...defaultPreferences, ...row.value } : defaultPreferences;
    },
    [uid],
    defaultPreferences
  );

  const handleUpdatePreference = <K extends keyof Preferences,>(key: K, value: Preferences[K]) => {
    void updatePreferences({ [key]: value }).then(() => scheduleSync());
  };

  const handleUpdateProfile = (patch: Partial<UserProfile>) => {
    void updateProfileRepo(patch).then(() => {
      scheduleSync();
      if (patch.name && uid) {
        void (async () => {
          try {
            const leaderboardProfile = await getLeaderboardProfile();
            if (!leaderboardProfile?.optedIn) return;
            await saveLeaderboardProfile(uid, validateLeaderboardAlias(patch.name!), true);
          } catch (error) {
            console.warn('[profile] could not sync leaderboard username:', error);
          }
        })();
      }
    });
  };

  return (
    <SettingsContext.Provider
      value={{
        profile,
        preferences,
        updatePreference: handleUpdatePreference,
        updateProfile: handleUpdateProfile
      }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}