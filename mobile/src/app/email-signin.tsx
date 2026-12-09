// Opened by the link in the sign-in email (daddolo.com hands it over as daddolo://email-signin?link=…): finishes signing in.
// If the link is opened on a phone that didn't ask for it, the person types the email address it was sent to.
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { authProblem, emailAskedFor, isEmailLink } from '@/lib/auth';
import { useApp } from '@/lib/store';
import { Box, Btn, H, T } from '@/ui/kit';
import { C, F, LINE, WIDE } from '@/ui/theme';

export default function EmailSignIn() {
  const { link } = useLocalSearchParams<{ link?: string }>();
  const { finishEmail } = useApp();
  const [state, setState] = useState<'working' | 'ask' | 'done' | 'error'>('working');
  const [msg, setMsg] = useState('');
  const [email, setEmail] = useState('');
  const started = useRef(false);

  const finish = async (address: string) => {
    setState('working');
    try { await finishEmail(String(link), address); setState('done'); setTimeout(() => router.replace('/profile'), 1200); }
    catch (e) { setMsg(authProblem(e)); setState('error'); }
  };
  useEffect(() => {
    if (started.current) return; started.current = true;
    (async () => {
      if (!link || !isEmailLink(String(link))) { setMsg('This sign-in link isn’t complete. Please ask for a new one in Profile.'); setState('error'); return; }
      const asked = await emailAskedFor();
      if (asked) finish(asked); else setState('ask');
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [link]);

  return <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ ...WIDE, padding: 16, paddingTop: 24 }}>
    <Box color={C.lime} style={{ gap: 12 }}>
      {state === 'working' ? <><H size={20}>Signing you in…</H><ActivityIndicator color={C.ink} /></> : null}
      {state === 'done' ? <><H size={20}>You’re signed in</H><T>Welcome to Daddolo! Your favourites and list now follow you everywhere.</T></> : null}
      {state === 'ask' ? <>
        <H size={20}>Confirm your email</H>
        <T>To finish signing in, type the email address the link was sent to.</T>
        <View style={{ width: '100%' }}>
          <TextInput value={email} onChangeText={setEmail} placeholder="Your email address" placeholderTextColor="#6b6478" keyboardType="email-address"
            autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="emailAddress" returnKeyType="go"
            onSubmitEditing={() => email.trim() && finish(email)} style={st.email} accessibilityLabel="Your email address" />
        </View>
        <Btn primary label="Sign in" onPress={() => email.trim() && finish(email)} />
      </> : null}
      {state === 'error' ? <><H size={20}>Couldn’t sign in</H><T>{msg}</T><Btn label="Go to Profile" onPress={() => router.replace('/profile')} /></> : null}
    </Box>
  </ScrollView>;
}
const st = StyleSheet.create({
  email: { width: '100%', height: 50, borderRadius: 25, borderWidth: LINE, borderColor: C.ink, backgroundColor: '#fff', paddingHorizontal: 20, fontFamily: F.body, fontSize: 16, color: C.ink },
});
