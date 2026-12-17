'use dom';

import { useMemo } from 'react';
import '../../assets/kade-web.css';
import '../../../../src/instrument';
import { NativeBlockerProvider } from '../../../../src/contexts/NativeBlockerProvider';
import type { NativeBlockerStatus } from '../../../../src/contexts/NativeBlockerContext';
import type { BlockingRule } from '../../../../src/types/blocklist';
import { App } from '../../../../src/App';
import { initializeAnalytics } from '../../../../src/lib/analytics';

initializeAnalytics();

type KadeWebAppProps = {
  dom?: import('expo/dom').DOMProps;
  syncRules: (rules: string) => Promise<void>;
  setFocusActive: (active: boolean) => Promise<void>;
  getStatus: () => Promise<NativeBlockerStatus>;
  acceptDisclosure: () => Promise<void>;
  openSettings: () => Promise<void>;
};

export default function KadeWebApp({
  syncRules,
  setFocusActive,
  getStatus,
  acceptDisclosure,
  openSettings,
}: KadeWebAppProps) {
  const actions = useMemo(
    () => ({
      syncRules: (rules: BlockingRule[]) => syncRules(JSON.stringify(rules)),
      setFocusActive,
      getStatus,
      acceptDisclosure,
      openSettings,
    }),
    [syncRules, setFocusActive, getStatus, acceptDisclosure, openSettings],
  );

  return (
    <NativeBlockerProvider actions={actions}>
      <App />
    </NativeBlockerProvider>
  );
}
