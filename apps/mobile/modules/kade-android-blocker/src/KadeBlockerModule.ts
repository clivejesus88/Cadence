import { requireOptionalNativeModule } from 'expo';

export type KadeBlockerStatus = {
  available: boolean;
  accessibilityEnabled: boolean;
  consented: boolean;
};

interface KadeBlockerNativeModule {
  getStatus(): KadeBlockerStatus;
  setRules(rulesJson: string): void;
  setFocusActive(active: boolean): void;
  acceptDisclosure(): void;
  openSettings(): void;
  getInstalledApps(): Array<{ id: string; packageName: string; name: string; icon: string }>;
}

export const nativeModule =
  requireOptionalNativeModule<KadeBlockerNativeModule>('KadeBlocker');
