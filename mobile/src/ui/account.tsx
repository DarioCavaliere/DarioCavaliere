// Sign in with Apple / Google / an emailed link, and the signed-in account: picture, sign out, delete account
import * as AppleAuthentication from 'expo-apple-authentication';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { appleReady, authProblem, googleReady, sendEmailLink, type Provider } from '@/lib/auth';
import { useApp } from '@/lib/store';
import { Box, Btn, H, T } from './kit';
import { C, F, LINE } from './theme';

function GoogleG() {
  return <Svg width={20} height={20} viewBox="0 0 24 24" accessible={false}>
    <Path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z" />
    <Path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.6H2.1v2.8A11 11 0 0 0 12 23z" />
    <Path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.1a11 11 0 0 0 0 9.8z" />
    <Path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.2 9.1 5.4 12 5.4z" />
  </Svg>;
}

export function SignInBox() {
  const { signIn } = useApp();
  const [apple, setApple] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { appleReady().then(setApple).catch(() => {}); }, []);
  const go = async (kind: Provider) => {
    if (busy) return;
    setBusy(true);
    try { await signIn(kind); } catch (e) { Alert.alert('Couldn’t sign in', authProblem(e)); } finally { setBusy(false); }
  };
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState('');
  const sendLink = async () => {
    const e = email.trim();
    if (busy || !e) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) { Alert.alert('Check your email address', 'That email address doesn’t look right.'); return; }
    setBusy(true);
    try { await sendEmailLink(e); setSent(e); } catch (err) { Alert.alert('Couldn’t send the link', authProblem(err)); } finally { setBusy(false); }
  };
  return <Box color={C.lime} style={{ gap: 10 }}>
    <H size={18}>Sign in to Daddolo</H>
    <T>Keep your favourites, shopping list and ingredients on all your devices and on daddolo.com, and add your own profile picture.</T>
    {apple ? <AppleAuthentication.AppleAuthenticationButton buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
      buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK} cornerRadius={25} style={{ height: 50 }} onPress={() => go('apple')} /> : null}
    {googleReady ? <Pressable onPress={() => go('google')} style={({ pressed }) => [st.google, pressed && { transform: [{ scale: .98 }] }]} accessibilityRole="button" accessibilityLabel="Continue with Google">
      <GoogleG /><Text style={st.googleText}>Continue with Google</Text>
    </Pressable> : null}
    <Text style={st.or}>or with your email</Text>
    <View style={st.emailRow}>
      <TextInput value={email} onChangeText={t => { setEmail(t); setSent(''); }} placeholder="Your email address" placeholderTextColor="#6b6478"
        keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="emailAddress"
        returnKeyType="send" onSubmitEditing={sendLink} style={st.email} accessibilityLabel="Your email address" />
    </View>
    <Btn primary label="Email me a link" onPress={sendLink} />
    {sent ? <View style={st.sent} accessibilityLiveRegion="polite">
      <Text style={st.sentT}>Check your inbox: we sent a sign-in link to <Text style={{ fontFamily: F.semi }}>{sent}</Text>.</Text>
      <T style={{ fontSize: 13 }}>Open the email on this iPhone and tap the link. It opens daddolo.com for a moment and then comes back here, signed in.</T>
    </View> : null}
    {busy ? <ActivityIndicator color={C.ink} /> : null}
    <T style={{ fontSize: 12, opacity: .8 }}>Free, no password needed. By signing in you agree to our privacy policy. Without an account, everything stays on this phone.</T>
  </Box>;
}

/** pick a photo, crop it square, shrink it to 256 px, and keep it as a small JPEG */
async function pickPhoto(): Promise<string | null> {
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 1 });
  if (r.canceled || !r.assets[0]) return null;
  const img = await ImageManipulator.ImageManipulator.manipulate(r.assets[0].uri).resize({ width: 256, height: 256 }).renderAsync();
  const out = await img.saveAsync({ format: ImageManipulator.SaveFormat.JPEG, compress: 0.7, base64: true });
  return out.base64 ? `data:image/jpeg;base64,${out.base64}` : null;
}

export function AccountBox() {
  const { account, signOut, deleteAccount, setPhoto } = useApp();
  const [busy, setBusy] = useState(false);
  if (!account) return null;
  const run = async (f: () => Promise<unknown>, fail: string) => {
    setBusy(true);
    try { await f(); } catch (e: any) { Alert.alert('Something went wrong', e?.code === 'auth/requires-recent-login' ? authProblem(e) : fail); } finally { setBusy(false); }
  };
  const changePhoto = () => run(async () => { const p = await pickPhoto(); if (p) await setPhoto(p); }, 'Your picture couldn’t be saved. Please try again.');
  const confirmSignOut = () => Alert.alert('Sign out?', 'Your favourites and list stay on this phone, and in your account for next time.', [
    { text: 'Cancel', style: 'cancel' }, { text: 'Sign out', onPress: () => run(signOut, 'Please check your connection and try again.') }]);
  const confirmDelete = () => Alert.alert('Delete your account?', 'This deletes your Daddolo account and everything saved in it (favourites, list and picture), in the app and on daddolo.com. It can’t be undone. You’ll be asked to sign in once more to confirm.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: () => run(async () => { if (await deleteAccount()) Alert.alert('Account deleted', 'Your account and everything saved in it have been deleted.'); }, 'The account couldn’t be deleted right now. Please try again.') }]);
  return <Box color={C.cream} style={{ gap: 10 }}>
    <View style={st.signedRow}>
      <View style={{ flex: 1 }}>
        <Text style={st.signedT}>Signed in</Text>
        <T style={{ fontSize: 13 }}>Favourites, list and ingredients follow you to every device and to daddolo.com.</T>
      </View>
    </View>
    <Btn small label={account.photo ? 'Change picture' : 'Add a profile picture'} onPress={busy ? () => {} : changePhoto} />
    {account.photo ? <Btn small label="Remove picture" onPress={busy ? () => {} : () => run(() => setPhoto(null), 'Please try again.')} /> : null}
    <Btn small label="Sign out" onPress={busy ? () => {} : confirmSignOut} />
    <Pressable onPress={busy ? undefined : confirmDelete} accessibilityRole="button"><Text style={st.del}>Delete my account</Text></Pressable>
    {busy ? <ActivityIndicator color={C.ink} /> : null}
  </Box>;
}
const st = StyleSheet.create({
  or: { fontFamily: F.medium, fontSize: 13, color: C.ink, textAlign: 'center', marginTop: 2 },
  emailRow: { width: '100%' },
  email: { width: '100%', height: 50, borderRadius: 25, borderWidth: LINE, borderColor: C.ink, backgroundColor: '#fff', paddingHorizontal: 20, fontFamily: F.body, fontSize: 16, color: C.ink },
  sent: { backgroundColor: '#fff', borderRadius: 18, borderWidth: 2, borderColor: C.ink, padding: 12, gap: 4 },
  sentT: { fontFamily: F.body, fontSize: 14, color: C.ink },
  google: { height: 50, borderRadius: 25, backgroundColor: '#fff', borderWidth: LINE, borderColor: C.ink, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  googleText: { fontFamily: F.semi, fontSize: 16, color: '#1f1f1f' },
  signedRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  signedT: { fontFamily: F.display, fontSize: 16, color: C.ink, marginBottom: 2 },
  del: { fontFamily: F.semi, fontSize: 14, color: '#b3261e', textAlign: 'center', textDecorationLine: 'underline', marginTop: 4 },
});
