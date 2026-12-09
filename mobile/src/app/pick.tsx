import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { dayName, iso, weekDays } from '@/lib/dates';
import { searchRecipes } from '@/lib/recipes';
import { useApp } from '@/lib/store';
import { Eyebrow, H, T, CardText } from '@/ui/kit';
import { C, F, LINE, WIDE } from '@/ui/theme';

/** planner: choose a recipe for a day (?day=), or a day for a recipe (?add=) */
export default function Pick() {
  const { day, add } = useLocalSearchParams<{ day?: string; add?: string }>();
  const { recipes, saved, byId, planAdd } = useApp();
  const [q, setQ] = useState('');
  const favs = saved.favs.map(id => byId.get(id)).filter(r => !!r);
  const hits = useMemo(() => q.trim() ? searchRecipes(recipes, q) : recipes.slice().sort((a, b) => a.title.localeCompare(b.title)), [recipes, q]);
  const done = () => router.back();

  if (add) {
    const r = byId.get(String(add));
    const days = [...weekDays(0), ...weekDays(1)].filter(d => iso(d) >= iso(new Date()));
    return <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ ...WIDE, padding: 16, paddingBottom: 40 }}>
      <H size={20}>Which day for {r?.title}?</H>
      <View style={{ marginTop: 12, gap: 8 }}>{days.map(d => <Pressable key={iso(d)} style={st.row} onPress={() => { planAdd(iso(d), String(add)); done(); }}><CardText><T style={{ fontFamily: F.semi }}>{dayName(d)}</T></CardText></Pressable>)}</View>
    </ScrollView>;
  }
  const pick = (id: string) => { planAdd(String(day), id); done(); };
  return <ScrollView style={{ backgroundColor: C.bg }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ ...WIDE, padding: 16, paddingBottom: 40 }}>
    <TextInput value={q} onChangeText={setQ} placeholder="Search recipes" placeholderTextColor="#6b6178" style={st.input} autoCorrect={false} />
    {!q.trim() && favs.length ? <><Eyebrow style={{ marginTop: 6, marginBottom: 6 }}>Your favourites</Eyebrow>
      {favs.map(r => <Pressable key={r.id} style={st.row} onPress={() => pick(r.id)}><CardText><T style={{ fontFamily: F.semi }}>{r.title}</T></CardText></Pressable>)}
      <Eyebrow style={{ marginTop: 14, marginBottom: 6 }}>All recipes</Eyebrow></> : null}
    {hits.slice(0, 80).map(r => <Pressable key={r.id} style={st.row} onPress={() => pick(r.id)}><CardText><T style={{ fontFamily: F.semi }}>{r.title}</T><T style={{ fontSize: 12, opacity: .7 }}>{[r.category, r.kitchen].filter(Boolean).join(' · ')}</T></CardText></Pressable>)}
  </ScrollView>;
}
const st = StyleSheet.create({
  input: { backgroundColor: '#fff', borderWidth: LINE, borderColor: C.ink, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 12, fontFamily: F.body, fontSize: 16, color: C.ink, marginBottom: 10 },
  row: { backgroundColor: C.cream, borderWidth: 2, borderColor: C.ink, borderRadius: 16, paddingVertical: 10, paddingHorizontal: 14, marginBottom: 8 },
});
