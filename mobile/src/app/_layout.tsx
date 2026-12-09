import { JetBrainsMono_400Regular } from '@expo-google-fonts/jetbrains-mono';
import { Modak_400Regular } from '@expo-google-fonts/modak';
import { Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold } from '@expo-google-fonts/poppins';
import { Unbounded_700Bold, Unbounded_800ExtraBold, useFonts } from '@expo-google-fonts/unbounded';
import { Stack } from 'expo-router/stack';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppProvider } from '@/lib/store';
import { C, F } from '@/ui/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Unbounded_700Bold, Unbounded_800ExtraBold, Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, JetBrainsMono_400Regular, Modak_400Regular });
  useEffect(() => { if (fontsLoaded || fontError) SplashScreen.hideAsync(); }, [fontsLoaded, fontError]);
  if (!fontsLoaded && !fontError) return null;
  return (
    <AppProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerStyle: { backgroundColor: C.bg }, headerShadowVisible: false, headerTintColor: C.ink,
        headerTitleStyle: { fontFamily: F.display, fontSize: 16 }, contentStyle: { backgroundColor: C.bg }, headerBackButtonDisplayMode: 'minimal' }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="recipe/[id]" options={{ title: '' }} />
        <Stack.Screen name="plus" options={{ presentation: 'modal', title: 'Daddolo+' }} />
        <Stack.Screen name="pick" options={{ presentation: 'modal', title: 'Choose a recipe' }} />
        <Stack.Screen name="kitchen" options={{ title: 'Your kitchen' }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        <Stack.Screen name="family" options={{ presentation: 'modal', title: 'Family shopping list' }} />
      </Stack>
    </AppProvider>
  );
}
