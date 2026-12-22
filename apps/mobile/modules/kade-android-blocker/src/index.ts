import { nativeModule } from './KadeBlockerModule';
import type { KadeBlockerStatus } from './KadeBlockerModule';

const unavailable: KadeBlockerStatus = {
  available: false,
  accessibilityEnabled: false,
  consented: false,
};

export function getStatus(): KadeBlockerStatus {
  return nativeModule?.getStatus() ?? unavailable;
}

export function setRules(rulesJson: string): void {
  nativeModule?.setRules(rulesJson);
}

export function setFocusActive(active: boolean): void {
  nativeModule?.setFocusActive(active);
}

export function acceptDisclosure(): void {
  nativeModule?.acceptDisclosure();
}

export function openSettings(): void {
  if (!nativeModule) {
    throw new Error('The Kade Android blocker requires a custom Android build.');
  }
  nativeModule.openSettings();
}

export function getInstalledApps(): Array<{ id: string; packageName: string; name: string; icon: string }> {
  return nativeModule?.getInstalledApps() ?? [];
}
