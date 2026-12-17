import { Tabs } from 'expo-router';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: '#0a0d10' },
        headerTintColor: '#f5f5f4',
        tabBarActiveTintColor: '#fb923c',
        tabBarInactiveTintColor: '#737373',
        tabBarStyle: { backgroundColor: '#0f1216', borderTopColor: '#262626' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarLabel: 'Today' }} />
      <Tabs.Screen name="focus" options={{ title: 'Focus', tabBarLabel: 'Focus' }} />
    </Tabs>
  );
}
