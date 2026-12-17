import type { KadeBlockerStatus } from './KadeBlockerModule';

export function getStatus(): KadeBlockerStatus {
  return { available: false, accessibilityEnabled: false, consented: false };
}

export function setRules(rulesJson: string): void {
  void rulesJson;
}

export function setFocusActive(active: boolean): void {
  void active;
}

export function acceptDisclosure(): void {
  return undefined;
}

export function openSettings(): void {
  throw new Error('Android app blocking is not available on web.');
}
