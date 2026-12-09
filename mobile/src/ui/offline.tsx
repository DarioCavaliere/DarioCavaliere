// The offline recipes switch: saves every recipe and photo on the phone
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { downloadAll, removeAll } from '@/lib/offline';
import { useApp } from '@/lib/store';
import { T } from './kit';
import { C, F } from './theme';
import { Toggle } from './toggle';

export function OfflineSwitch() {
  const app = useApp();
  const [dl, setDl] = useState<{ done: number; total: number } | null>(null);
  const toggle = async (on: boolean) => {
    app.setOffline(on);
    if (!on) { removeAll(); return; }
    setDl({ done: 0, total: 1 });
    await downloadAll(app.recipes, (done, total) => setDl({ done, total }));
    setDl(null);
  };
  return <>
    <View style={st.row}>
      <View style={{ flex: 1 }}><Text style={st.t}>Offline recipes</Text><T style={{ fontSize: 13 }}>Saves all recipes and photos on this phone (about 25 MB), so you can cook without internet.</T></View>
      <Toggle on={app.saved.offline} onChange={toggle} disabled={!!dl} label="Offline recipes" />
    </View>
    {dl ? <View style={st.row}><ActivityIndicator color={C.ink} /><T>Downloading photos… {dl.done} of {dl.total}</T></View> : null}
  </>;
}
const st = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  t: { fontFamily: F.display, fontSize: 14, color: C.ink, marginBottom: 2 },
});
