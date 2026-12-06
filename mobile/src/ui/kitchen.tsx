// "What's in your kitchen?" ingredient box, used on Home and on the kitchen screen
import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { KIT_COLORS, KIT_SUGGEST, kitKey } from '@/lib/kitchen';
import { useApp } from '@/lib/store';
import { C, F, LINE } from './theme';

export function KitPanel() {
  const { saved, kitAdd, kitRemove } = useApp();
  const [text, setText] = useState('');
  const have = saved.kitchen;
  const sugg = KIT_SUGGEST.filter(x => !have.some(k => kitKey(k) === kitKey(x))).slice(0, 6);
  const submit = () => { if (text.trim()) { kitAdd(text); setText(''); } };
  return <View style={st.panel}>
    <View style={st.row}><Text style={st.title}>Your ingredients</Text><Text style={st.n}>{have.length ? `${have.length} added` : 'Nothing yet'}</Text></View>
    {have.length ? <View style={st.wrap}>{have.map((t, i) =>
      <View key={t} style={[st.chip, { backgroundColor: KIT_COLORS[i % KIT_COLORS.length] }]}>
        <Text style={st.chipText}>{t}</Text>
        <Pressable onPress={() => kitRemove(i)} style={st.x} accessibilityRole="button" accessibilityLabel={`Remove ${t}`}><Ionicons name="close" size={14} color={C.ink} /></Pressable>
      </View>)}</View> : null}
    <View style={st.add}>
      <Text style={st.plus}>+</Text>
      <TextInput value={text} onChangeText={setText} onSubmitEditing={submit} returnKeyType="done" blurOnSubmit={false} maxLength={40}
        placeholder="Add an ingredient, e.g. eggs" placeholderTextColor="#6b6178" style={st.input} accessibilityLabel="Add an ingredient" />
    </View>
    {sugg.length ? <View style={st.wrap}><Text style={st.quick}>Quick add:</Text>{sugg.map(x =>
      <Pressable key={x} onPress={() => kitAdd(x)} style={st.q} accessibilityRole="button"><Text style={st.qText}>+ {x}</Text></Pressable>)}</View> : null}
  </View>;
}

const st = StyleSheet.create({
  panel: { backgroundColor: C.cream, borderWidth: LINE, borderColor: C.ink, borderRadius: 26, padding: 16, gap: 12, marginTop: 14 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: F.display, fontSize: 16, color: C.ink },
  n: { fontFamily: F.body, fontSize: 13, color: '#3b3346' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 2, borderColor: C.ink, borderRadius: 999, paddingVertical: 4, paddingLeft: 12, paddingRight: 5 },
  chipText: { fontFamily: F.semi, fontSize: 14, color: C.ink },
  x: { width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(255,255,255,.65)', alignItems: 'center', justifyContent: 'center' },
  add: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: LINE, borderColor: C.ink, borderRadius: 999, backgroundColor: '#fff', paddingHorizontal: 16 },
  plus: { fontFamily: F.semi, fontSize: 20, color: C.ink },
  input: { flex: 1, fontFamily: F.body, fontSize: 15, color: C.ink, paddingVertical: 12, outlineWidth: 0 },
  quick: { fontFamily: F.body, fontSize: 13, color: '#3b3346' },
  q: { borderWidth: 1.5, borderColor: 'rgba(22,22,22,.2)', borderRadius: 999, backgroundColor: '#fff', paddingVertical: 6, paddingHorizontal: 12 },
  qText: { fontFamily: F.semi, fontSize: 13, color: C.ink },
});
