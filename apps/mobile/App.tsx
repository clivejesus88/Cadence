import { ComponentType, useCallback, useEffect, useRef, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { Animated, BackHandler, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Updates from 'expo-updates';
import type { WebViewMessageEvent, WebViewNavigation } from 'react-native-webview';
import type { WebViewErrorEvent, WebViewHttpErrorEvent } from 'react-native-webview/lib/WebViewTypes';
import { WebView } from 'react-native-webview';
import * as KadeBlocker from './modules/kade-android-blocker/src';

// react-native-webview's SDK typings currently resolve too narrowly under
// this Expo/React Native toolchain, at the component boundary.
const WebViewComponent = WebView as unknown as ComponentType<any>;

function getWebAppEntryUrl(): string {
  const configured = process.env.EXPO_PUBLIC_WEB_APP_URL?.trim();
  const fallback = 'https://app.kadestudy.cc/';
  try {
    const url = new URL(configured || fallback);
    if (!url.hostname) throw new Error('Invalid web app URL');
    url.pathname = '/';
    url.search = '';
    url.hash = '';
    return url.toString();
  } catch {
    return fallback;
  }
}

const webAppUrl = getWebAppEntryUrl();

const nativeBridgeBootstrap = `
  window.__KADE_NATIVE_APP__ = true;
  window.__KADE_NATIVE_APP_PLATFORM__ = ${JSON.stringify(Platform.OS)};
  (function () {
    var viewport = document.querySelector('meta[name="viewport"]');
    if (!viewport) {
      viewport = document.createElement('meta');
      viewport.name = 'viewport';
      document.head.appendChild(viewport);
    }
    viewport.content = 'width=device-width, initial-scale=1, viewport-fit=cover';
  })();
  true;
`;

type BridgeRequest = {
  type: 'kade-native-blocker';
  id: string;
  method: 'syncRules' | 'setFocusActive' | 'getStatus' | 'acceptDisclosure' | 'openSettings' | 'getInstalledApps';
  payload?: {
    rules?: unknown;
    active?: boolean;
  };
};

function isBridgeRequest(value: unknown): value is BridgeRequest {
  if (!value || typeof value !== 'object') return false;
  const request = value as Partial<BridgeRequest>;
  return request.type === 'kade-native-blocker' &&
    typeof request.id === 'string' &&
    ['syncRules', 'setFocusActive', 'getStatus', 'acceptDisclosure', 'openSettings', 'getInstalledApps'].includes(String(request.method));
}

function responseScript(response: { id: string; result?: unknown; error?: string }) {
  return `window.dispatchEvent(new CustomEvent('kade-native-blocker-response',{detail:${JSON.stringify(response)}}));true;`;
}

export default function App() {
  const webViewRef = useRef<any>(null);
  const { isUpdateAvailable, isUpdatePending } = Updates.useUpdates();
  const updateReloadScheduled = useRef(false);
  const updateDownloadStarted = useRef(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [overlayVisible, setOverlayVisible] = useState(false);
  const overlayOpacity = useRef(new Animated.Value(1)).current;
  const initialLoadComplete = useRef(false);

  useEffect(() => {
    void SplashScreen.preventAutoHideAsync().catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!isUpdateAvailable || isUpdatePending || updateDownloadStarted.current) return;
    updateDownloadStarted.current = true;
    void Updates.fetchUpdateAsync().catch((error: unknown) => {
      updateDownloadStarted.current = false;
      console.warn('[updates] Could not download update:', error);
    });
  }, [isUpdateAvailable, isUpdatePending]);

  useEffect(() => {
    if (!isUpdatePending || updateReloadScheduled.current) return;
    updateReloadScheduled.current = true;
    const timeout = setTimeout(() => {
      void Updates.reloadAsync().catch((error: unknown) => {
        updateReloadScheduled.current = false;
        console.warn('[updates] Could not apply update:', error);
      });
    }, 1000);
    return () => clearTimeout(timeout);
  }, [isUpdatePending]);

  useEffect(() => {
    if (!loading || loadError) {
      void SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [loadError, loading]);

  useEffect(() => {
    if (loadError) {
      overlayOpacity.setValue(1);
      setOverlayVisible(true);
      return;
    }
    setOverlayVisible(false);
    overlayOpacity.setValue(0);
  }, [loadError, loading, overlayOpacity]);

  useEffect(() => {
    if (!loading) return;
    const timeout = setTimeout(() => {
      setLoading(false);
      setLoadError('Kade is taking too long to connect. Check your connection and try again.');
    }, 30000);
    return () => clearTimeout(timeout);
  }, [loading]);

  const onMessage = useCallback(async (event: WebViewMessageEvent) => {
    let message: unknown;
    try {
      message = JSON.parse(event.nativeEvent.data);
    } catch (error) {
      console.error('[native-blocker] Ignoring invalid WebView message:', error);
      return;
    }
    if (!isBridgeRequest(message)) return;

    try {
      let result: unknown;
      switch (message.method) {
        case 'syncRules':
          if (!Array.isArray(message.payload?.rules)) throw new Error('Invalid blocking rules payload.');
          KadeBlocker.setRules(JSON.stringify(message.payload.rules));
          break;
        case 'setFocusActive':
          if (typeof message.payload?.active !== 'boolean') throw new Error('Invalid focus state payload.');
          KadeBlocker.setFocusActive(message.payload.active);
          break;
        case 'getStatus':
          result = KadeBlocker.getStatus();
          break;
        case 'acceptDisclosure':
          KadeBlocker.acceptDisclosure();
          break;
        case 'openSettings':
          KadeBlocker.openSettings();
          break;
        case 'getInstalledApps':
          result = KadeBlocker.getInstalledApps();
          break;
      }
      webViewRef.current?.injectJavaScript(responseScript({ id: message.id, result }));
    } catch (error) {
      const messageText = error instanceof Error ? error.message : String(error);
      console.error(`[native-blocker] ${message.method} failed:`, error);
      webViewRef.current?.injectJavaScript(responseScript({ id: message.id, error: messageText }));
    }
  }, []);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!canGoBack) return false;
      webViewRef.current?.goBack();
      return true;
    });
    return () => subscription.remove();
  }, [canGoBack]);

  const handleNavigation = useCallback((request: WebViewNavigation) => {
    if (/^(https?:|about:|data:|blob:)/i.test(request.url)) return true;
    void Linking.openURL(request.url).catch((error: unknown) => {
      console.error('[webview] Could not open external link:', error);
    });
    return false;
  }, []);

  const retry = () => {
    setLoadError(null);
    initialLoadComplete.current = false;
    setLoading(true);
    setOverlayVisible(false);
    webViewRef.current?.reload();
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <WebViewComponent
        ref={webViewRef}
        source={{ uri: webAppUrl }}
        style={styles.webView}
        javaScriptEnabled
        domStorageEnabled
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        injectedJavaScriptBeforeContentLoaded={nativeBridgeBootstrap}
        nestedScrollEnabled
        overScrollMode="content"
        bounces
        scrollEnabled
        automaticallyAdjustContentInsets={false}
        contentInsetAdjustmentBehavior="never"
        keyboardDisplayRequiresUserAction={false}
        allowsBackForwardNavigationGestures
        onMessage={(event: WebViewMessageEvent) => void onMessage(event)}
        onNavigationStateChange={(state: WebViewNavigation) => setCanGoBack(state.canGoBack)}
        onShouldStartLoadWithRequest={handleNavigation}
        onLoadEnd={() => {
          initialLoadComplete.current = true;
          setLoading(false);
        }}
        onError={(event: WebViewErrorEvent) => {
          console.error('[webview] Failed to load Kade:', event.nativeEvent);
          if (!initialLoadComplete.current) {
            setLoadError('Kade could not connect. Check your connection and try again.');
            setLoading(false);
          }
        }}
        onHttpError={(event: WebViewHttpErrorEvent) => {
          if (event.nativeEvent.statusCode >= 500) {
            console.error('[webview] Kade returned an HTTP error:', event.nativeEvent.statusCode);
          }
        }}
      />
      {overlayVisible && (
        <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
          <Text style={styles.title}>Couldn’t load Kade</Text>
          <Text style={styles.message}>{loadError}</Text>
          <Pressable onPress={retry} style={styles.retryButton}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0d10',
  },
  webView: { flex: 1, backgroundColor: '#0a0d10' },
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0a0d10',
    padding: 28,
    gap: 14,
  },
  title: { color: '#f5f5f4', fontSize: 20, fontWeight: '700', textAlign: 'center' },
  message: { color: '#a3a3a3', fontSize: 14, textAlign: 'center' },
  retryButton: { marginTop: 6, borderRadius: 999, backgroundColor: '#fb923c', paddingHorizontal: 24, paddingVertical: 12 },
  retryText: { color: '#0a0d10', fontWeight: '700' },
});
