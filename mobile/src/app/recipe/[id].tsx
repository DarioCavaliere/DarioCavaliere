import { router, useLocalSearchParams } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { useMemo, useState } from 'react';
import { Image } from 'expo-image';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { annotateSteps, fmtAmount } from '@/lib/methodQty';
import { fmtTime, related, scaleLine, SITE } from '@/lib/recipes';
import * as WebBrowser from 'expo-web-browser';
import { useApp } from '@/lib/store';
import { Box, Btn, Eyebrow, H, Icon, Photo, Pills, RecipeCard, RoundBtn, shareRecipe, T, useFavourite, CardText } from '@/ui/kit';
import { StackPill, usePillSpace } from '@/ui/pillbar';
import { C, F, LINE, WIDE } from '@/ui/theme';
import { FloatScroll } from '@/ui/floating';

/* the website's allergen icons (assets/allergens), by the allergen names in the recipe feed */
const ALLERGEN_ICONS: Record<string, number> = {
  Gluten: require('@/assets/images/allergens/gluten.png'), Dairy: require('@/assets/images/allergens/milk.png'), Egg: require('@/assets/images/allergens/egg.png'),
  Nuts: require('@/assets/images/allergens/treenuts.png'), Peanuts: require('@/assets/images/allergens/peanut.png'), Soy: require('@/assets/images/allergens/soy.png'),
  Fish: require('@/assets/images/allergens/fish.png'), Crustaceans: require('@/assets/images/allergens/crustaceans.png'), Molluscs: require('@/assets/images/allergens/molluscs.png'),
  Sesame: require('@/assets/images/allergens/sesame.png'), Celery: require('@/assets/images/allergens/celery.png'), Mustard: require('@/assets/images/allergens/mustard.png'),
  Sulphites: require('@/assets/images/allergens/sulphites.png'), Lupin: require('@/assets/images/allergens/lupin.png'),
};

