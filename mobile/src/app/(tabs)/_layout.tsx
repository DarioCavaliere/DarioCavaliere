import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from '@/ui/theme';

type Glyph = keyof typeof Ionicons.glyphMap;
function TabIcon({ focused, color, name, on }: { focused: boolean; color: any; name: Glyph; on: Glyph }) {
  return <Ionicons name={focused ? on : name} size={24} color={color} />;
}
const tab = (name: Glyph, on: Glyph) => function Icon({ focused, color }: { focused: boolean; color: any }) { return <TabIcon focused={focused} color={color} name={name} on={on} />; };

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.barInk, tabBarInactiveTintColor: C.barMuted,
      tabBarStyle: { backgroundColor: C.bar, borderTopWidth: 2.5, borderTopColor: C.barInk, height: 64 + insets.bottom, paddingBottom: insets.bottom + 6 }, tabBarLabelStyle: { fontFamily: F.semi, fontSize: 11, lineHeight: 15 }, tabBarItemStyle: { paddingVertical: 4 },
      sceneStyle: { backgroundColor: C.bg } }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: tab('home-outline', 'home') }} />
      <Tabs.Screen name="search" options={{ title: 'Search', tabBarIcon: tab('search-outline', 'search') }} />
      <Tabs.Screen name="saved" options={{ title: 'Favourites', tabBarIcon: tab('heart-outline', 'heart') }} />
      <Tabs.Screen name="planner" options={{ title: 'Planner', tabBarIcon: tab('calendar-outline', 'calendar') }} />
      <Tabs.Screen name="list" options={{ title: 'List', tabBarIcon: tab('basket-outline', 'basket') }} />
    </Tabs>
  );
}
