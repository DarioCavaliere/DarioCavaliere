// Profile → "Notifications: when new recipes are added", with the lime pill slider
import { useEffect, useState } from 'react';
import { Alert, AppState, Linking, StyleSheet, Text, View } from 'react-native';
import { disableNotify, enableNotify, NOTIFY_SUPPORTED, notifyIsOn } from '@/lib/notify';
import { useApp } from '@/lib/store';
import { Icon, T } from './kit';
import { C, F, LINE } from './theme';
import { Toggle } from './toggle';

export function NotifyRow() {
  const { recipes } = useApp();
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  // read it again when coming back to the app, in case notifications were turned off in the iPhone's Settings
  useEffect(() => {
    notifyIsOn().then(setOn);
    const sub = AppState.addEventListener('change', s => { if (s === 'active') notifyIsOn().then(setOn); });
    return () => sub.remove();
  }, []);
  if (!NOTIFY_SUPPORTED) return null;
  const change = async (v: boolean) => {
    setBusy(true);
    if (!v) { await disableNotify(); setOn(false); setBusy(false); return; }
    const r = await enableNotify(recipes);
    setBusy(false);
    if (r === 'on') { setOn(true); return; }
    setOn(false);
    if (r === 'denied') Alert.alert('Notifications are off', 'Daddolo isn’t allowed to send notifications. You can allow them in Settings → Daddolo → Notifications.',
      [{ text: 'Not now', style: 'cancel' }, { text: 'Open Settings', onPress: () => Linking.openSettings() }]);
    else Alert.alert('Background App Refresh is off', 'Daddolo needs Background App Refresh to check for new recipes. You can turn it on in Settings → Daddolo.',
      [{ text: 'Not now', style: 'cancel' }, { text: 'Open Settings', onPress: () => Linking.openSettings() }]);
  };
  return <View style={st.row}>
    <View style={st.ic}><Icon name="notifications-outline" size={18} /></View>
    <View style={{ flex: 1 }}><Text style={st.t}>Notifications</Text><T style={{ fontSize: 13 }}>When new recipes are added</T></View>
    <Toggle on={on} onChange={change} disabled={busy} label="Notifications when new recipes are added" />
  </View>;
}
const st = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  ic: { width: 34, height: 34, borderRadius: 17, borderWidth: LINE, borderColor: C.ink, backgroundColor: C.pink, alignItems: 'center', justifyContent: 'center' },
  t: { fontFamily: F.display, fontSize: 14, color: C.ink },
});
