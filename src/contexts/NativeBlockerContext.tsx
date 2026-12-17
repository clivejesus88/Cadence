/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext } from 'react';
import type { BlockingRule } from '../types/blocklist';

export interface NativeBlockerStatus {
  available: boolean;
  accessibilityEnabled: boolean;
  consented: boolean;
}

export interface NativeBlockerActions {
  syncRules: (rules: BlockingRule[]) => Promise<void>;
  setFocusActive: (active: boolean) => Promise<void>;
  getStatus: () => Promise<NativeBlockerStatus>;
  acceptDisclosure: () => Promise<void>;
  openSettings: () => Promise<void>;
}

const NativeBlockerContext = createContext<NativeBlockerActions | null>(null);

export { NativeBlockerContext };

export function useNativeBlocker() {
  return useContext(NativeBlockerContext);
}
