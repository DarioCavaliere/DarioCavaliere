import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FREE_FAVS, useApp } from '@/lib/store';
import { Box, Btn, H, RecipeCard, T } from '@/ui/kit';
import { C, WIDE } from '@/ui/theme';

export default function Saved() {
  const insets = useSafeAreaInsets();
  const { saved, byId, plus } = useApp();
  const list = saved.favs.map(id => byId.get(id)).filter(r => !!r);
  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ ...WIDE, padding: 16, paddingTop: insets.top + 12, paddingBottom: 40 }}>
      <H size={26}>Favourites</H>
      {!plus ? <Box color={C.pink} style={{ marginTop: 14, gap: 8 }}>
        <T>{saved.favs.length} of {FREE_FAVS} favourites saved. Daddolo+ saves as many as you like.</T>
        <Btn small label="See Daddolo+" onPress={() => router.push('/plus')} />
      </Box> : null}
      <View style={{ marginTop: 16 }}>
        {list.length ? list.map((r, i) => <View key={r.id} style={{ marginBottom: 14 }}><RecipeCard r={r} index={i} /></View>)
          : <Box><T>Tap the heart on any recipe to keep it here.</T></Box>}
      </View>
    </ScrollView>
  );
}
