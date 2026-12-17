import { StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

export default function FocusScreen() {
  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <Text style={styles.title}>Focus</Text>
      <Text style={styles.subtitle}>Native focus controls go here.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0a0d10', padding: 24 },
  title: { color: '#f5f5f4', fontSize: 28, fontWeight: '700' },
  subtitle: { color: '#a3a3a3', marginTop: 8 },
});