export default function RecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { byId, recipes, saved, addToList, plus, ready } = useApp();
  const pill = usePillSpace();
  const fav = useFavourite();
  const r = byId.get(String(id));
  const [serves, setServes] = useState(r?.serves || 2);
  // ingredients ticked here: already at home, so they stay off the shopping list (starts with what you ticked when you added it)
  const [ticked, setTicked] = useState<Set<number>>(() => new Set(saved.list.find(i => i.id === String(id))?.have || []));
  // the saved list loads a moment after a fresh start: pick up the ticks once it's there
  const [seeded, setSeeded] = useState(ready);
  if (ready && !seeded) { setSeeded(true); setTicked(new Set(saved.list.find(i => i.id === String(id))?.have || [])); }
  const [open, setOpen] = useState<number | null>(null);           // the "Good to know" answer that's open
  const steps = useMemo(() => r ? annotateSteps(r.steps, r.ingredients) : [], [r]);
  const more = useMemo(() => r ? related(recipes, r) : [], [recipes, r]);
  if (!r) return <View style={{ padding: 24 }}><T>This recipe isn’t available right now.</T></View>;
  const factor = serves / (r.serves || 1);
  const inList = saved.list.find(i => i.id === r.id);
  const isFav = saved.favs.includes(r.id);
  const sameTicks = (inList?.have || []).join() === [...ticked].sort((a, b) => a - b).join();
  const same = !!inList && inList.serves === serves && sameTicks;

  const addPlan = () => plus ? router.push({ pathname: '/pick', params: { add: r.id } })
    : Alert.alert('Plan your week with Daddolo+', 'The weekly meal planner is part of Daddolo+.', [{ text: 'Not now', style: 'cancel' }, { text: 'See Daddolo+', onPress: () => router.push('/plus') }]);

  const heartBtn = <RoundBtn icon={isFav ? 'heart' : 'heart-outline'} on={isFav} onPress={() => fav(r)} label={isFav ? 'Remove from favourites' : 'Save to favourites'} />;
  const shareBtn = <RoundBtn icon="share-outline" onPress={() => shareRecipe(r)} label="Share" />;

  return (<View style={{ flex: 1, backgroundColor: C.bg }}>
    <FloatScroll style={{ backgroundColor: C.bg }} contentContainerStyle={{ ...WIDE, padding: 16, paddingBottom: pill }}>
      {/* iOS 26 wraps header buttons in a shared glass bubble that is shorter than our round buttons and clips them,
          so on iOS each button is its own header item without that bubble */}
      <Stack.Screen options={{ title: '', headerRight: () => <View style={{ flexDirection: 'row', gap: 8, marginRight: Platform.OS === 'web' ? 12 : 0 }}>
        {heartBtn}{shareBtn}
      </View>,
        unstable_headerRightItems: () => [
          { type: 'custom', element: heartBtn, hidesSharedBackground: true },
          { type: 'custom', element: shareBtn, hidesSharedBackground: true },
        ] }} />
      <Photo r={r} style={{ borderRadius: 28 }} />
      <Eyebrow style={{ marginTop: 16 }}>{[r.course || r.category, r.kitchen].filter(Boolean).join(' · ')}</Eyebrow>
      <H size={28} style={{ marginTop: 4 }}>{r.title}</H>
      <T style={{ marginTop: 8 }}>{r.summary}</T>
      <View style={{ marginTop: 12 }}><Pills items={[fmtTime(r.time), `serves ${r.serves}`, r.kcal ? `≈ ${r.kcal} kcal per serving` : '', r.diet === 'Vegan' ? 'vegan' : r.vegetarian || r.diet === 'Vegetarian' ? 'vegetarian' : '', r.spicy ? 'spicy' : '']} /></View>
      {r.allergens.length ? <View style={st.algRow} accessible accessibilityLabel={`Contains ${r.allergens.join(', ')}`}>
        <T style={st.algH}>Contains</T>
        {r.allergens.map(a => <View key={a} style={[st.alg, !ALLERGEN_ICONS[a] && { paddingLeft: 12 }]}>
          {ALLERGEN_ICONS[a] ? <Image source={ALLERGEN_ICONS[a]} style={st.algIcon} /> : null}
          <Text style={st.algText}>{a}</Text>
        </View>)}
      </View> : null}

      <Box color={C.cream} style={{ marginTop: 18 }}>
        <View style={st.ingHead}>
          <H size={18}>Ingredients</H>
          <View style={st.stepper}>
            <Pressable onPress={() => setServes(n => Math.max(1, n - 1))} style={st.stepBtn} accessibilityLabel="Fewer servings" hitSlop={6}><Icon name="remove" size={20} /></Pressable>
            <Text style={st.serves}>{serves} {serves === 1 ? 'serving' : 'servings'}</Text>
            <Pressable onPress={() => setServes(n => Math.min(24, n + 1))} style={st.stepBtn} accessibilityLabel="More servings" hitSlop={6}><Icon name="add" size={20} /></Pressable>
          </View>
        </View>
        {/* tap an ingredient to tick it off: while cooking, or because you have it already (it then stays off the shopping list) */}
        {r.ingredients.map((l, i) => { const on = ticked.has(i);
          return <Pressable key={i} style={st.ing} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
            onPress={() => setTicked(t => { const n = new Set(t); if (n.has(i)) n.delete(i); else n.add(i); return n; })}>
            <View style={st.box}><Icon name={on ? 'checkbox' : 'square-outline'} size={20} /></View>
            <T style={[{ flex: 1 }, on && st.done]}>{scaleLine(l, factor)}</T>
          </Pressable>; })}
        <Btn primary style={{ marginTop: 14 }} label={same ? '✓ In your shopping list' : inList ? (inList.serves !== serves ? `Update list to ${serves} servings` : 'Update shopping list') : 'Add to shopping list'}
          onPress={() => same ? router.navigate('/list') : addToList(r.id, serves, [...ticked])} />
        {ticked.size && !same ? <T style={st.haveNote}>Ticked ingredients stay off the list: you have them already.</T> : null}
        <Btn style={{ marginTop: 10 }} label={plus ? 'Add to my week' : 'Add to my week  ·  Plus'} onPress={addPlan} />
      </Box>

      <H size={20} style={{ marginTop: 24, marginBottom: 8 }}>Method</H>
      {/* the amount goes next to an ingredient the first time a step uses it, and follows the servings above */}
      {steps.map((parts, i) => <View key={i} style={st.step}><Text style={st.num}>{i + 1}</Text>
        <T style={{ flex: 1 }}>{parts.map((x, j) => typeof x === 'string' ? x
          : <Text key={j}>{' '}<Text style={st.mq}>{`\u00a0${fmtAmount(x.q * factor)}${x.unit ? '\u00a0' + x.unit : ''}\u00a0`}</Text></Text>)}</T></View>)}
      {r.tip ? <View style={[st.keep, st.tip]}><CardText><Text style={st.keepH}>Personal tip</Text>{r.tip.split(/\n\s*\n/).map((p, i) => <T key={i} style={i ? { marginTop: 8 } : undefined}>{p.trim()}</T>)}</CardText></View> : null}
      {r.guide ? <Pressable accessibilityRole="link" onPress={() => WebBrowser.openBrowserAsync(SITE + r.guide!.url)} style={{ marginTop: 12 }}><T>{r.guide.ask || 'Making the pasta yourself?'} Read <Text style={{ fontFamily: F.display, textDecorationLine: 'underline' }}>{r.guide.title}</Text>.</T></Pressable> : null}
      {r.keep ? <View style={st.keep}><CardText><Text style={st.keepH}>Keeping leftovers</Text><T>{r.keep}</T></CardText></View> : null}
      {r.realPhoto ? null : <T style={{ marginTop: 16, fontSize: 12, fontStyle: 'italic', opacity: .8 }}>Food images are visual representations of the recipe. Actual results may vary depending on ingredients, preparation and presentation.</T>}
      <T style={{ marginTop: 6, fontSize: 12, fontStyle: 'italic', opacity: .8 }}>Calories, diet labels and allergens are worked out from the ingredients and are estimates.</T>

      {r.faq?.length ? <Box color={C.cream} style={{ marginTop: 24 }}>
        <H size={18} style={{ marginBottom: 4 }}>Good to know</H>
        {r.faq.map(([q, a], i) => <View key={i} style={[st.faq, i === r.faq!.length - 1 && { borderBottomWidth: 0 }]}>
          <Pressable onPress={() => setOpen(o => o === i ? null : i)} style={st.faqQ} accessibilityRole="button" accessibilityState={{ expanded: open === i }}>
            <Text style={st.faqQText}>{q}</Text><Icon name={open === i ? 'chevron-up' : 'chevron-down'} size={18} />
          </Pressable>
          {open === i ? <T style={{ paddingBottom: 12 }}>{a}</T> : null}
        </View>)}
      </Box> : null}

      {more.length ? <>
        <H size={20} style={{ marginTop: 28, marginBottom: 12 }}>More {(r.kitchen || 'everyday').toLowerCase()} recipes</H>
        {more.map((x, i) => <View key={x.id} style={{ marginBottom: 14 }}><RecipeCard r={x} index={i} /></View>)}
      </> : null}
    </FloatScroll>
    <StackPill />
  </View>);
}

