import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { searchRecipes } from '@/lib/recipes';
import { useApp } from '@/lib/store';
import { H, Icon, RecipeCard, T } from '@/ui/kit';
import { RecipesGate } from '@/ui/status';
import { C, F, LINE, WIDE } from '@/ui/theme';

export default function Search() {
  const insets = useSafeAreaInsets();
  const { recipes } = useApp();
  const [q, setQ] = useState('');
  // the search box on the home screen opens this tab ready to type
  const { focus } = useLocalSearchParams<{ focus?: string }>();
  const input = useRef<TextInputInstance>(null);
  useEffect(() => { if (focus) setTimeout(() => input.current?.focus(), 250); }, [focus]);
  const hits = useMemo(() => searchRecipes(recipes, q), [recipes, q]);
  return (
    <ScrollView style={{ backgroundColor: C.bg }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ ...WIDE, padding: 16, paddingTop: insets.top + 12, paddingBottom: 40 }}>
      <H size={26}>Search</H>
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
    </ScrollView>
  );
}
const st = StyleSheet.create({
  field: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderWidth: LINE, borderColor: C.ink, borderRadius: 999, paddingHorizontal: 16, marginVertical: 14 },
  input: { flex: 1, fontFamily: F.body, fontSize: 16, color: C.ink, paddingVertical: 12 },
});
