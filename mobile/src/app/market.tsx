// Supermarket mode, as on daddolo.com: one column, big type, big tick boxes, nothing else.
// In dark mode it turns dark too: the deep purple page, light text and lime ticks, easier on the eyes in the evening.
// The screen stays on while it's open. Ticks are the same as on the shopping list (and shared with the family list).
import { router } from 'expo-router';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { shoppingList, type ShopItem } from '@/lib/shopping';
import { useApp } from '@/lib/store';
import { GroupHead, ShopRow } from '@/ui/shop';
import { useMode } from '@/ui/mode';
import { C, F, WIDE } from '@/ui/theme';

const NIGHT = { page: '#1f1a33', bar: '#2b2447', ink: '#f6f1ff', sub: '#cfc6e6' };

export default function Market() {
  // keep the screen on while shopping (quietly does nothing where it isn't supported)
  useEffect(() => {
    activateKeepAwakeAsync('market').catch(() => {});
    return () => { deactivateKeepAwake('market').catch(() => {}); };
  }, []);
  const insets = useSafeAreaInsets();
  const { dark } = useMode();
  const ink = dark ? NIGHT.ink : C.ink;
  const { saved, byId, setChecked } = useApp();
  const checked = useMemo(() => new Set(saved.checked), [saved.checked]);
  const L = useMemo(() => shoppingList(saved.list, byId, checked, 'aisle'), [saved.list, byId, checked]);
  const toggle = (it: ShopItem, on: boolean) => setChecked(it.lines, on);
  return <View style={{ flex: 1, backgroundColor: dark ? NIGHT.page : C.cream }}>
    <View style={[st.top, { paddingTop: insets.top + 10 }, dark && { backgroundColor: NIGHT.bar, borderColor: NIGHT.ink }]}>
      <View style={{ flex: 1 }} accessible accessibilityLabel={`${L.left.length} to get, ${L.done.length} in the basket`}>
        <Text style={[st.n, { color: ink }]}>{L.left.length} <Text style={st.nWord}>to get</Text></Text>
        <Text style={[st.sub, dark && { color: NIGHT.sub }]}>{L.done.length} in the basket</Text>
      </View>
      <Pressable onPress={() => router.back()} style={({ pressed }) => [st.done, dark && st.doneDark, pressed && { transform: [{ scale: .96 }] }]} accessibilityRole="button">
        <Text style={[st.doneT, dark && { color: C.ink }]}>Done</Text>
      </Pressable>
    </View>
    <ScrollView contentContainerStyle={{ ...WIDE, paddingHorizontal: 18, paddingTop: 8, paddingBottom: insets.bottom + 40 }}>
      {!L.total ? <Text style={[st.all, { color: ink }]}>Your list is empty. Add some recipes first.</Text>
        : !L.left.length ? <Text style={[st.all, { color: ink }]}>Everything is in your basket.</Text>
        : L.groups.map(g => <View key={g.title} style={st.group}>
          <GroupHead title={g.title} color={g.color} big dark={dark} />
          {g.items.map(it => <ShopRow key={it.key} it={it} checked={checked} onToggle={toggle} big dark={dark} />)}
        </View>)}
      {L.done.length ? <View style={[st.group, { opacity: .8 }]}>
        <GroupHead title="In your basket" color={dark ? C.lime : C.ink} big dark={dark} />
        {L.done.map(it => <ShopRow key={it.key} it={it} checked={checked} onToggle={toggle} big dark={dark} />)}
      </View> : null}
    </ScrollView>
  </View>;
}
const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingBottom: 12, borderBottomWidth: 2.5, borderColor: C.ink, backgroundColor: C.lime },
  n: { fontFamily: F.display, fontSize: 30, color: C.ink },
  nWord: { fontFamily: F.semi, fontSize: 18 },
  sub: { fontFamily: F.medium, fontSize: 15, color: C.ink },
  done: { backgroundColor: C.ink, borderRadius: 999, paddingVertical: 12, paddingHorizontal: 24 },
  doneDark: { backgroundColor: C.lime, borderWidth: 2, borderColor: C.ink },
  doneT: { fontFamily: F.semi, fontSize: 17, color: '#fff' },
  group: { marginTop: 18 },
  all: { fontFamily: F.semi, fontSize: 20, color: C.ink, textAlign: 'center', marginTop: 40 },
});
