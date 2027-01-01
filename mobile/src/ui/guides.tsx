// Cooking guides, in the same style as daddolo.com: a light blue box, a cream list, a coloured round icon per guide
// and a "Read the guide" pill in the guide's own colour. The guides open on daddolo.com, in a sheet inside the app.
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { guideUrl, type Guide, type Recipe } from '@/lib/recipes';
import { Box, Icon } from './kit';
import { C, F, LINE } from './theme';

const BTN: Record<string, string> = { white: C.cream, lime: C.lime, coral: C.coral };
export const openGuide = (g: { url: string }) => WebBrowser.openBrowserAsync(guideUrl(g)).catch(() => {});

export function GuideIcon({ color, size = 44 }: { color: string; size?: number }) {
  return <View style={[st.ic, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}><Icon name="book-outline" size={size * .45} /></View>;
}
function ReadBtn({ color, onPress, label }: { color: string; onPress: () => void; label: string }) {
  return <Pressable onPress={onPress} accessibilityRole="link" accessibilityLabel={label}
    style={({ pressed }) => [st.btn, { backgroundColor: BTN[color] || C.cream }, pressed && { transform: [{ scale: .97 }] }]}>
    <Text style={st.btnT}>Read the guide</Text><Icon name="arrow-forward" size={17} />
  </Pressable>;
}

/** Home: the "Cooking guides" box, after "What's in your kitchen?" */
export function GuidesHome({ guides }: { guides: Guide[] }) {
  if (!guides.length) return null;
  return <Box color={C.sky} style={{ marginTop: 16, borderRadius: 36 }}>
    <View style={st.head}><Icon name="book-outline" /><Text style={st.title}>Cooking guides</Text></View>
    <Text style={st.body}>The techniques behind the recipes, explained step by step.</Text>
    <View style={st.list}>
      {guides.map((g, i) => <Pressable key={g.url} onPress={() => openGuide(g)} accessibilityRole="link" accessibilityLabel={`${g.ask} ${g.title}`}
        style={({ pressed }) => [st.row, i > 0 && st.rowLine, pressed && { opacity: .6 }]}>
        <GuideIcon color={g.icon} size={40} />
        <View style={{ flex: 1 }}>
          <Text style={st.ask}>{g.ask}</Text>
          <Text style={st.rowT}>{g.title}</Text>
        </View>
        <Icon name="arrow-forward" size={18} />
      </Pressable>)}
    </View>
    <Pressable onPress={() => router.push('/guides')} accessibilityRole="button"
      style={({ pressed }) => [st.all, pressed && { transform: [{ scale: .97 }] }]}>
      <Text style={st.allT}>All guides</Text>
    </Pressable>
  </Box>;
}

/** the Guides screen: one cream card per guide */
export function GuideCard({ g }: { g: Guide }) {
  return <Pressable onPress={() => openGuide(g)} accessibilityRole="link" accessibilityLabel={`${g.ask} ${g.title}. Read the guide`}
    style={({ pressed }) => [st.card, pressed && { opacity: .85 }]}>
    <GuideIcon color={g.icon} />
    <Text style={[st.ask, { marginTop: 12 }]}>{g.ask}</Text>
    <Text style={st.cardT}>{g.title}</Text>
    {g.description ? <Text style={st.desc}>{g.description}</Text> : null}
    <View pointerEvents="none" style={{ marginTop: 14, alignSelf: 'flex-start' }}><ReadBtn color={g.btn} onPress={() => openGuide(g)} label="Read the guide" /></View>
  </Pressable>;
}

/** recipe screen: the box under the ingredients, for a recipe that belongs to a guide */
export function GuideBox({ r }: { r: Recipe }) {
  const g = r.guide;
  if (!g) return null;
  const title = g.full || g.title.charAt(0).toUpperCase() + g.title.slice(1);
  return <Box color={C.sky} style={{ marginTop: 16, borderRadius: 36 }}>
    <View style={st.ey}><Icon name="book-outline" size={16} /><Text style={st.eyT}>Daddolo guide</Text></View>
    <Text style={st.q}>{g.ask || 'Making it yourself?'}</Text>
    <Text style={st.gt}>{title}</Text>
    <View style={{ marginTop: 14, alignSelf: 'flex-start' }}><ReadBtn color={g.btn || 'white'} onPress={() => openGuide(g)} label={`Read the guide: ${title}`} /></View>
  </Box>;
}

const st = StyleSheet.create({
  ic: { borderWidth: LINE, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  title: { fontFamily: F.display, fontSize: 16, color: C.ink },
  body: { fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.ink },
  list: { backgroundColor: C.cream, borderWidth: LINE, borderColor: C.ink, borderRadius: 24, paddingHorizontal: 14, marginTop: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  rowLine: { borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: C.lilac },
  ask: { fontFamily: F.body, fontSize: 13, color: '#1f1a33' },
  rowT: { fontFamily: F.display, fontSize: 15, lineHeight: 19, color: C.ink },
  all: { alignSelf: 'center', marginTop: 14, backgroundColor: C.ink, borderRadius: 999, paddingHorizontal: 24, paddingVertical: 12 },
  allT: { fontFamily: F.semi, fontSize: 15, color: '#fff' },
  card: { backgroundColor: C.cream, borderWidth: LINE, borderColor: C.ink, borderRadius: 30, padding: 20, marginTop: 14 },
  cardT: { fontFamily: F.display, fontSize: 19, lineHeight: 24, color: C.ink, marginTop: 2 },
  desc: { fontFamily: F.body, fontSize: 14, lineHeight: 21, color: C.ink, marginTop: 8 },
  btn: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: LINE, borderColor: C.ink, borderRadius: 999, paddingHorizontal: 18, minHeight: 46 },
  btnT: { fontFamily: F.semi, fontSize: 15, color: C.ink },
  ey: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  eyT: { fontFamily: F.semi, fontSize: 11.5, letterSpacing: 2.2, textTransform: 'uppercase', color: '#1f1a33' },
  q: { fontFamily: F.display, fontSize: 20, lineHeight: 25, color: C.ink },
  gt: { fontFamily: F.body, fontSize: 15, color: C.ink, marginTop: 4 },
});
