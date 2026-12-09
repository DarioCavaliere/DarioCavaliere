import { Tabs } from 'expo-router/js-tabs';
import { PillBar } from '@/ui/pillbar';
import { C } from '@/ui/theme';

// the four main screens, switched with the floating pill (ui/pillbar.tsx). Search opens from the search bar and the 🔍 buttons.
export default function TabsLayout() {
  return (
    <Tabs tabBar={props => <PillBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: C.bg } }}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="saved" options={{ title: 'Favourites' }} />
      <Tabs.Screen name="planner" options={{ title: 'Planner' }} />
      <Tabs.Screen name="list" options={{ title: 'List' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
