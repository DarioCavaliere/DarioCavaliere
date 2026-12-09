// Family shopping list: start one, invite people with its code, or join with a code
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Share, StyleSheet, Text, TextInput } from 'react-native';
import { CODE_LEN, cleanCode, showCode } from '@/lib/family';
import { PLUS_LIVE } from '@/lib/launch';
import { useApp } from '@/lib/store';
import { Box, Btn, H, Icon, T } from '@/ui/kit';
import { C, F, LINE, WIDE } from '@/ui/theme';

const TROUBLE = 'Family lists aren’t available right now. Please check your connection and try again.';

export default function Family() {
  const { family, familyStart, familyJoin, familyLeave, plus } = useApp();
  const params = useLocalSearchParams<{ code?: string }>();
  const [code, setCode] = useState(cleanCode(params.code || '').slice(0, CODE_LEN));
  const [busy, setBusy] = useState(false);
  const run = async (f: () => Promise<void>, fail: (e: any) => string) => {
    setBusy(true);
    try { await f(); } catch (e) { Alert.alert('Something went wrong', fail(e)); } finally { setBusy(false); }
  };
  const start = () => {
    // once Daddolo+ is switched on, starting a family list is a Plus feature; joining one stays free
    if (PLUS_LIVE && !plus) { router.push('/plus'); return; }
    run(familyStart, () => TROUBLE);
  };
  const join = () => code.length === CODE_LEN
    ? run(() => familyJoin(code), e => e?.message === 'not-found' ? 'We couldn’t find a family list with that code. Please check it and try again.' : TROUBLE)
    : Alert.alert('Check the code', `Family codes have ${CODE_LEN} letters and numbers, like ABCD-2345.`);
  const invite = () => family && Share.share({ message: `Join our shopping list on Daddolo! Open the Daddolo app, go to Shopping list › Share with family, and enter this code:\n\n${showCode(family.code)}` }).catch(() => {});
  const leave = () => Alert.alert('Leave the family list?', 'You’ll keep a copy of the list on this phone. The others keep the shared list.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Leave', style: 'destructive', onPress: () => run(familyLeave, () => TROUBLE) },
  ]);

  if (family) return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ ...WIDE, padding: 16, paddingBottom: 48, gap: 14 }}>
      <Box color={C.lime} style={{ alignItems: 'center', gap: 8 }}>
        <Icon name="people" size={30} />
        <H size={20} style={{ textAlign: 'center' }}>Your list is shared</H>
        <T style={{ textAlign: 'center' }}>Everyone with this code sees the same shopping list and can add, tick and remove things.</T>
        <Text style={st.code} selectable accessibilityLabel={`Family code ${family.code.split('').join(' ')}`}>{showCode(family.code)}</Text>
        <T style={{ fontSize: 13 }}>{family.state === 'offline' ? 'Can’t reach the family list right now' : family.members === 1 ? 'Only you so far' : `${family.members} people`}</T>
        <Btn primary label="Invite someone" onPress={invite} style={{ alignSelf: 'stretch', marginTop: 6 }} />
      </Box>
      <Btn label="Leave the family list" onPress={busy ? () => {} : leave} />
      {busy ? <ActivityIndicator color={C.ink} /> : null}
    </ScrollView>
  );

  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ ...WIDE, padding: 16, paddingBottom: 48, gap: 14 }} keyboardShouldPersistTaps="handled">
      <Box color={C.pink} style={{ gap: 10 }}>
        <H size={20}>Shop together</H>
        <T>Share one shopping list with the people you live with. When someone ticks off the milk, it’s ticked on everyone’s phone.</T>
        <T style={{ fontSize: 13 }}>No account needed. Everyone just needs the Daddolo app.</T>
        <Btn primary label="Start a family list" onPress={busy ? () => {} : start} />
      </Box>
      <Box color={C.cream} style={{ gap: 10 }}>
        <H size={18}>Got a code?</H>
        <T>Enter the code someone sent you to join their list. What’s on your list now will be added to it.</T>
        <TextInput value={code.length > 4 ? showCode(code) : code} onChangeText={t => setCode(cleanCode(t).slice(0, CODE_LEN))} placeholder="ABCD-2345"
          placeholderTextColor="#8a8197" autoCapitalize="characters" autoCorrect={false} style={st.input} onSubmitEditing={join} returnKeyType="go" accessibilityLabel="Family code" />
        <Btn label="Join the list" onPress={busy ? () => {} : join} />
      </Box>
      {busy ? <ActivityIndicator color={C.ink} /> : null}
    </ScrollView>
  );
}
const st = StyleSheet.create({
  code: { fontFamily: F.mono, fontSize: 30, letterSpacing: 3, color: C.ink, backgroundColor: '#fff', borderWidth: LINE, borderColor: C.ink, borderRadius: 18, paddingVertical: 10, paddingHorizontal: 18, marginTop: 6, overflow: 'hidden' },
  input: { backgroundColor: '#fff', borderWidth: LINE, borderColor: C.ink, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 12, fontFamily: F.mono, fontSize: 20, letterSpacing: 2, color: C.ink, textAlign: 'center' },
});
