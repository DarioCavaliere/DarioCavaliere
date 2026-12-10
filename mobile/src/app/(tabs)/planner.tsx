import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePillSpace } from '@/ui/pillbar';
import { dayName, iso, weekDays } from '@/lib/dates';
import { useApp } from '@/lib/store';
import { Box, Btn, H, Icon, SearchBtn, T } from '@/ui/kit';
import { C, CARD_COLORS, F, LINE, WIDE } from '@/ui/theme';
import { FloatScroll } from '@/ui/floating';

export default function Planner() {
  const insets = useSafeAreaInsets();
  const pill = usePillSpace();
  const { plus, saved, byId, planRemove, addToList } = useApp();
  const [week, setWeek] = useState(0);
  const days = weekDays(week);
  const todayIso = iso(new Date());

  if (!plus) return (
    <FloatScroll style={{ backgroundColor: C.bg }} contentContainerStyle={{ ...WIDE, padding: 16, paddingTop: insets.top + 12, paddingBottom: pill }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><H size={26}>Meal planner</H><SearchBtn /></View>
      <Box color={C.lime} style={{ marginTop: 14, gap: 10 }}>
        <H size={18}>Plan your week with Daddolo+</H>
        <T>Pick dishes for each day, then add the whole week to your shopping list in one tap.</T>
        <Btn primary label="See Daddolo+" onPress={() => router.push('/plus')} />
      </Box>
    </FloatScroll>
  );

  const weekIds = days.flatMap(d => saved.plan[iso(d)] || []);
  const addWeek = () => { const seen = new Set<string>(); weekIds.forEach(id => { const r = byId.get(id); if (r && !seen.has(id)) { seen.add(id); addToList(id, r.serves); } }); router.navigate('/list'); };

  return (
    <FloatScroll style={{ backgroundColor: C.bg }} contentContainerStyle={{ ...WIDE, padding: 16, paddingTop: insets.top + 12, paddingBottom: pill }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><H size={26}>Meal planner</H><SearchBtn /></View>
      <View style={st.weekNav}>
        <Pressable onPress={() => setWeek(w => w - 1)} style={st.nav} accessibilityLabel="Previous week"><Icon name="chevron-back" /></Pressable>
        <Text style={[st.weekLabel, { color: C.onBg }]}>{week === 0 ? 'This week' : week === 1 ? 'Next week' : week === -1 ? 'Last week' : `${days[0].toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} – ${days[6].toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`}</Text>
        <Pressable onPress={() => setWeek(w => w + 1)} style={st.nav} accessibilityLabel="Next week"><Icon name="chevron-forward" /></Pressable>
      </View>
      {days.map((d, i) => {
        const key = iso(d), ids = saved.plan[key] || [];
        return <Box key={key} color={CARD_COLORS[i % CARD_COLORS.length]} style={{ marginBottom: 12, paddingVertical: 14 }}>
          <View style={st.dayHead}>
            <Text style={st.day}>{dayName(d)}{key === todayIso ? '  · today' : ''}</Text>
            <Pressable onPress={() => router.push({ pathname: '/pick', params: { day: key } })} style={st.add} accessibilityLabel={`Add a dish to ${dayName(d)}`}><Icon name="add" size={18} /><Text style={st.addTxt}>Add</Text></Pressable>
          </View>
          {ids.map(id => { const r = byId.get(id); if (!r) return null;
            return <View key={id} style={st.item}>
              <Pressable style={{ flex: 1 }} onPress={() => router.push({ pathname: '/recipe/[id]', params: { id } })}><T numberOfLines={1} style={{ fontFamily: F.semi }}>{r.title}</T></Pressable>
              <Pressable onPress={() => planRemove(key, id)} hitSlop={8} accessibilityLabel={`Remove ${r.title}`}><Icon name="close" size={18} /></Pressable>
            </View>; })}
          {!ids.length ? <T style={{ opacity: .7, fontSize: 13 }}>Nothing planned</T> : null}
        </Box>;
      })}
      {weekIds.length ? <Btn primary label="Add this week to my shopping list" onPress={addWeek} /> : null}
    </FloatScroll>
  );
}
const st = StyleSheet.create({
  weekNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 14 },
  nav: { width: 40, height: 40, borderRadius: 20, borderWidth: LINE, borderColor: C.ink, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  weekLabel: { fontFamily: F.display, fontSize: 16, color: C.ink },
  dayHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  day: { fontFamily: F.display, fontSize: 15, color: C.ink, flex: 1 },
  add: { flexDirection: 'row', alignItems: 'center', gap: 2, backgroundColor: '#fff', borderWidth: 1.5, borderColor: 'rgba(22,22,22,.2)', borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10 },
  addTxt: { fontFamily: F.semi, fontSize: 13, color: C.ink },
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: 'rgba(255,255,255,.6)', borderRadius: 14, paddingVertical: 8, paddingHorizontal: 12, marginTop: 6 },
});
