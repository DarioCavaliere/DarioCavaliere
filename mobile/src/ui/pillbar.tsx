// The floating pill at the bottom: Home, Favourites, Planner, List, Profile. Behind it, a fade from transparent to the page colour,
// so recipes scroll softly underneath instead of being cut off (like the Uber app). It also sits on recipes, your kitchen and search (StackPill).
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useNavigation } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/lib/store';
import { Avatar } from './kit';
import { C, F, LINE } from './theme';

type Glyph = keyof typeof Ionicons.glyphMap;
const TABS: Record<string, { label: string; icon: Glyph; on: Glyph }> = {
  index: { label: 'Home', icon: 'home-outline', on: 'home' },
  saved: { label: 'Favourites', icon: 'heart-outline', on: 'heart' },
  planner: { label: 'Planner', icon: 'calendar-outline', on: 'calendar' },
  list: { label: 'List', icon: 'basket-outline', on: 'basket' },
  profile: { label: 'Profile', icon: 'person', on: 'person' },   // drawn as a round picture (Avatar)
};
const PILL = 66;
/** as thick as the lines of the outline icons next to it (Ionicons draw 32/512 of their size: about 1.4 at 23) */
const ICON_LINE = 1.4;
const below = (bottom: number) => Math.max(bottom, 14);

/** room to leave at the bottom of each tab's page, so the pill never covers the last item */
export function usePillSpace() { return below(useSafeAreaInsets().bottom) + PILL + 28; }
/** how far the top of the pill is from the bottom of the screen (for things floating just above it) */
export function usePillTop() { return below(useSafeAreaInsets().bottom) + PILL; }

/** a fully see-through version of the page colour (plain 'transparent' fades through grey on iPhone) */
const clear = (hex: string) => hex.length === 7 ? hex + '00' : 'transparent';

/** the tab bar of the five main screens */
export function PillBar({ state, navigateToTab }: BottomTabBarProps) {
  const routes = state.routes.filter(r => TABS[r.name]);
  const active = state.routes[state.index]?.name ?? null;
  return <Pill active={active} names={routes.map(r => r.name)} onPick={name => { const r = routes.find(x => x.name === name); if (r) navigateToTab(r.key); }} />;
}

const PATH: Record<string, '/' | '/saved' | '/planner' | '/list' | '/profile'> = { index: '/', saved: '/saved', planner: '/planner', list: '/list', profile: '/profile' };

/** the same pill on pages opened on top of the tabs (a recipe, your kitchen, search): it lights up the tab you came from,
 *  and tapping any tab closes the page and goes straight there */
export function StackPill() {
  const nav = useNavigation();
  let active: string | null = null;
  try {
    const tabs = nav.getState()?.routes.find(r => r.name === '(tabs)')?.state;
    active = tabs && typeof tabs.index === 'number' ? (tabs.routes[tabs.index]?.name ?? null) : 'index';
  } catch { active = null; }
  return <Pill active={active} names={Object.keys(TABS)} onPick={name => router.dismissTo(PATH[name])} alwaysPick />;
}

function Pill({ active, names, onPick, alwaysPick }: { active: string | null; names: string[]; onPick: (name: string) => void; alwaysPick?: boolean }) {
  const insets = useSafeAreaInsets();
  const { saved, account } = useApp();
  const count = saved.list.length;
  return (
    <View pointerEvents="box-none" style={st.wrap}>
      <LinearGradient pointerEvents="none" colors={[clear(C.bg), C.bg]} locations={[0, 0.55]} style={[st.fade, { height: below(insets.bottom) + PILL + 56 }]} />
      <View style={[st.pill, { marginBottom: below(insets.bottom), backgroundColor: C.bar, borderColor: C.barInk }]} accessibilityRole="tablist">
        {names.map(name => {
          const t = TABS[name]; if (!t) return null;
          const on = active === name;
          return <Pressable key={name} onPress={() => { if (!on || alwaysPick) { if (Platform.OS !== 'web') Haptics.selectionAsync(); onPick(name); } }}
            style={[st.item, on && st.itemOn]} accessibilityRole="tab" accessibilityState={{ selected: on }}
            accessibilityLabel={name === 'list' && count ? `${t.label}, ${count} recipe${count === 1 ? '' : 's'}` : t.label}>
            <View style={st.icon}>
              {name === 'profile' ? <Avatar size={25} line={ICON_LINE} uri={account?.photo} color={on ? C.ink : C.barInk} bg={on ? C.cream : 'transparent'} />
                : <Ionicons name={on ? t.on : t.icon} size={23} color={on ? C.ink : C.barInk} />}
              {name === 'list' && count ? <View style={st.badge}><Text style={st.badgeText}>{count > 99 ? '99+' : count}</Text></View> : null}
            </View>
            <Text style={[st.label, { color: on ? C.ink : C.barInk }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} maxFontSizeMultiplier={1.15}>{t.label}</Text>
          </Pressable>;
        })}
      </View>
    </View>
  );
}
const st = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingHorizontal: 16 },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  pill: { flexDirection: 'row', alignItems: 'center', height: PILL, width: '100%', maxWidth: 440, paddingHorizontal: 6, borderWidth: LINE, borderRadius: 999,
    alignSelf: 'center', shadowColor: '#000', shadowOpacity: .18, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 8 },
  item: { flex: 1, height: PILL - 14, borderRadius: 999, alignItems: 'center', justifyContent: 'center', gap: 1, paddingHorizontal: 4 },
  icon: { height: 26, justifyContent: 'center', alignItems: 'center' },   // same height for the icons and the profile picture, so the labels line up
  itemOn: { backgroundColor: C.lime, borderWidth: 2, borderColor: C.ink },
  label: { fontFamily: F.semi, fontSize: 10, lineHeight: 13 },
  badge: { position: 'absolute', top: -6, right: -12, minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5, backgroundColor: C.coral, borderWidth: ICON_LINE, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontFamily: F.semi, fontSize: 10.5, lineHeight: 13, color: C.ink },
});
