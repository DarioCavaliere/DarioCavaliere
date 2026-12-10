// Daddolo+: type what you have, see what you can cook
import { router, Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { kitMatches, type KitMatch } from '@/lib/kitchen';
import { fmtTime } from '@/lib/recipes';
import { useApp } from '@/lib/store';
import { Box, Btn, H, Locked, Photo, T } from '@/ui/kit';
import { KitPanel } from '@/ui/kitchen';
import { RecipesGate } from '@/ui/status';
import { StackPill, usePillSpace } from '@/ui/pillbar';
import { C, F, WIDE } from '@/ui/theme';
import { FloatScroll } from '@/ui/floating';

function KitCard({ x }: { x: KitMatch }) {
  const { addToList, saved } = useApp();
  const inList = saved.list.some(i => i.id === x.r.id);
  return <Box style={{ marginBottom: 14, borderRadius: 30, padding: 14 }}>
    <Pressable onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: x.r.id } })} accessibilityRole="link">
      <Photo r={x.r} />
      <H size={18} style={{ marginTop: 10 }}>{x.r.title}</H>
    </Pressable>
    <View style={st.badgeRow}>
      <View style={[st.badge, { backgroundColor: x.miss.length ? x.miss.length <= 2 ? C.orange : C.sky : C.lime }]}><Text style={st.badgeText}>{x.pct}% ingredients</Text></View>
      <Text style={st.meta}>{fmtTime(x.r.time)} · serves {x.r.serves}</Text>
    </View>
    {x.miss.length ? <>
      <T style={{ marginTop: 6, fontSize: 14 }}>Missing: {x.miss.join(', ')}</T>
      <Btn small label={inList ? 'Added to list ✓' : '+ Add missing to list'} onPress={() => addToList(x.r.id, x.r.serves)} style={{ alignSelf: 'flex-start', marginTop: 10, backgroundColor: inList ? C.lime : '#fff' }} />
    </> : <T style={{ marginTop: 6, fontSize: 14, fontFamily: F.semi }}>You have everything.</T>}
  </Box>;
}

function Group({ title, sub, list, limit }: { title: string; sub: string; list: KitMatch[]; limit: number }) {
  if (!list.length) return null;
  return <View style={{ marginTop: 22 }}>
    <H size={21}>{title}</H>
    <T style={{ marginBottom: 12 }}>{sub}</T>
    {list.slice(0, limit).map(x => <KitCard key={x.r.id} x={x} />)}
  </View>;
}

export default function Kitchen() {
  const { recipes, saved, plus, kitClear } = useApp();
  const pill = usePillSpace();
  const [more, setMore] = useState(false);
  const m = useMemo(() => kitMatches(recipes, saved.kitchen), [recipes, saved.kitchen]);
  const ready = m.filter(x => !x.miss.length), almost = m.filter(x => x.miss.length && x.miss.length <= 2), insp = m.filter(x => x.miss.length > 2);
  return <View style={{ flex: 1, backgroundColor: C.bg }}><FloatScroll style={{ backgroundColor: C.bg }} contentContainerStyle={{ ...WIDE, padding: 16, paddingBottom: pill }} keyboardShouldPersistTaps="handled">
    <Stack.Screen options={{ title: 'Your kitchen' }} />
    <Locked locked={!plus}>
      <Box color={C.pink} style={{ borderRadius: 36 }}>
        <H size={26}>What’s in your kitchen?</H>
        <T style={{ marginTop: 6 }}>Tell us what ingredients you have. We’ll find something delicious to make. Salt, pepper and oil are taken as given.</T>
        <KitPanel />
        {saved.kitchen.length ? <Pressable onPress={kitClear}><Text style={st.clear}>Clear all</Text></Pressable> : null}
      </Box>
    </Locked>
    {plus ? <RecipesGate>
      {!saved.kitchen.length ? <Box style={{ marginTop: 16 }}><T>Add a few ingredients above, or tap a quick add, to see what you can cook.</T></Box>
        : !m.length ? <Box style={{ marginTop: 16 }}><T>Nothing uses those yet. Try adding a staple like eggs, onion or pasta.</T></Box>
        : <>
          <Group title="Ready to cook" sub="You have everything required." list={ready} limit={more ? 48 : 12} />
          <Group title="Almost there" sub="Recipes that need only one or two more ingredients." list={almost} limit={more ? 48 : 12} />
          <Group title="Get inspired" sub="Recipes that use some of your ingredients but need a few more." list={insp} limit={more ? 24 : 6} />
          {!more && m.length > 12 ? <Btn label="Show more" onPress={() => setMore(true)} /> : null}
        </>}
    </RecipesGate> : null}
  </FloatScroll><StackPill /></View>;
}

const st = StyleSheet.create({
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8, flexWrap: 'wrap' },
  badge: { borderWidth: 2, borderColor: C.ink, borderRadius: 999, paddingVertical: 3, paddingHorizontal: 10 },
  badgeText: { fontFamily: F.semi, fontSize: 12, color: C.ink },
  meta: { fontFamily: F.mono, fontSize: 12, color: '#3b3346' },
  clear: { textAlign: 'center', textDecorationLine: 'underline', fontFamily: F.semi, marginTop: 12, color: C.ink },
});
