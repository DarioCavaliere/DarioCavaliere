// One line of the shopping list (tick box, name, where it's from, quantity) and a section heading.
// big: the larger version used in Supermarket mode. dark: light text and lime ticks, for Supermarket mode in dark mode.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { isDone, type ShopItem } from '@/lib/shopping';
import { Icon } from './kit';
import { C, F } from './theme';

const NIGHT = '#f6f1ff';

export function ShopRow({ it, checked, onToggle, showFrom = true, big, dark }: { it: ShopItem; checked: Set<string>; onToggle: (it: ShopItem, on: boolean) => void; showFrom?: boolean; big?: boolean; dark?: boolean }) {
  const on = isDone(it, checked);
  const from = it.from.length > 1 ? `${it.from.length} recipes` : it.from[0] || '';
  return <Pressable onPress={() => onToggle(it, !on)} style={[st.row, big && st.rowBig]} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
    accessibilityLabel={`${it.name}${it.qtyText ? ', ' + it.qtyText : ''}`}>
    <View style={[st.box, big && st.boxBig, dark && { borderColor: NIGHT, backgroundColor: 'transparent' }, on && { backgroundColor: dark ? C.lime : C.ink, borderColor: dark ? C.lime : C.ink }]}>
      {on ? <Icon name="checkmark" size={big ? 22 : 15} color={dark ? C.ink : '#fff'} /> : null}</View>
    <View style={{ flex: 1 }}>
      <Text style={[st.name, big && st.nameBig, dark && { color: NIGHT }, on && st.struck]}>{it.name}</Text>
      {showFrom && from && !big ? <Text style={st.from} numberOfLines={1}>{from}</Text> : null}
    </View>
    {it.qtyText ? <Text style={[st.qty, big && st.qtyBig, dark && { color: NIGHT }, on && st.struck]}>{it.qtyText}</Text> : null}
  </Pressable>;
}
export function GroupHead({ title, color, n, big, dark }: { title: string; color: string; n?: number; big?: boolean; dark?: boolean }) {
  return <View style={st.gh}>
    <View style={[st.dot, { backgroundColor: color }, dark && { borderColor: NIGHT }]} />
    <Text style={[st.ghT, big && { fontSize: 18 }, dark && { color: NIGHT }]} numberOfLines={1}>{title}</Text>
    {n !== undefined ? <Text style={st.ghN}>{n} item{n === 1 ? '' : 's'}</Text> : null}
  </View>;
}

const st = StyleSheet.create({
  gh: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: C.ink },
  ghT: { fontFamily: F.display, fontSize: 14, color: C.ink, flex: 1 },
  ghN: { fontFamily: F.body, fontSize: 12, color: C.muted },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  rowBig: { paddingVertical: 13, gap: 16 },
  box: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: C.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  boxBig: { width: 34, height: 34, borderRadius: 10, borderWidth: 2.5 },
  name: { fontFamily: F.medium, fontSize: 15, color: C.ink },
  nameBig: { fontFamily: F.semi, fontSize: 21, lineHeight: 28 },
  from: { fontFamily: F.body, fontSize: 12, color: C.muted, marginTop: 1 },
  qty: { fontFamily: F.semi, fontSize: 14, color: C.ink, textAlign: 'right', maxWidth: '42%' },
  qtyBig: { fontSize: 19 },
  struck: { textDecorationLine: 'line-through', opacity: .45 },
});
