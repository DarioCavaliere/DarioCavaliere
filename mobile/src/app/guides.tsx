// All the cooking guides, like daddolo.com/guides: a light blue box with a cream card per guide
import { ScrollView, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { guideList } from '@/lib/recipes';
import { useApp } from '@/lib/store';
import { Box, Eyebrow, H, T } from '@/ui/kit';
import { GuideCard } from '@/ui/guides';
import { C, WIDE } from '@/ui/theme';

export default function Guides() {
  const insets = useSafeAreaInsets();
  const { recipes } = useApp();
  const guides = guideList(recipes);
  return <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ ...WIDE, padding: 16, paddingBottom: insets.bottom + 32 }}>
    <Box color={C.sky} style={{ borderRadius: 36 }}>
      <Eyebrow>Learn the basics</Eyebrow>
      <H size={30} style={{ marginTop: 6 }}>Cooking guides</H>
      <T style={{ marginTop: 8 }}>The techniques behind the recipes, explained step by step, from fresh pasta to ramen.</T>
      {guides.length ? guides.map(g => <GuideCard key={g.url} g={g} />) : <Text style={{ marginTop: 14 }}>The guides will show up once the app can reach daddolo.com.</Text>}
    </Box>
  </ScrollView>;
}
