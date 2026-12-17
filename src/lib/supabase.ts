import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { runtimeEnv } from './runtimeEnv';

const url = runtimeEnv.supabaseUrl;
const anonKey = runtimeEnv.supabaseAnonKey;

export const isSupabaseConfigured = Boolean(url && anonKey);
export const supabase: SupabaseClient | null = isSupabaseConfigured ? createClient(url as string, anonKey as string) : null;