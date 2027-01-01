import { Image } from 'expo-image';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePillSpace } from '@/ui/pillbar';
import { DIETS, dishOfDay, filterRecipes, fmtTime, guideList, KITCHENS, MEALS, MOODS, newestFirst, pickTitle, SITE } from '@/lib/recipes';
import { GuidesHome } from '@/ui/guides';
import { LeafIcon, MealIcon } from '@/ui/chipicons';
import { kitMatches } from '@/lib/kitchen';
import { becauseText, pickedForYou } from '@/lib/picked';
import { PLUS_LIVE } from '@/lib/launch';
import { useApp } from '@/lib/store';
import { Box, Btn, Chip, Eyebrow, H, Icon, Locked, Panel, Photo, Pills, RecipeCard, T } from '@/ui/kit';
import { DIAL_START, dialLimit, TimeCalories, type DialState } from '@/ui/dials';
import { KitPanel } from '@/ui/kitchen';
import { useMode } from '@/ui/mode';
import { RecipesGate } from '@/ui/status';
import { Meal, Spark } from '@/ui/face';
import { Hello } from '@/ui/hello';
import { C, F, KITCHEN_COLORS, LINE, WIDE } from '@/ui/theme';
import { FloatScroll } from '@/ui/floating';

/* chef's picks: a different mix each day */
function dailyMix<T extends { id: string }>(list: T[]) {
  const day = Math.floor(Date.now() / 864e5);
  const h = (id: string) => { let x = day; for (let i = 0; i < id.length; i++) x = (x * 31 + id.charCodeAt(i)) | 0; return x; };
  return [...list].sort((a, b) => h(a.id) - h(b.id));
}

/* the logo changes colour each time the app opens, as on the website: lime or ink in light mode,
   purple, pink or lime in dark mode. In dark mode the slogan takes the colour of the lettering; on the purple of light mode
   it's always night (as on the website and in the brand guidelines, logo with slogan). */
const LOGOS = { 4: require('@/assets/images/logo-4.png'), 5: require('@/assets/images/logo-5.png'), 6: require('@/assets/images/logo-6.png'), 7: require('@/assets/images/logo-7.png'), 8: require('@/assets/images/logo-8.png') };
const INK: Record<number, string> = { 4: '#1F1A33', 5: '#A48CF4', 6: '#D8F26E', 7: '#F6B2EF', 8: '#161616' };
const SLOT = Math.floor(Math.random() * 6);   // light mode uses it modulo 2, dark mode modulo 3
function Brand({ dark }: { dark: boolean }) {
  const L = dark ? [5, 7, 6] : [6, 8], n = L[SLOT % L.length] as keyof typeof LOGOS;
  return <View accessible accessibilityLabel="Daddolo, food for every mood" style={{ alignItems: 'center' }}>
    <Image source={LOGOS[n]} style={st.logo} contentFit="contain" />
    <Text style={[st.slogan, { color: dark ? INK[n] : '#1F1A33' }]}>Food for every mood</Text>
  </View>;
}
function TopBtn({ icon, color, label, onPress }: { icon: React.ComponentProps<typeof Icon>['name']; color: string; label: string; onPress: () => void }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [st.topBtn, { backgroundColor: color }, pressed && { transform: [{ scale: .94 }] }]} accessibilityRole="button" accessibilityLabel={label} hitSlop={4}>
    <Icon name={icon} size={21} />
  </Pressable>;
}

