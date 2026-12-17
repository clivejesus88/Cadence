import { useCallback, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import * as KadeBlocker from 'kade-android-blocker';
import KadeWebApp from '../components/dom/KadeWebApp.dom';

export default function AppScreen() {
  const syncRules = useCallback(async (rules: string) => {
    KadeBlocker.setRules(rules);
  }, []);
  const setFocusActive = useCallback(async (active: boolean) => {
    KadeBlocker.setFocusActive(active);
  }, []);
  const getStatus = useCallback(async () => KadeBlocker.getStatus(), []);
  const acceptDisclosure = useCallback(async () => {
    KadeBlocker.acceptDisclosure();
  }, []);
  const openSettings = useCallback(async () => {
    KadeBlocker.openSettings();
  }, []);

  useEffect(() => {
    try {
      KadeBlocker.setFocusActive(false);
    } catch (error) {
      console.error('[native-blocker] Failed to clear a stale focus session:', error);
    }
  }, []);

  return (
    <View style={styles.screen}>
      <StatusBar hidden />
      <KadeWebApp
        syncRules={syncRules}
        setFocusActive={setFocusActive}
        getStatus={getStatus}
        acceptDisclosure={acceptDisclosure}
        openSettings={openSettings}
        dom={{ scrollEnabled: false, style: styles.dom }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0a0d10' },
  dom: { flex: 1 },
});
