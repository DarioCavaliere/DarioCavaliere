// Building blocks in the website's style: thick outlines, round corners, pastel boxes, cream pills
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { createContext, useContext, type ReactNode } from 'react';
import { Alert, Pressable, Share, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { localPhoto } from '@/lib/offline';
import { fmtTime, photoUrl, recipeUrl, type Recipe } from '@/lib/recipes';
import { useApp } from '@/lib/store';
import { C, CARD_COLORS, F, LINE } from './theme';
import { Face, type FaceShape } from './face';

/* text inside a coloured box is always dark; text sitting straight on the page follows light/dark mode */
const OnCard = createContext(false);
export const CardText = ({ children }: { children: ReactNode }) => <OnCard.Provider value>{children}</OnCard.Provider>;
const useInk = (muted?: boolean) => useContext(OnCard) ? (muted ? C.muted : C.ink) : (muted ? C.onBgMuted : C.onBg);

export function T({ style, children, ...p }: { style?: StyleProp<TextStyle>; children: ReactNode; numberOfLines?: number }) {
  return <Text {...p} style={[s.body, { color: useInk() }, style]}>{children}</Text>;
}
export function H({ style, children, size = 22 }: { style?: StyleProp<TextStyle>; children: ReactNode; size?: number }) {
  return <Text style={[s.display, { fontSize: size, lineHeight: size * 1.2, color: useInk() }, style]}>{children}</Text>;
}
export function Eyebrow({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[s.eyebrow, { color: useInk(true) }, style]}>{children}</Text>;
}

export function Box({ children, color = C.cream, style }: { children: ReactNode; color?: string; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.box, { backgroundColor: color }, style]}><CardText>{children}</CardText></View>;
}
export function Panel({ title, icon, children }: { title: string; icon?: ReactNode; children: ReactNode }) {
  return <View style={s.panel}>
    <View style={s.panelHead}>{typeof icon === 'string' ? <Text style={s.panelIcon}>{icon}</Text> : icon || null}<Text style={s.panelTitle}>{title}</Text></View>
    <View style={s.wrap}>{children}</View>
  </View>;
}
/** icon: a picture before the label, drawn in the label's colour (see chipicons.tsx) */
export function Chip({ label, on, onPress, color, face, shape, light, icon }: { label: string; on?: boolean; onPress: () => void; color?: string; face?: string; shape?: FaceShape; light?: boolean; icon?: (ink: string) => ReactNode }) {
  const ink = on || light ? '#fff' : C.ink;
  return <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!on }}
    style={({ pressed }) => [s.chip, face && shape ? { paddingVertical: 4, paddingLeft: 5, paddingRight: 16 } : icon ? { paddingLeft: 10, gap: 6 } : null, { backgroundColor: on ? C.ink : color || C.cream, borderColor: color && !light ? 'rgba(22,22,22,.18)' : 'rgba(22,22,22,.14)' }, pressed && { opacity: .8 }]}>
    {face && shape ? <Face shape={shape} color={face} size={34} /> : face ? <View style={[s.face, { backgroundColor: face }]} /> : null}
    {icon ? icon(ink) : null}
    <Text style={[s.chipText, { color: ink }]}>{label}</Text>
  </Pressable>;
}
export function Btn({ label, onPress, primary, style, small }: { label: string; onPress: () => void; primary?: boolean; style?: StyleProp<ViewStyle>; small?: boolean }) {
  return <Pressable onPress={onPress} accessibilityRole="button"
    style={({ pressed }) => [s.btn, small && s.btnSmall, { backgroundColor: primary ? C.ink : C.white }, pressed && { transform: [{ scale: .97 }] }, style]}>
    <Text style={[s.btnText, small && { fontSize: 14 }, { color: primary ? '#fff' : C.ink }]}>{label}</Text>
  </Pressable>;
}
/* Daddolo+ features in the free app: shown greyed out, with an unlock message on top that opens the paywall */
export function Locked({ locked, children, style }: { locked: boolean; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  if (!locked) return <View style={style}>{children}</View>;
  return <View style={style}>
    <View style={s.lockedInner} pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>{children}</View>
    <Pressable onPress={() => router.push('/plus')} style={s.lockCover} accessibilityRole="button" accessibilityLabel="Unlock with Daddolo+">
      <View style={s.lockPill}><Ionicons name="lock-closed" size={16} color="#fff" /><Text style={s.lockText}>Unlock with Daddolo+</Text></View>
    </Pressable>
  </View>;
}
export function Pills({ items, white }: { items: string[]; white?: boolean }) {
  return <View style={s.wrapTight}>{items.filter(Boolean).map((t, i) =>
    <View key={i} style={[s.pill, white && { backgroundColor: '#f1eadf' }]}><Text style={s.pillText}>{t}</Text></View>)}</View>;
}
export function Photo({ r, style, wide = true }: { r: Recipe; style?: StyleProp<ViewStyle>; wide?: boolean }) {
  const uri = localPhoto(r.id) || photoUrl(r, wide);
  // the photo gets its own rounded corners just inside the black frame, and the frame is filled with the same black,
  // so no light line shows between the photo and the frame (the old white fill peeked through at the clipped edge)
  const radius = Number(StyleSheet.flatten([s.photo, style])?.borderRadius) || 22;
  return <View style={[s.photo, style]}>
    {uri ? <Image source={{ uri }} style={[StyleSheet.absoluteFill, { borderRadius: Math.max(0, radius - LINE) }]} contentFit="cover" transition={150} accessibilityLabel={`Photo of ${r.title}`} />
      : <View style={[StyleSheet.absoluteFill, s.noPhoto]}><Text style={s.noPhotoText}>Photo coming soon</Text></View>}
  </View>;
}

export function useFavourite() {
  const app = useApp();
  return (r: Recipe) => {
    const res = app.toggleFav(r.id);
    if (res === 'limit') Alert.alert('Save more favourites with Daddolo+', `The free app keeps up to 5 favourites. Daddolo+ saves as many as you like.`,
      [{ text: 'Not now', style: 'cancel' }, { text: 'See Daddolo+', onPress: () => router.push('/plus') }]);
  };
}
export const shareRecipe = (r: Recipe) => Share.share({ message: `${r.title} on Daddolo: ${recipeUrl(r)}`, url: recipeUrl(r), title: r.title }).catch(() => {});

type IconName = keyof typeof Ionicons.glyphMap;
export const Icon = ({ name, size = 20, color = C.ink }: { name: IconName; size?: number; color?: string }) => <Ionicons name={name} size={size} color={color} />;
/** the round profile picture: the person's photo once accounts exist, a person outline until then */
export function Avatar({ size = 28, uri, color = C.ink, bg = 'transparent', line }: { size?: number; uri?: string | null; color?: string; bg?: string; line?: number }) {
  const box = { width: size, height: size, borderRadius: size / 2, borderWidth: line ?? (size > 40 ? LINE : 1.8), borderColor: color, backgroundColor: bg, overflow: 'hidden' as const, alignItems: 'center' as const, justifyContent: 'center' as const };
  return <View style={box}>
    {uri ? <Image source={{ uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" accessibilityLabel="Your profile picture" />
      : <Ionicons name="person" size={size * 0.56} color={color} style={{ marginTop: size * 0.16 }} />}
  </View>;
}
/** 🔍 next to a page title: opens Search ready to type */
export function SearchBtn() {
  return <Pressable onPress={() => router.push({ pathname: '/search', params: { focus: String(Date.now()) } })} accessibilityRole="button" accessibilityLabel="Search recipes" hitSlop={6}
    style={({ pressed }) => [s.round, { width: 44, height: 44, borderRadius: 22, backgroundColor: C.cream }, pressed && { transform: [{ scale: .94 }] }]}>
    <Ionicons name="search" size={20} color={C.ink} />
  </Pressable>;
}
export function RoundBtn({ icon, on, onPress, label }: { icon: IconName; on?: boolean; onPress: () => void; label: string }) {
  return <Pressable onPress={onPress} accessibilityLabel={label} accessibilityRole="button" hitSlop={6}
    style={({ pressed }) => [s.round, on && { backgroundColor: C.coral }, pressed && { transform: [{ scale: .92 }] }]}>
    <Ionicons name={icon} size={19} color={C.ink} />
  </Pressable>;
}

export function RecipeCard({ r, index = 0 }: { r: Recipe; index?: number }) {
  const { saved } = useApp();
  const fav = useFavourite();
  const bg = CARD_COLORS[index % CARD_COLORS.length];
  return <Pressable onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: r.id } })} accessibilityRole="link" accessibilityLabel={r.title}
    style={({ pressed }) => [s.card, { backgroundColor: bg }, pressed && { transform: [{ scale: .985 }] }]}><CardText>
    <View>
      <Photo r={r} />
      <View style={s.cardBtns}>
        <RoundBtn icon={saved.favs.includes(r.id) ? 'heart' : 'heart-outline'} on={saved.favs.includes(r.id)} onPress={() => fav(r)} label={`Save ${r.title} to favourites`} />
        <RoundBtn icon="share-outline" onPress={() => shareRecipe(r)} label={`Share ${r.title}`} />
      </View>
    </View>
    <Eyebrow style={{ marginTop: 10 }}>{[r.category, r.kitchen].filter(Boolean).join(' · ')}</Eyebrow>
    <H size={18} style={{ marginTop: 2 }}>{r.title}</H>
    <T numberOfLines={3} style={{ marginTop: 4 }}>{r.summary}</T>
    <View style={{ marginTop: 10 }}><Pills white={bg === C.cream} items={[fmtTime(r.time), `serves ${r.serves}`, r.kcal ? `≈ ${r.kcal} kcal` : '']} /></View>
  </CardText></Pressable>;
}

