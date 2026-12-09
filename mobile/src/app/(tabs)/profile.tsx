// Profile (the last button in the pill): offline recipes, the family list and the website's pages.
// The round picture shows a person outline until accounts arrive; then it will show the person's own photo.
import Constants from 'expo-constants';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PLUS_LIVE } from '@/lib/launch';
import { SITE } from '@/lib/recipes';
import { useApp } from '@/lib/store';
import { Avatar, Box, H, Icon, T } from '@/ui/kit';
import { OfflineSwitch } from '@/ui/offline';
import { usePillSpace } from '@/ui/pillbar';
import { C, F, LINE, WIDE } from '@/ui/theme';

function Row({ icon, label, note, onPress }: { icon: React.ComponentProps<typeof Icon>['name']; label: string; note?: string; onPress: () => void }) {
  return <Pressable onPress={onPress} style={st.row} accessibilityRole="button">
    <View style={st.ic}><Icon name={icon} size={18} /></View>
    <View style={{ flex: 1 }}><Text style={st.t}>{label}</Text>{note ? <T style={{ fontSize: 13 }}>{note}</T> : null}</View>
    <Icon name="chevron-forward" size={18} />
  </Pressable>;
}

export default function Profile() {
  const { family, plus, storePlus } = useApp();
  const insets = useSafeAreaInsets();
  const pill = usePillSpace();
  const open = (path: string) => WebBrowser.openBrowserAsync(SITE + path);
  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ ...WIDE, padding: 16, paddingTop: insets.top + 12, paddingBottom: pill, gap: 14 }}>
      <View style={st.head}>
        <Avatar size={56} color={C.onBg} />
        <View style={{ flex: 1 }}><H size={26}>Profile</H><T style={{ fontSize: 13 }}>Your favourites, list and planner are saved on this phone.</T></View>
      </View>
      {PLUS_LIVE ? <Box color={plus ? C.lime : C.orange}>
        <Row icon="sparkles-outline" label={storePlus ? 'You have Daddolo+ ✓' : 'Daddolo+'} note={storePlus ? 'Manage your subscription' : 'No ads, the meal planner, offline recipes and more'} onPress={() => router.push('/plus')} />
      </Box> : null}
      <Box color={C.cream} style={{ gap: 12 }}>
        <H size={18}>On this phone</H>
        <OfflineSwitch />
      </Box>
      <Box color={C.cream} style={{ gap: 4 }}>
        <Row icon="people-outline" label="Family shopping list" note={family ? `Shared · code ${family.code.slice(0, 4)}-${family.code.slice(4)}` : 'Share one list with the people you shop with'} onPress={() => router.push('/family')} />
      </Box>
      <Box color={C.cream} style={{ gap: 4 }}>
        <Row icon="information-circle-outline" label="About Daddolo" onPress={() => open('/about/')} />
        <Row icon="mail-outline" label="Contact us" onPress={() => open('/contact/')} />
        <Row icon="shield-checkmark-outline" label="Privacy policy" onPress={() => open('/privacy/')} />
        <Row icon="document-text-outline" label="Terms of use" onPress={() => open('/terms/')} />
      </Box>
      <T style={{ textAlign: 'center', fontSize: 12, opacity: .7 }}>Daddolo {Constants.expoConfig?.version ?? ''} · daddolo.com</T>
    </ScrollView>
  );
}
const st = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  ic: { width: 34, height: 34, borderRadius: 17, borderWidth: LINE, borderColor: C.ink, backgroundColor: C.pink, alignItems: 'center', justifyContent: 'center' },
  t: { fontFamily: F.display, fontSize: 14, color: C.ink },
});
