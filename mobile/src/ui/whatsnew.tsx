/* "What's new": a sheet over Home, shown once after an update.
   People who update see it the first time they open the new version; a fresh install doesn't (everything is new to them).
   An update is recognised by the recipe feed the earlier version already saved on the phone.
   For the next release: change VERSION and the ITEMS below (or leave ITEMS empty to show nothing). */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dishOfDay, photoUrl } from '@/lib/recipes';
import { useApp } from '@/lib/store';
import { useMode } from './mode';
import { C, F, LINE } from './theme';

const VERSION = '1.0.2';
const SEEN = 'daddolo-whats-new';
const UPDATED_FROM_EARLIER = 'daddolo-feed';   // saved by every earlier version once it has loaded the recipes

// read when the app starts, before this launch saves the recipes, so a fresh install isn't mistaken for an update
const hadEarlierVersion = AsyncStorage.getItem(UPDATED_FROM_EARLIER).then(v => v != null).catch(() => false);

type Item = { icon: React.ComponentProps<typeof Ionicons>['name']; color: string; title: string; text: string; widget?: boolean };
const ITEMS: Item[] = [
  { icon: 'sparkles', color: C.orange, title: 'Newest recipes first', text: 'The latest dishes now sit at the top of Home. Tap “Show all” for the full list.' },
  { icon: 'book-outline', color: C.sky, title: 'Cooking guides', text: 'Fresh pasta, risotto, ramen, gnocchi and leftovers, explained step by step. Find them on Home and on the recipes they belong to.' },
  { icon: 'add', color: C.lime, title: 'Share your recipe', text: 'Tap the lime + at the top of Home to send us a dish you love.' },
  { icon: 'grid', color: C.pink, title: 'Dish of the day widget', text: 'A new recipe on your Home Screen every morning.', widget: true },
];

export function WhatsNew() {
  const [open, setOpen] = useState(false);
  const [how, setHow] = useState(false);
  const { dark } = useMode();
  const { recipes } = useApp();
  const insets = useSafeAreaInsets();
  const dotd = useMemo(() => dishOfDay(recipes), [recipes]);
  const thumb = dotd ? photoUrl(dotd, false) : null;

  useEffect(() => {
    if (!ITEMS.length) return;
    (async () => {
      const seen = await AsyncStorage.getItem(SEEN);
      if (seen === VERSION) return;
      const updated = seen != null || (await hadEarlierVersion);
      await AsyncStorage.setItem(SEEN, VERSION);
      if (updated) setOpen(true);
    })().catch(() => {});
  }, []);

  const close = () => setOpen(false);
  const sheet = dark ? '#2b2447' : C.cream, ink = dark ? '#f6f1ff' : C.ink, muted = dark ? '#cfc6e6' : C.muted;
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={close} statusBarTranslucent>
      <Pressable style={s.dim} onPress={close} accessibilityLabel="Close" accessibilityRole="button" />
      <View style={[s.sheet, { backgroundColor: sheet, paddingBottom: insets.bottom + 20 }]} accessibilityViewIsModal>
        <View style={[s.grab, { backgroundColor: muted }]} />
        <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
          <Text style={[s.eyebrow, { color: muted }]}>VERSION {VERSION}</Text>
          <Text style={[s.title, { color: ink }]} accessibilityRole="header">{"What’s new"}</Text>
          {ITEMS.map(it => <View key={it.title} style={s.item}>
            <View style={[s.icon, { backgroundColor: it.color }]}><Ionicons name={it.icon} size={24} color={C.ink} /></View>
            <View style={{ flex: 1 }}>
              <Text style={[s.itemTitle, { color: ink }]}>{it.title}</Text>
              <Text style={[s.itemText, { color: muted }]}>{it.text}</Text>
              {it.widget ? <>
                <View style={s.widgetRow}>
                  {thumb && dotd ? <View style={s.widget}>
                    <Image source={{ uri: thumb }} style={StyleSheet.absoluteFill} contentFit="cover" />
                    <Text style={s.widgetName} numberOfLines={1}>{dotd.title.replace(/\s*\(.*\)\s*$/, '').toUpperCase()}</Text>
                  </View> : null}
                  <Pressable onPress={() => setHow(h => !h)} accessibilityRole="button" hitSlop={8}>
                    <Text style={[s.link, { color: ink }]}>{how ? 'Hide the steps' : 'How to add it ›'}</Text>
                  </Pressable>
                </View>
                {how ? <View style={s.steps}>
                  {['Touch and hold an empty spot on your Home Screen until the apps jiggle.', 'Tap Edit (top left), then Add Widget.', 'Search for Daddolo, pick a size and tap Add Widget.']
                    .map((t, i) => <View key={i} style={s.step}>
                      <View style={[s.stepN, { backgroundColor: ink }]}><Text style={[s.stepNText, { color: sheet }]}>{i + 1}</Text></View>
                      <Text style={[s.itemText, { color: muted, flex: 1 }]}>{t}</Text>
                    </View>)}
                </View> : null}
              </> : null}
            </View>
          </View>)}
          <Pressable onPress={close} style={({ pressed }) => [s.btn, pressed && { transform: [{ scale: .97 }] }]} accessibilityRole="button">
            <Text style={s.btnText}>{"Let’s cook!"}</Text>
          </Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  dim: { flex: 1, backgroundColor: 'rgba(15,10,30,0.45)' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '88%', borderTopLeftRadius: 32, borderTopRightRadius: 32, borderTopWidth: LINE, borderColor: C.ink, paddingHorizontal: 24, paddingTop: 12 },
  grab: { width: 44, height: 5, borderRadius: 3, opacity: 0.4, alignSelf: 'center', marginBottom: 18 },
  eyebrow: { fontFamily: F.semi, fontSize: 12, letterSpacing: 2.4 },
  title: { fontFamily: F.display, fontSize: 30, marginTop: 4, marginBottom: 20, letterSpacing: -0.3 },
  item: { flexDirection: 'row', gap: 14, marginBottom: 18 },
  icon: { width: 48, height: 48, borderRadius: 14, borderWidth: LINE, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  itemTitle: { fontFamily: F.displayBold, fontSize: 15, marginBottom: 3 },
  itemText: { fontFamily: F.body, fontSize: 14, lineHeight: 20 },
  widgetRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 },
  widget: { width: 74, height: 74, borderRadius: 18, overflow: 'hidden', borderWidth: 2, borderColor: C.ink, justifyContent: 'flex-end', padding: 5 },
  widgetName: { fontFamily: F.display, fontSize: 8, color: '#fff', textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 3 },
  link: { fontFamily: F.semi, fontSize: 14, textDecorationLine: 'underline' },
  steps: { marginTop: 10, gap: 8 },
  step: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  stepN: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginTop: 0 },
  stepNText: { fontFamily: F.semi, fontSize: 12 },
  btn: { marginTop: 8, backgroundColor: C.lime, borderWidth: LINE, borderColor: C.ink, borderRadius: 999, paddingVertical: 15, alignItems: 'center' },
  btnText: { fontFamily: F.display, fontSize: 17, color: C.ink },
});