const st = StyleSheet.create({
  ingHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepBtn: { width: 34, height: 34, borderRadius: 17, borderWidth: LINE, borderColor: C.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  serves: { fontFamily: F.semi, fontSize: 14, lineHeight: 20, color: C.ink, minWidth: 86, textAlign: 'center' },
  algRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 10 },
  algH: { fontFamily: F.semi, fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', marginRight: 2 },
  alg: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.cream, borderWidth: 2, borderColor: C.ink, borderRadius: 999, paddingVertical: 3, paddingLeft: 3, paddingRight: 12 },
  algIcon: { width: 24, height: 24, borderRadius: 12 },
  algText: { fontFamily: F.semi, fontSize: 13, color: C.ink },
  ing: { flexDirection: 'row', gap: 10, paddingVertical: 5 },
  box: { paddingTop: 1 },
  done: { opacity: .5, textDecorationLine: 'line-through' },
  haveNote: { fontSize: 13, textAlign: 'center', marginTop: 8 },
  mq: { fontFamily: F.semi, fontSize: 14, color: C.ink, backgroundColor: C.cream },
  faq: { borderBottomWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(22,22,22,.18)' },
  faqQ: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  faqQText: { flex: 1, fontFamily: F.semi, fontSize: 15, color: C.ink },
  step: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  num: { fontFamily: F.display, fontSize: 15, color: C.ink, width: 30, height: 30, borderRadius: 15, borderWidth: LINE, borderColor: C.ink, backgroundColor: C.lime, textAlign: 'center', lineHeight: 26, overflow: 'hidden' },
  keep: { marginTop: 12, borderWidth: LINE, borderStyle: 'dashed', borderColor: C.ink, borderRadius: 22, padding: 14, backgroundColor: C.cream },
  tip: { borderStyle: 'solid', backgroundColor: C.lime },
  keepH: { fontFamily: F.display, fontSize: 14, color: C.ink, marginBottom: 4 },
});
