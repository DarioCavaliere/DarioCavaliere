import { router } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useApp } from '@/lib/store';
import { Box, Btn, H, T } from './kit';
import { C } from './theme';

/** shown instead of recipes while they load, or when there's no connection */
export function RecipesGate({ children }: { children: React.ReactNode }) {
  const { status, recipes, retry, plus } = useApp();
  if (recipes.length) return <>
    {status === 'offline' ? <Box color={C.cream} style={{ marginTop: 16, gap: 8 }}>
      <T>Can’t reach daddolo.com right now, so photos may be missing.</T>
      <Btn label="Try again" onPress={retry} />
    </Box> : null}
    {children}
  </>;
  if (status === 'loading') return <View style={{ padding: 40, alignItems: 'center' }}><ActivityIndicator color={C.ink} size="large" /></View>;
  return <Box color={C.cream} style={{ marginTop: 16, gap: 10 }}>
    <H size={20}>You’re offline</H>
    <T>Connect to the internet to load the recipes.</T>
    {!plus ? <T>With Daddolo+ you can keep every recipe and photo on your phone and cook without a connection.</T> : <T>Turn on offline recipes in Profile to keep them on your phone next time.</T>}
    <Btn primary label="Try again" onPress={retry} />
    {!plus ? <Btn label="See Daddolo+" onPress={() => router.push('/plus')} /> : <Btn label="Profile" onPress={() => router.navigate('/profile')} />}
  </Box>;
}
