import { registerSW } from 'virtual:pwa-register';
import { notifyUpdateReady, notifyOfflineReady } from './utils/notify';

let focusSessionActive = false;
let updatePending = false;
let updateServiceWorker: ((reloadPage?: boolean) => Promise<void>) | undefined;

function applyPendingUpdate(): void {
  if (!updatePending || !updateServiceWorker) return;
  updatePending = false;
  void updateServiceWorker(true);
}

export function setFocusSessionActive(active: boolean): void {
  focusSessionActive = active;
  if (!active) applyPendingUpdate();
}

export function initPWA(): void {
  if (import.meta.env.DEV || !('serviceWorker' in navigator)) return;

  updateServiceWorker = registerSW({
    onNeedRefresh() {
      updatePending = true;
      if (focusSessionActive) notifyUpdateReady(applyPendingUpdate);
      else applyPendingUpdate();
    },
    onOfflineReady() {
      notifyOfflineReady();
    }
  });

  if (updatePending && !focusSessionActive) applyPendingUpdate();
}