export const s = StyleSheet.create({
  body: { fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.ink },
  display: { fontFamily: F.display, color: C.ink, letterSpacing: -0.3 },
  eyebrow: { fontFamily: F.semi, fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', color: C.muted },
  box: { borderWidth: LINE, borderColor: C.ink, borderRadius: 30, padding: 18 },
  panel: { backgroundColor: C.panel, borderWidth: LINE, borderColor: C.ink, borderRadius: 24, padding: 12, paddingBottom: 14, marginTop: 12 },
  panelHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  panelIcon: { fontSize: 16 },
  panelTitle: { fontFamily: F.display, fontSize: 16, color: C.ink },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  wrapTight: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1.5, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14 },
  chipText: { fontFamily: F.semi, fontSize: 14 },
  face: { width: 22, height: 22, borderRadius: 11, marginLeft: -6 },
  btn: { borderWidth: LINE, borderColor: C.ink, borderRadius: 999, paddingVertical: 12, paddingHorizontal: 20, alignItems: 'center' },
  btnSmall: { paddingVertical: 8, paddingHorizontal: 14 },
  btnText: { fontFamily: F.semi, fontSize: 16 },
  pill: { backgroundColor: C.pill, borderRadius: 999, paddingVertical: 5, paddingHorizontal: 10 },
  pillText: { fontFamily: F.mono, fontSize: 12, color: '#2a2433' },
  photo: { borderWidth: LINE, borderColor: C.ink, borderRadius: 22, overflow: 'hidden', aspectRatio: 16 / 10, backgroundColor: C.ink },
  noPhoto: { alignItems: 'center', justifyContent: 'center', backgroundColor: C.cream },
  noPhotoText: { fontFamily: F.semi, fontSize: 13, color: C.muted },
  card: { borderWidth: LINE, borderColor: C.ink, borderRadius: 30, padding: 14, paddingBottom: 16 },
  cardBtns: { position: 'absolute', top: 10, right: 10, gap: 8 },
  lockedInner: { opacity: .38 },
  lockCover: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  lockPill: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.ink, borderRadius: 999, paddingVertical: 12, paddingHorizontal: 20, borderWidth: LINE, borderColor: C.ink },
  lockText: { fontFamily: F.semi, fontSize: 15, color: '#fff' },
  round: { width: 40, height: 40, borderRadius: 20, borderWidth: LINE, borderColor: C.ink, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
});