export default function Home() {
  const insets = useSafeAreaInsets();
  const pill = usePillSpace();
  const { width } = useWindowDimensions();
  const { recipes, plus, saved } = useApp();
  const { dark, toggle: toggleMode } = useMode();
  const [picks, setPicks] = useState<Set<string>>(new Set());
  const [dials, setDials] = useState<DialState>(DIAL_START);
  const [scroll, setScroll] = useState(true);
  const maxTime = plus ? dialLimit(dials, 'time') : null, maxKcal = plus ? dialLimit(dials, 'kcal') : null;
  const [shown, setShown] = useState(8);
  const [allNew, setAllNew] = useState(false);   // "Show all" under New recipes
  const [newShown, setNewShown] = useState(12);
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  const toggle = (k: string) => { setShown(8); setPicks(p => { const n = new Set(p); if (n.has(k)) n.delete(k); else n.add(k); return n; }); };
  const active = picks.size > 0 || maxTime != null || maxKcal != null;
  const results = useMemo(() => active ? filterRecipes(recipes, picks, maxTime, maxKcal) : [], [recipes, picks, maxTime, maxKcal, active]);
  const kitReady = useMemo(() => plus ? kitMatches(recipes, saved.kitchen).filter(x => !x.miss.length).length : 0, [recipes, saved.kitchen, plus]);
  const dotd = useMemo(() => dishOfDay(recipes), [recipes]);
  const picksList = useMemo(() => dailyMix(recipes), [recipes]);
  const newest = useMemo(() => newestFirst(recipes), [recipes]);
  const guides = useMemo(() => guideList(recipes), [recipes]);
  const forYou = useMemo(() => pickedForYou(recipes, [...saved.favs, ...saved.taste.shopped], saved.taste.since), [recipes, saved.favs, saved.taste]);
  const label = [pickTitle(picks), maxTime ? `≤ ${maxTime} min` : '', maxKcal ? `≤ ${maxKcal} kcal` : ''].filter(Boolean).join(' · ');
  const clear = () => { setPicks(new Set()); setDials(DIAL_START); };
  const dialCount = useMemo(() => maxTime == null && maxKcal == null ? (picks.size ? results.length : recipes.length) : filterRecipes(recipes, picks, maxTime, maxKcal).length, [recipes, picks, maxTime, maxKcal, results]);

  return (
    <FloatScroll scrollEnabled={scroll} keyboardShouldPersistTaps="handled" style={{ backgroundColor: C.bg }} contentContainerStyle={{ ...WIDE, padding: 16, paddingTop: insets.top + 8, paddingBottom: pill }}>
      {/* top bar: logo and light/dark; then search. The shopping list and profile are in the pill below */}
      <View style={st.top}>
        <Brand dark={dark} />
        <View style={st.topBtns}>
          <TopBtn icon="add" color={C.lime} label="Add your recipe" onPress={() => WebBrowser.openBrowserAsync(SITE + '/#share')} />
          <TopBtn icon={dark ? 'sunny-outline' : 'moon-outline'} color={C.pink} label={dark ? 'Switch to light mode' : 'Switch to dark mode'} onPress={toggleMode} />
        </View>
      </View>
      <View style={st.searchRow}>
        <Pressable onPress={() => router.push({ pathname: '/search', params: { focus: String(Date.now()) } })} style={st.search} accessibilityRole="search" accessibilityLabel="Search recipes or ingredients">
          <Icon name="search" size={19} />
          <Text style={st.searchText} numberOfLines={1}>Search recipes or ingredients</Text>
        </Pressable>
        {PLUS_LIVE ? <Pressable onPress={() => router.push('/plus')} style={[st.plusBtn, plus && { backgroundColor: C.lime }]} accessibilityRole="button">
          <Text style={st.plusText}>{plus ? 'Plus ✓' : 'Daddolo+'}</Text>
        </Pressable> : null}
      </View>

      <Box color={C.orange} style={{ borderRadius: 36, paddingHorizontal: 14 }}>
        <Eyebrow style={{ textAlign: 'center' }}>{today}</Eyebrow>
        <Hello style={st.hello} />
        <H size={26} style={{ textAlign: 'center' }}>What are you in the mood for today?</H>
        <Panel title="Mood" icon={<Spark />}>
          {MOODS.map(m => <Chip key={m.key} label={m.label} face={m.face} shape={m.shape} on={picks.has(m.key)} onPress={() => toggle(m.key)} />)}
        </Panel>
        <Panel title="Meal type" icon={<Meal />}>
          {MEALS.map(m => <Chip key={m.key} label={m.label} icon={ink => <MealIcon k={m.key} color={ink} />} on={picks.has(m.key)} onPress={() => toggle(m.key)} />)}
        </Panel>
        <Panel title="Diet & kitchen" icon="🌿">
          {DIETS.map(m => <Chip key={m.key} label={m.label} color={m.key === 'vegan' ? C.vegan : m.key === 'fish' ? C.fish : C.veg} light={m.key !== 'vegetarian'} icon={ink => <LeafIcon color={ink} />} on={picks.has(m.key)} onPress={() => toggle(m.key)} />)}
          <View style={{ flexBasis: '100%', height: 0 }} />
          {KITCHENS.map(k => <Chip key={k.key} label={k.label} color={KITCHEN_COLORS[k.key]} on={picks.has('k:' + k.key)} onPress={() => toggle('k:' + k.key)} />)}
        </Panel>
        <T style={st.tip}>{active ? `${results.length} dish${results.length === 1 ? '' : 'es'} match` : 'Tip: combine them, like Starving + Dinner + Italian.'}</T>
        {active ? <Pressable onPress={clear}><Text style={st.clear}>Clear all</Text></Pressable> : null}
      </Box>

      <Locked locked={!plus} style={{ marginTop: 16 }}>
        <TimeCalories dials={dials} setDials={setDials} count={dialCount} onGrab={on => setScroll(!on)} size={Math.min(220, width - 100)} />
      </Locked>

      <Locked locked={!plus} style={{ marginTop: 16 }}>
        <Box color={C.pink} style={{ borderRadius: 36 }}>
          <View style={st.boxHead}><Icon name="basket-outline" /><Text style={st.boxTitle}>What’s in your kitchen?</Text></View>
          <T>Tell us what you’ve got. We’ll find something delicious to make{kitReady ? ` · ${kitReady} ready to cook` : ''}.</T>
          <KitPanel />
          <Btn primary label="Find my recipes" onPress={() => router.push('/kitchen')} style={{ marginTop: 14 }} />
        </Box>
      </Locked>

      <GuidesHome guides={guides} />

      <RecipesGate>
        {active ? <>
          <H size={22} style={{ marginTop: 24, marginBottom: 12 }}>{label}</H>
          {results.length ? results.slice(0, shown).map((r, i) => <View key={r.id} style={{ marginBottom: 14 }}><RecipeCard r={r} index={i} /></View>)
            : <Box><T>Nothing fits all of these yet. Try removing one.</T></Box>}
          {results.length > shown ? <Btn label={`Show more (${results.length - shown})`} onPress={() => setShown(n => n + 8)} /> : null}
        </> : <>
          {newest.length ? <>
            <H size={22} style={{ marginTop: 24, marginBottom: 12 }}>New recipes</H>
            {newest.slice(0, allNew ? newShown : 3).map((r, i) => <View key={r.id} style={{ marginBottom: 14 }}><RecipeCard r={r} index={i} /></View>)}
            {!allNew ? <Pressable onPress={() => setAllNew(true)} style={({ pressed }) => [st.showAll, pressed && { transform: [{ scale: .97 }] }]} accessibilityRole="button">
              <Text style={st.showAllText}>Show all {newest.length}</Text>
            </Pressable> : newest.length > newShown ? <Btn label={`Show more (${newest.length - newShown})`} onPress={() => setNewShown(n => n + 12)} /> : null}
          </> : null}
          {dotd ? <Pressable onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: dotd.id } })}>
            <Box color={C.cream} style={{ marginTop: 16, borderRadius: 36 }}>
              <View style={st.boxHead}><Icon name="star" color="#f2c94c" /><Text style={st.boxTitle}>Dish of the day</Text></View>
              <Photo r={dotd} />
              <Eyebrow style={{ marginTop: 12 }}>{dotd.category}</Eyebrow>
              <H size={20}>{dotd.title}</H>
              <T style={{ marginTop: 4 }}>{dotd.summary}</T>
              <View style={{ marginTop: 10 }}><Pills white items={[fmtTime(dotd.time), `serves ${dotd.serves}`, dotd.kcal ? `≈ ${dotd.kcal} kcal` : '']} /></View>
            </Box>
          </Pressable> : null}
          {forYou.length ? <>
            <H size={22} style={{ marginTop: 24 }}>Picked for you</H>
            <T style={{ color: C.onBgMuted, marginBottom: 12 }}>Based on the recipes you save and shop for</T>
            {forYou.map((p, i) => <View key={p.r.id} style={{ marginBottom: 16 }}>
              <RecipeCard r={p.r} index={i + 2} />
              <View style={st.why}><Icon name="heart" size={15} color={C.coral} /><Text style={[st.whyText, { color: C.onBg }]}>{becauseText(p)}</Text></View>
            </View>)}
          </> : null}
          <H size={22} style={{ marginTop: 24, marginBottom: 12 }}>Chef’s picks</H>
          {picksList.slice(0, shown).map((r, i) => <View key={r.id} style={{ marginBottom: 14 }}><RecipeCard r={r} index={i} /></View>)}
          {picksList.length > shown ? <Btn label="See more" onPress={() => setShown(n => n + 8)} /> : null}
        </>}
      </RecipesGate>
    </FloatScroll>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 70 },   // logo in the middle, light/dark on the right
  logo: { width: 150, height: 60 },
  slogan: { fontFamily: F.medium, fontSize: 12.5, lineHeight: 15, marginTop: 3.5, textAlign: 'center' },   // the same gap under the logo as on the website
  topBtns: { position: 'absolute', right: 0, flexDirection: 'row', gap: 8, alignItems: 'center' },
  topBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: LINE, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  searchRow: { flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 12, marginBottom: 14 },
  search: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderWidth: LINE, borderColor: C.ink, borderRadius: 999, paddingHorizontal: 16, height: 50 },
  searchText: { flex: 1, fontFamily: F.body, fontSize: 15, color: '#6b6178' },
  plusBtn: { borderWidth: LINE, borderColor: C.ink, borderRadius: 999, backgroundColor: C.pink, paddingHorizontal: 16, height: 50, justifyContent: 'center' },
  plusText: { fontFamily: F.semi, fontSize: 14, color: C.ink },
  // Modak is very tall (its natural line is 1.5× its size): give it that full line so iPhone doesn't clip the top, then pull the empty space back
  hello: { fontFamily: F.logo, fontSize: 64, lineHeight: 96, textAlign: 'center', marginTop: -6, marginBottom: -20 },
  tip: { textAlign: 'center', marginTop: 14, fontSize: 13 },
  why: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8, paddingHorizontal: 6 },
  whyText: { flex: 1, fontFamily: F.semi, fontSize: 13, lineHeight: 18 },
  clear: { textAlign: 'center', textDecorationLine: 'underline', fontFamily: F.semi, marginTop: 4, color: C.ink },
  boxHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  boxTitle: { fontFamily: F.display, fontSize: 16, color: C.ink },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  showAll: { alignSelf: 'center', backgroundColor: C.lime, borderWidth: LINE, borderColor: C.ink, borderRadius: 999, paddingHorizontal: 22, paddingVertical: 11 },
  showAllText: { fontFamily: F.semi, fontSize: 15, color: C.ink },
});
