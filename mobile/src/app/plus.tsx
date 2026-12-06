import { Image } from 'expo-image';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { downloadAll, removeAll } from '@/lib/offline';
import { buy, getPackages, PRICES, restore, storeReady } from '@/lib/purchases';
import { SITE } from '@/lib/recipes';
import { useApp } from '@/lib/store';
import { Box, Btn, H, Icon, T } from '@/ui/kit';
import { C, F, LINE, WIDE } from '@/ui/theme';

const FEATURES: [React.ComponentProps<typeof Icon>['name'], string, string][] = [
  ['ban-outline', 'No ads', 'Just recipes, nothing in the way.'],
  ['cloud-download-outline', 'Offline recipes', 'Keep every recipe and photo on your phone and cook without internet.'],
  ['calendar-outline', 'Weekly meal planner', 'Plan each day, then add the whole week to your shopping list.'],
  ['heart-outline', 'Unlimited favourites', 'The free app keeps 5. Save as many as you like.'],
  ['people-outline', 'Shopping list for the family', 'Share the list with the people you shop with.'],
  ['basket-outline', 'What’s in your kitchen?', 'Type the ingredients you have and see what you can cook.'],
  ['time-outline', 'Time & calories', 'Filter by how long a dish takes and calories per serving.'],
];

