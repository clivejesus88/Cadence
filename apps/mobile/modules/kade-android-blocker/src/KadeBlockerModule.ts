import { requireOptionalNativeModule } from 'expo';

export type KadeBlockerStatus = {
  available: boolean;
  accessibilityEnabled: boolean;
  consented: boolean;
}

interface KadeBlockerNativeModule {
  getStatus: () => KadeBlockerStatus;
  setRules: (rulesJson: string) => void;
  setFocusActive: (active: boolean) => void;
  acceptDisclosure: () => void;
  openSettings: () => void;
}

export const nativeModule =
  requireOptionalNativeModule<KadeBlockerNativeModule>('KadeBlocker');
