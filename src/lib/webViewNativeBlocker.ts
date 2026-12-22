import type { NativeBlockerActions, NativeBlockerStatus, NativeInstalledApp } from '../contexts/NativeBlockerContext';
import type { BlockingRule } from '../types/blocklist';

type RequestMethod = keyof NativeBlockerActions;

type NativeBlockerResponse = {
  id: string;
  result?: unknown;
  error?: string;
};

declare global {
  interface Window {
    ReactNativeWebView?: {
      postMessage: (message: string) => void;
    };
  }
}

const pendingRequests = new Map<
  string,
  { resolve: (value: unknown) => void; reject: (error: Error) => void; timeout: number }
>();
let nextRequestId = 0;
let responseListenerRegistered = false;

function handleResponse(event: Event) {
  const response = (event as CustomEvent<NativeBlockerResponse>).detail;
  if (!response || typeof response.id !== 'string') return;

  const pending = pendingRequests.get(response.id);
  if (!pending) return;

  clearTimeout(pending.timeout);
  pendingRequests.delete(response.id);
  if (typeof response.error === 'string') pending.reject(new Error(response.error));
  else pending.resolve(response.result);
}

function requestNative<T>(method: RequestMethod, payload?: unknown): Promise<T> {
  const webView = window.ReactNativeWebView;
  if (!webView?.postMessage) {
    return Promise.reject(new Error('Kade is not running inside its native WebView.'));
  }

  if (!responseListenerRegistered) {
    window.addEventListener('kade-native-blocker-response', handleResponse);
    responseListenerRegistered = true;
  }

  const id = `kade-${Date.now()}-${nextRequestId++}`;
  const timeout = window.setTimeout(() => {
    pendingRequests.delete(id);
    pending.reject(new Error(`Native blocker request timed out: ${method}.`));
  }, 10000);

  let pending!: { resolve: (value: unknown) => void; reject: (error: Error) => void; timeout: number };
  const promise = new Promise<T>((resolve, reject) => {
    pending = {
      resolve: (value) => resolve(value as T),
      reject,
      timeout,
    };
    pendingRequests.set(id, pending);
    try {
      webView.postMessage(JSON.stringify({ type: 'kade-native-blocker', id, method, payload }));
    } catch (error) {
      clearTimeout(timeout);
      pendingRequests.delete(id);
      reject(error instanceof Error ? error : new Error(String(error)));
    }
  });
  return promise;
}

export const webViewNativeBlockerActions: NativeBlockerActions = {
  syncRules: (rules: BlockingRule[]) => requestNative<void>('syncRules', { rules }),
  setFocusActive: (active: boolean) => requestNative<void>('setFocusActive', { active }),
  getStatus: () => requestNative<NativeBlockerStatus>('getStatus'),
  acceptDisclosure: () => requestNative<void>('acceptDisclosure'),
  openSettings: () => requestNative<void>('openSettings'),
  getInstalledApps: () => requestNative<NativeInstalledApp[]>('getInstalledApps'),
};
