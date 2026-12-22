import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { runtimeEnv } from './runtimeEnv';

const url = runtimeEnv.supabaseUrl;
const anonKey = runtimeEnv.supabaseAnonKey;

export const isSupabaseConfigured = Boolean(url && anonKey);

function isNativeKadeApp(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean((window as Window & { __KADE_NATIVE_APP__?: boolean }).__KADE_NATIVE_APP__);
}

function projectStorageKey(supabaseUrl: string): string {
  try {
    const hostname = new URL(supabaseUrl).hostname;
    const projectRef = hostname.split('.')[0];
    return `sb-${projectRef}-auth-token`;
  } catch {
    return 'sb-kade-auth-token';
  }
}

function createNativeStorage(defaultKey: string, nativeKey: string) {
  return {
    async getItem(key: string): Promise<string | null> {
      if (typeof window === 'undefined') return null;
      const requestedNativeKey = key === nativeKey;
      if (requestedNativeKey) {
        const nativeSession = window.localStorage.getItem(nativeKey);
        if (nativeSession) return nativeSession;

        const existingWebSession = window.localStorage.getItem(defaultKey);
        if (existingWebSession) {
          window.localStorage.setItem(nativeKey, existingWebSession);
          return existingWebSession;
        }
      }
      return window.localStorage.getItem(key);
    },
    async setItem(key: string, value: string): Promise<void> {
      if (typeof window !== 'undefined') window.localStorage.setItem(key, value);
    },
    async removeItem(key: string): Promise<void> {
      if (typeof window === 'undefined') return;
      window.localStorage.removeItem(key);
      if (key === nativeKey) window.localStorage.removeItem(defaultKey);
    },
  };
}

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? (() => {
      if (!isNativeKadeApp()) return createClient(url as string, anonKey as string);

      const defaultKey = projectStorageKey(url as string);
      const nativeKey = `${defaultKey}-kade-native`;
      return createClient(url as string, anonKey as string, {
        auth: {
          storageKey: nativeKey,
          storage: createNativeStorage(defaultKey, nativeKey),
        },
      });
    })()
  : null;
