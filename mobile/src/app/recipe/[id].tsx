import { router, useLocalSearchParams } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { fmtTime, scaleLine } from '@/lib/recipes';
import { useApp } from '@/lib/store';
import { Box, Btn, Eyebrow, H, Photo, Pills, RoundBtn, shareRecipe, T, useFavourite, CardText } from '@/ui/kit';
import { C, F, LINE, WIDE } from '@/ui/theme';

export default function RecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { byId, saved, addToList, plus } = useApp();
  const fav = useFavourite();
  const r = byId.get(String(id));
  const [serves, setServes] = useState(r?.serves || 2);
  if (!r) return <View style={{ padding: 24 }}><T>This recipe isn’t available right now.</T></View>;
  const factor = serves / (r.serves || 1);
  const inList = saved.list.find(i => i.id === r.id);
  const isFav = saved.favs.includes(r.id);

  const addPlan = () => plus ? router.push({ pathname: '/pick', params: { add: r.id } })
    : Alert.alert('Plan your week with Daddolo+', 'The weekly meal planner is part of Daddolo+.', [{ text: 'Not now', style: 'cancel' }, { text: 'See Daddolo+', onPress: () => router.push('/plus') }]);

  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ ...WIDE, padding: 16, paddingBottom: 48 }}>
      <Stack.Screen options={{ title: '', headerRight: () => <View style={{ flexDirection: 'row', gap: 8, marginRight: Platform.OS === 'web' ? 12 : 0 }}>
        <RoundBtn icon={isFav ? 'heart' : 'heart-outline'} on={isFav} onPress={() => fav(r)} label={isFav ? 'Remove from favourites' : 'Save to favourites'} />
        <RoundBtn icon="share-outline" onPress={() => shareRecipe(r)} label="Share" />
      </View> }} />
      <Photo r={r} style={{ borderRadius: 28 }} />
      <Eyebrow style={{ marginTop: 16 }}>{[r.category, r.kitchen].filter(Boolean).join(' · ')}</Eyebrow>
      <H size={28} style={{ marginTop: 4 }}>{r.title}</H>
      <T style={{ marginTop: 8 }}>{r.summary}</T>
      <View style={{ marginTop: 12 }}><Pills items={[fmtTime(r.time), `serves ${r.serves}`, r.kcal ? `≈ ${r.kcal} kcal per serving` : '', r.spicy ? 'spicy' : '', r.vegetarian ? 'vegetarian' : '']} /></View>
      {r.allergens.length ? <T style={{ marginTop: 8, fontSize: 13 }}>Contains: {r.allergens.join(', ')}</T> : null}

      <Box color={C.cream} style={{ marginTop: 18 }}>
        <View style={st.ingHead}>
          <H size={18}>Ingredients</H>
          <View style={st.stepper}>
            <Pressable onPress={() => setServes(n => Math.max(1, n - 1))} style={st.stepBtn} accessibilityLabel="Fewer servings"><Text style={st.stepTxt}>–</Text></Pressable>
            <Text style={st.serves}>{serves} {serves === 1 ? 'serving' : 'servings'}</Text>
            <Pressable onPress={() => setServes(n => Math.min(24, n + 1))} style={st.stepBtn} accessibilityLabel="More servings"><Text style={st.stepTxt}>+</Text></Pressable>
          </View>
        </View>
        {r.ingredients.map((l, i) => <View key={i} style={st.ing}><Text style={st.dot}>•</Text><T style={{ flex: 1 }}>{scaleLine(l, factor)}</T></View>)}
        <Btn primary style={{ marginTop: 14 }} label={inList && inList.serves === serves ? '✓ In your shopping list' : inList ? `Update list to ${serves} servings` : 'Add to shopping list'}
          onPress={() => addToList(r.id, serves)} />
        <Btn style={{ marginTop: 10 }} label={plus ? 'Add to my week' : 'Add to my week  ·  Plus'} onPress={addPlan} />
      </Box>

      <H size={20} style={{ marginTop: 24, marginBottom: 8 }}>Method</H>
      {r.steps.map((p, i) => <View key={i} style={st.step}><Text style={st.num}>{i + 1}</Text><T style={{ flex: 1 }}>{p}</T></View>)}
      {r.keep ? <View style={st.keep}><CardText><Text style={st.keepH}>Keeping leftovers</Text><T>{r.keep}</T></CardText></View> : null}
      <T style={{ marginTop: 16, fontSize: 12, fontStyle: 'italic', opacity: .8 }}>Calories, diet labels and allergens are worked out from the ingredients and are estimates.</T>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  ingHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepBtn: { width: 34, height: 34, borderRadius: 17, borderWidth: LINE, borderColor: C.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  stepTxt: { fontFamily: F.semi, fontSize: 18, color: C.ink, lineHeight: 22 },
  serves: { fontFamily: F.semi, fontSize: 14, color: C.ink, minWidth: 86, textAlign: 'center' },
  ing: { flexDirection: 'row', gap: 8, paddingVertical: 3 },
  dot: { fontFamily: F.semi, fontSize: 15, color: C.ink, lineHeight: 22 },
  step: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  num: { fontFamily: F.display, fontSize: 15, color: C.ink, width: 30, height: 30, borderRadius: 15, borderWidth: LINE, borderColor: C.ink, backgroundColor: C.lime, textAlign: 'center', lineHeight: 26, overflow: 'hidden' },
  keep: { marginTop: 12, borderWidth: LINE, borderStyle: 'dashed', borderColor: C.ink, borderRadius: 22, padding: 14, backgroundColor: C.cream },
  keepH: { fontFamily: F.display, fontSize: 14, color: C.ink, marginBottom: 4 },
});
