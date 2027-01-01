import { JetBrainsMono_400Regular } from '@expo-google-fonts/jetbrains-mono';
import { Modak_400Regular } from '@expo-google-fonts/modak';
import { Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold } from '@expo-google-fonts/poppins';
import { Unbounded_700Bold, Unbounded_800ExtraBold, useFonts } from '@expo-google-fonts/unbounded';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { Stack } from 'expo-router/stack';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import { NOTIFY_SUPPORTED } from '@/lib/notify';   // also defines the background check, so iOS can run it while the app is closed
import { AppProvider } from '@/lib/store';
import { ModeProvider, useMode } from '@/ui/mode';
import { AnimatedSplash } from '@/ui/splash';
import { WhatsNew } from '@/ui/whatsnew';
import { DishWidgetSync } from '@/widgets/sync';
import { C, F } from '@/ui/theme';

SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ duration: 150, fade: true });   // hands over to the animated splash, which looks identical
const SPLASH_MIN = 800;   // keep the still logo up at least this long (ms) before the hat starts bouncing
const started = Date.now();

/* tapping a "new recipe" notification opens that recipe (or the home screen, when several were added) */
function OpenFromNotification() {
  const last = Notifications.useLastNotificationResponse();
  useEffect(() => {
    if (!last || last.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    const id = last.notification.request.content.data?.id;
    if (typeof id === 'string' && id) router.push({ pathname: '/recipe/[id]', params: { id } });
    Notifications.clearLastNotificationResponse();
  }, [last]);
  return null;
}

export default function RootLayout() {
  return <ModeProvider><Root /></ModeProvider>;
}
function Root() {
  const [fontsLoaded, fontError] = useFonts({ Unbounded_700Bold, Unbounded_800ExtraBold, Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, JetBrainsMono_400Regular, Modak_400Regular });
  const { dark, ready } = useMode();
  // the native launch screen can only follow the iPhone's light/dark setting, so the animated splash does too (no colour jump);
  // Home then fades in underneath in the app's own colours
  const systemDark = useColorScheme() === 'dark';
  const go = (fontsLoaded || !!fontError) && ready;
  const [anim, setAnim] = useState<'wait' | 'play' | 'done'>('wait');
  // the animated splash is drawn: drop the native one and start bouncing once the minimum time is up
  const shown = useCallback(() => {
    setTimeout(() => { SplashScreen.hideAsync().catch(() => {}).finally(() => setAnim('play')); }, Math.max(0, SPLASH_MIN - (Date.now() - started)));
  }, []);
  const done = useCallback(() => setAnim('done'), []);
  if (!go) return null;
  return (
    <AppProvider>
      <StatusBar style={dark ? 'light' : 'dark'} />
      {/* key: switching light/dark redraws every screen with the new colours */}
      <Stack key={dark ? 'dark' : 'light'} screenOptions={{ headerStyle: { backgroundColor: C.bg }, headerShadowVisible: false, headerTintColor: C.onBg,
        headerTitleStyle: { fontFamily: F.display, fontSize: 16 }, contentStyle: { backgroundColor: C.bg }, headerBackButtonDisplayMode: 'minimal' }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="recipe/[id]" options={{ title: '' }} />
        <Stack.Screen name="plus" options={{ presentation: 'modal', title: 'Daddolo+' }} />
        <Stack.Screen name="pick" options={{ presentation: 'modal', title: 'Choose a recipe' }} />
        <Stack.Screen name="kitchen" options={{ title: 'Your kitchen' }} />
        <Stack.Screen name="search" options={{ title: 'Search' }} />
        <Stack.Screen name="guides" options={{ title: 'Guides' }} />
        <Stack.Screen name="market" options={{ presentation: 'fullScreenModal', headerShown: false }} />
        <Stack.Screen name="email-signin" options={{ title: 'Sign in' }} />
        <Stack.Screen name="family" options={{ presentation: 'modal', title: 'Family shopping list' }} />
      </Stack>
      {NOTIFY_SUPPORTED ? <OpenFromNotification /> : null}
      {anim === 'done' ? <WhatsNew /> : null}
      <DishWidgetSync />
      {anim !== 'done' ? <AnimatedSplash dark={systemDark} start={anim === 'play'} onShown={shown} onDone={done} /> : null}
    </AppProvider>
  );
}
