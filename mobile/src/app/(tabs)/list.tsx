// Shopping list, like daddolo.com: the recipes' ingredients merged into one list (shared ingredients added up),
// sorted by supermarket section, by recipe or A to Z, with Supermarket mode for the shop itself.
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Alert, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { shoppingList, shoppingText, type ShopItem } from '@/lib/shopping';
import { useApp, type ListSort } from '@/lib/store';
import { Box, Btn, H, Icon, T } from '@/ui/kit';
import { usePillSpace } from '@/ui/pillbar';
import { GroupHead, ShopRow } from '@/ui/shop';
import { C, F, WIDE } from '@/ui/theme';
import { FloatScroll } from '@/ui/floating';

const SORTS: [ListSort, string][] = [['aisle', 'Aisle'], ['recipe', 'Recipe'], ['az', 'A to Z']];

export default function List() {
  const insets = useSafeAreaInsets();
  const pill = usePillSpace();
  const { saved, byId, setChecked, addToList, removeFromList, clearList, setListSort, family } = useApp();
  const recs = saved.list.map(i => ({ ...i, r: byId.get(i.id) })).filter(i => !!i.r);
  const checked = useMemo(() => new Set(saved.checked), [saved.checked]);
  const sort = saved.listSort || 'aisle';
  const L = useMemo(() => shoppingList(saved.list, byId, checked, sort), [saved.list, byId, checked, sort]);
  const toggle = (it: ShopItem, on: boolean) => setChecked(it.lines, on);
  const share = () => Share.share({ message: shoppingText(saved.list, byId, checked) }).catch(() => {});
  const pct = L.total ? L.done.length / L.total : 0;

  return (
    <FloatScroll style={{ backgroundColor: C.bg }} contentContainerStyle={{ ...WIDE, padding: 16, paddingTop: insets.top + 12, paddingBottom: pill }}>
      <H size={26} style={{ color: C.onBg }}>Shopping list</H>
      <T style={{ color: C.onBgMuted, marginTop: 4 }}>Everything you need for your next meals, merged into one list and sorted by supermarket section.</T>
      {family ? <Pressable onPress={() => router.push('/family')} accessibilityRole="button">
        <Box color={C.lime} style={st.fam}>
          <Icon name="people" />
          <View style={{ flex: 1 }}>
            <Text style={st.famT}>Shared with your family</Text>
            <T style={{ fontSize: 13 }}>{family.state === 'offline' ? 'Can’t reach the family list right now. Check your connection.' : family.state === 'connecting' ? 'Connecting…' : `${family.members === 1 ? 'Only you so far' : family.members + ' people'} · invite or leave`}</T>
          </View>
          <Icon name="chevron-forward" size={18} />
        </Box>
      </Pressable> : null}

      {!recs.length ? <Box style={{ marginTop: 14, gap: 12 }}>
        <T>Your list is empty. Add recipes from their page with “Add to shopping list”, or add your whole week from the planner.</T>
        {!family ? <Btn small label="Share with family" onPress={() => router.push('/family')} /> : null}
      </Box> : <>
        <Pressable onPress={() => router.push('/market')} accessibilityRole="button" style={({ pressed }) => [st.market, pressed && { transform: [{ scale: .98 }] }]}>
          <Icon name="cart-outline" size={22} color="#fff" /><Text style={st.marketT}>Supermarket mode</Text>
        </Pressable>
        <View style={st.actions}>
          {!family ? <Btn small label="Share with family" onPress={() => router.push('/family')} /> : null}
          <Btn small label="Send as text" onPress={share} />
        </View>

        <Box color={C.cream} style={{ marginTop: 14 }}>
          <View style={st.prow}><Text style={st.ptitle}>This week’s groceries</Text><Text style={st.left}>{L.left.length} left</Text></View>
          <View style={st.bar} accessibilityRole="progressbar" accessibilityLabel="Items in your basket" accessibilityValue={{ min: 0, max: L.total, now: L.done.length }}>
            <View style={[st.barIn, { width: `${Math.round(pct * 100)}%` }]} />
          </View>
          <T style={{ fontSize: 13 }}>{L.done.length} of {L.total} item{L.total === 1 ? '' : 's'} in your basket</T>
        </Box>

        <H size={18} style={{ color: C.onBg, marginTop: 20, marginBottom: 10 }}>Your recipes</H>
        {recs.map(({ r, serves }) => <Box key={r!.id} color={C.cream} style={st.rec}>
          <Pressable style={{ flex: 1 }} onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: r!.id } })} accessibilityRole="link">
            <Text style={st.recT} numberOfLines={2}>{r!.title}</Text>
          </Pressable>
          <View style={st.serves}>
            <Pressable onPress={() => addToList(r!.id, Math.max(1, serves - 1))} hitSlop={6} style={st.pm} accessibilityLabel={`Fewer servings of ${r!.title}`}><Icon name="remove" size={16} /></Pressable>
            <Text style={st.servesT}>{serves}</Text>
            <Pressable onPress={() => addToList(r!.id, Math.min(99, serves + 1))} hitSlop={6} style={st.pm} accessibilityLabel={`More servings of ${r!.title}`}><Icon name="add" size={16} /></Pressable>
          </View>
          <Pressable onPress={() => removeFromList(r!.id)} hitSlop={8} accessibilityLabel={`Remove ${r!.title} from the list`}><Icon name="trash-outline" /></Pressable>
        </Box>)}

        <Box color={C.cream} style={{ marginTop: 6 }}>
          <View style={st.toolbar}>
            <Text style={st.count}>{L.total} ingredient{L.total === 1 ? '' : 's'}</Text>
            <View style={st.seg} accessibilityRole="radiogroup" accessibilityLabel="Sort the list by">
              {SORTS.map(([v, l]) => <Pressable key={v} onPress={() => setListSort(v)} accessibilityRole="radio" accessibilityState={{ checked: sort === v }}
                style={[st.segB, sort === v && { backgroundColor: C.ink }]}><Text style={[st.segT, sort === v && { color: '#fff' }]}>{l}</Text></Pressable>)}
            </View>
          </View>
          {L.total && !L.left.length ? <T style={{ marginTop: 10 }}>All done. Everything is in your basket.</T> : null}
          {L.groups.map(g => <View key={g.title} style={{ marginTop: 14 }}>
            <GroupHead title={g.title} color={g.color} n={g.items.length} />
            {g.items.map(it => <ShopRow key={it.key} it={it} checked={checked} onToggle={toggle} showFrom={sort !== 'recipe'} />)}
          </View>)}
        </Box>

        {L.done.length ? <Box color={C.cream} style={{ marginTop: 14 }}>
          <Text style={st.ptitle}>In your basket</Text>
          {L.done.map(it => <ShopRow key={it.key} it={it} checked={checked} onToggle={toggle} />)}
        </Box> : null}

        <Pressable onPress={() => Alert.alert('Start a new list?', 'This removes every recipe and tick from the list.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Empty the list', style: 'destructive', onPress: clearList }])}
          style={{ alignSelf: 'center', marginTop: 18, padding: 8 }} accessibilityRole="button">
          <Text style={[st.link, { color: C.onBg }]}>Start a new list</Text>
        </Pressable>
      </>}
    </FloatScroll>
  );
}
const st = StyleSheet.create({
  fam: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14, paddingVertical: 12 },
  famT: { fontFamily: F.display, fontSize: 14, color: C.ink },
  market: { marginTop: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: C.ink, borderRadius: 999, paddingVertical: 15, borderWidth: 2.5, borderColor: C.ink },
  marketT: { fontFamily: F.semi, fontSize: 17, color: '#fff' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 10, flexWrap: 'wrap' },
  prow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 10 },
  ptitle: { fontFamily: F.display, fontSize: 15, color: C.ink },
  left: { fontFamily: F.semi, fontSize: 14, color: C.ink },
  bar: { height: 12, borderRadius: 6, borderWidth: 2, borderColor: C.ink, backgroundColor: '#fff', overflow: 'hidden', marginBottom: 8 },
  barIn: { height: '100%', backgroundColor: C.lime },
  rec: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, marginBottom: 10 },
  recT: { fontFamily: F.display, fontSize: 14, color: C.ink },
  serves: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pm: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: C.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  servesT: { fontFamily: F.semi, fontSize: 15, lineHeight: 20, color: C.ink, minWidth: 22, textAlign: 'center' },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  count: { fontFamily: F.semi, fontSize: 14, color: C.ink },
  seg: { flexDirection: 'row', borderWidth: 2, borderColor: C.ink, borderRadius: 999, padding: 2, backgroundColor: '#fff' },
  segB: { paddingVertical: 6, paddingHorizontal: 11, borderRadius: 999 },
  segT: { fontFamily: F.semi, fontSize: 13, color: C.ink },
  link: { fontFamily: F.semi, fontSize: 14, textDecorationLine: 'underline' },
});
