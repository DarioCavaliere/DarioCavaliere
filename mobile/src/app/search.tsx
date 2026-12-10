import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';
import { searchRecipes } from '@/lib/recipes';
import { useApp } from '@/lib/store';
import { Icon, RecipeCard, T } from '@/ui/kit';
import { RecipesGate } from '@/ui/status';
import { StackPill, usePillSpace } from '@/ui/pillbar';
import { C, F, LINE, WIDE } from '@/ui/theme';
import { FloatScroll } from '@/ui/floating';

export default function Search() {
  const { recipes } = useApp();
  const pill = usePillSpace();
  const [q, setQ] = useState('');
  // the search box on the home screen opens this tab ready to type
  const { focus } = useLocalSearchParams<{ focus?: string }>();
  const input = useRef<TextInputInstance>(null);
  useEffect(() => { if (focus) setTimeout(() => input.current?.focus(), 250); }, [focus]);
  const hits = useMemo(() => searchRecipes(recipes, q), [recipes, q]);
  return (<View style={{ flex: 1, backgroundColor: C.bg }}>
    <FloatScroll search={false} style={{ backgroundColor: C.bg }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ ...WIDE, padding: 16, paddingTop: 4, paddingBottom: pill }}>
      <View style={st.field}>
        <Icon name="search" />
        <TextInput ref={input} value={q} onChangeText={setQ} placeholder="Recipes or ingredients" placeholderTextColor="#6b6178" style={st.input}
          autoCorrect={false} returnKeyType="search" clearButtonMode="while-editing" accessibilityLabel="Search recipes or ingredients" />
      </View>
      <RecipesGate>
        {q.trim() ? (hits.length ? <>
          <T style={{ marginBottom: 12 }}>{hits.length} recipe{hits.length === 1 ? '' : 's'}</T>
          {hits.slice(0, 40).map((r, i) => <View key={r.id} style={{ marginBottom: 14 }}><RecipeCard r={r} index={i} /></View>)}
        </> : <T>No recipes match “{q.trim()}”.</T>) : <T>Try “aubergine”, “ramen” or “quick pasta”.</T>}
      </RecipesGate>
    </FloatScroll>
    <StackPill />
  </View>);
}
const st = StyleSheet.create({
  field: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderWidth: LINE, borderColor: C.ink, borderRadius: 999, paddingHorizontal: 16, marginBottom: 14 },
  input: { flex: 1, fontFamily: F.body, fontSize: 16, color: C.ink, paddingVertical: 12 },
});
