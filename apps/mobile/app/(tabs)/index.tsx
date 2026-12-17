import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import DailyGoalRingDom from '../../components/dom/DailyGoalRing.dom';

export default function TodayScreen() {
  const [minutes, setMinutes] = useState(35);
  const goal = 60;

  const onLogMinutes = async (amount: number): Promise<void> => {
    setMinutes((current) => Math.min(goal, current + amount));
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
      style={styles.screen}
    >
      <StatusBar style="light" />
      <View style={styles.heading}>
        <Text style={styles.eyebrow}>TODAY</Text>
        <Text style={styles.title}>Daily progress</Text>
      </View>

      <DailyGoalRingDom
        minutes={minutes}
        goal={goal}
        onLogMinutes={onLogMinutes}
        dom={{ scrollEnabled: false }}
      />

      <Text style={styles.note}>
        Native navigation and haptics wrap this reusable DOM progress component.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0a0d10' },
  content: { flexGrow: 1, alignItems: 'center', paddingHorizontal: 20, paddingVertical: 24, gap: 16 },
  heading: { width: '100%', maxWidth: 480 },
  eyebrow: { color: '#fb923c', fontSize: 12, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: '#f5f5f4', fontSize: 30, fontWeight: '700', marginTop: 4 },
  note: { maxWidth: 480, color: '#a3a3a3', fontSize: 13, lineHeight: 20, textAlign: 'center' },
});