export default function Plus() {
  const app = useApp();
  const [pkgs, setPkgs] = useState<Awaited<ReturnType<typeof getPackages>>>({});
  const [plan, setPlan] = useState<'yearly' | 'monthly'>('yearly');
  const [busy, setBusy] = useState(false);
  const [dl, setDl] = useState<{ done: number; total: number } | null>(null);
  useEffect(() => { getPackages().then(setPkgs); }, []);

  const price = { monthly: pkgs.monthly?.product.priceString || PRICES.monthly, yearly: pkgs.yearly?.product.priceString || PRICES.yearly };
  const subscribe = async () => {
    const pkg = pkgs[plan];
    if (!storeReady || !pkg) {
      if (__DEV__) { app.setPreviewPlus(true); Alert.alert('Preview mode', 'No store is connected yet, so Daddolo+ is switched on only on this test build.'); return; }
      Alert.alert('Not available yet', 'Daddolo+ will be available soon.'); return;
    }
    setBusy(true);
    try { if (await buy(pkg)) { app.setStorePlus(true); Alert.alert('Welcome to Daddolo+', 'Thank you! Everything is unlocked.'); } }
    catch { Alert.alert('The purchase didn’t go through', 'Nothing was charged. Please try again.'); }
    finally { setBusy(false); }
  };
  const doRestore = async () => {
    setBusy(true);
    try { const ok = await restore(); app.setStorePlus(ok); Alert.alert(ok ? 'Daddolo+ restored' : 'No subscription found', ok ? 'Everything is unlocked again.' : 'We couldn’t find a Daddolo+ subscription for this account.'); }
    catch { Alert.alert('Couldn’t restore', 'Please check your connection and try again.'); }
    finally { setBusy(false); }
  };
  const toggleOffline = async (on: boolean) => {
    app.setOffline(on);
    if (!on) { removeAll(); return; }
    setDl({ done: 0, total: 1 });
    await downloadAll(app.recipes, (done, total) => setDl({ done, total }));
    setDl(null);
  };
  const open = (path: string) => WebBrowser.openBrowserAsync(SITE + path);
  const manage = () => WebBrowser.openBrowserAsync(Platform.OS === 'ios' ? 'https://apps.apple.com/account/subscriptions' : 'https://play.google.com/store/account/subscriptions');

  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ ...WIDE, padding: 16, paddingBottom: 48 }}>
      <Box color={C.orange} style={{ borderRadius: 36, alignItems: 'center' }}>
        <Image source={require('@/assets/images/logo-plus.png')} style={st.logo} contentFit="contain" accessibilityLabel="Daddolo+" />
        <T style={{ textAlign: 'center' }}>More from your kitchen. The website and the app stay free; Plus adds:</T>
      </Box>
      <Box color={C.cream} style={{ marginTop: 14, gap: 14 }}>
        {FEATURES.map(([icon, title, text]) => <View key={title} style={st.feat}>
          <View style={st.featIc}><Icon name={icon} size={20} /></View>
          <View style={{ flex: 1 }}><Text style={st.featT}>{title}</Text><T style={{ fontSize: 14 }}>{text}</T></View>
        </View>)}
      </Box>

      {app.plus ? <Box color={C.lime} style={{ marginTop: 14, gap: 12 }}>
        <H size={18}>You have Daddolo+ ✓</H>
        <View style={st.switchRow}>
          <View style={{ flex: 1 }}><Text style={st.featT}>Offline recipes</Text><T style={{ fontSize: 13 }}>Saves all recipes and photos on this phone (about 25 MB).</T></View>
          <Switch value={app.saved.offline} onValueChange={toggleOffline} disabled={!!dl} />
        </View>
        {dl ? <View style={st.switchRow}><ActivityIndicator color={C.ink} /><T>Downloading photos… {dl.done} of {dl.total}</T></View> : null}
        {app.storePlus ? <Btn label="Manage subscription" onPress={manage} /> : null}
        {__DEV__ && !app.storePlus ? <Btn small label="Turn off preview" onPress={() => app.setPreviewPlus(false)} /> : null}
      </Box> : <>
        <View style={{ gap: 10, marginTop: 14 }}>
          {(['yearly', 'monthly'] as const).map(k => <Pressable key={k} onPress={() => setPlan(k)} accessibilityRole="radio" accessibilityState={{ checked: plan === k }}
            style={[st.plan, plan === k && { backgroundColor: C.lime }]}>
            <View style={[st.radio, plan === k && { backgroundColor: C.ink }]} />
            <View style={{ flex: 1 }}>
              <Text style={st.planT}>{k === 'yearly' ? 'Yearly' : 'Monthly'}</Text>
              <T style={{ fontSize: 13 }}>{k === 'yearly' ? `${price.yearly} a year · save 37%` : `${price.monthly} a month`}</T>
            </View>
            {k === 'yearly' ? <View style={st.badge}><Text style={st.badgeT}>Best value</Text></View> : null}
          </Pressable>)}
        </View>
        <Btn primary style={{ marginTop: 14 }} label={busy ? 'Please wait…' : `Get Daddolo+ · ${plan === 'yearly' ? price.yearly + ' / year' : price.monthly + ' / month'}`} onPress={busy ? () => {} : subscribe} />
        <Pressable onPress={doRestore} style={{ marginTop: 12 }}><Text style={st.link}>Restore purchases</Text></Pressable>
        <T style={st.legal}>Payment is charged to your {Platform.OS === 'ios' ? 'Apple ID' : 'Google Play'} account. The subscription renews automatically at the same price unless you cancel at least 24 hours before the end of the current period. You can cancel any time in your {Platform.OS === 'ios' ? 'App Store' : 'Google Play'} settings.</T>
      </>}
      <View style={st.links}>
        <Pressable onPress={() => open('/terms/')}><Text style={st.link}>Terms</Text></Pressable>
        <Pressable onPress={() => open('/privacy/')}><Text style={st.link}>Privacy</Text></Pressable>
      </View>
    </ScrollView>
  );
}
const st = StyleSheet.create({
  logo: { width: '86%', aspectRatio: 1871 / 650, marginBottom: 10 },
  feat: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  featIc: { width: 38, height: 38, borderRadius: 19, borderWidth: LINE, borderColor: C.ink, backgroundColor: C.pink, alignItems: 'center', justifyContent: 'center' },
  featT: { fontFamily: F.display, fontSize: 14, color: C.ink, marginBottom: 2 },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: LINE, borderColor: C.ink, borderRadius: 24, backgroundColor: C.cream, padding: 14 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: LINE, borderColor: C.ink },
  planT: { fontFamily: F.display, fontSize: 16, color: C.ink },
  badge: { backgroundColor: C.coral, borderRadius: 999, borderWidth: 2, borderColor: C.ink, paddingVertical: 3, paddingHorizontal: 8 },
  badgeT: { fontFamily: F.semi, fontSize: 11, color: C.ink },
  link: { fontFamily: F.semi, fontSize: 14, color: C.ink, textDecorationLine: 'underline', textAlign: 'center' },
  legal: { fontSize: 12, lineHeight: 17, marginTop: 14, opacity: .85, textAlign: 'center' },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 24, marginTop: 16 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
