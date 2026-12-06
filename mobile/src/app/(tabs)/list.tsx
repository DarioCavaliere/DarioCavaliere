import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scaleLine } from '@/lib/recipes';
import { useApp } from '@/lib/store';
import { Box, Btn, H, Icon, T } from '@/ui/kit';
import { C, F, WIDE } from '@/ui/theme';

export default function List() {
  const insets = useSafeAreaInsets();
  const { saved, byId, toggleChecked, removeFromList, clearList, plus } = useApp();
  const items = saved.list.map(i => ({ ...i, r: byId.get(i.id) })).filter(i => !!i.r);
  const asText = () => items.map(({ r, serves }) => `${r!.title} (${serves} servings)\n` + r!.ingredients.map((l, n) => `${saved.checked.includes(`${r!.id}|${n}`) ? '✓' : '•'} ${scaleLine(l, serves / (r!.serves || 1))}`).join('\n')).join('\n\n');
  const share = () => plus ? Share.share({ message: `Daddolo shopping list\n\n${asText()}` }).catch(() => {})
    : Alert.alert('Share your list with Daddolo+', 'Daddolo+ lets you share the shopping list with your family.', [{ text: 'Not now', style: 'cancel' }, { text: 'See Daddolo+', onPress: () => router.push('/plus') }]);

  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ ...WIDE, padding: 16, paddingTop: insets.top + 12, paddingBottom: 40 }}>
      <H size={26}>Shopping list</H>
      {!items.length ? <Box style={{ marginTop: 14 }}><T>Add recipes from their page with “Add to shopping list”, or add your whole week from the planner.</T></Box> : <>
        <View style={{ flexDirection: 'row', gap: 10, marginVertical: 14, flexWrap: 'wrap' }}>
          <Btn small primary label={plus ? 'Share with family' : 'Share with family  ·  Plus'} onPress={share} />
          <Btn small label="Clear list" onPress={() => Alert.alert('Clear the shopping list?', '', [{ text: 'Cancel', style: 'cancel' }, { text: 'Clear', style: 'destructive', onPress: clearList }])} />
        </View>
        {items.map(({ r, serves }) => <Box key={r!.id} color={C.cream} style={{ marginBottom: 12 }}>
          <View style={st.head}>
            <Pressable style={{ flex: 1 }} onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: r!.id } })}><H size={16}>{r!.title}</H><T style={{ fontSize: 13 }}>{serves} servings</T></Pressable>
            <Pressable onPress={() => removeFromList(r!.id)} hitSlop={8} accessibilityLabel={`Remove ${r!.title} from the list`}><Icon name="trash-outline" /></Pressable>
          </View>
          {r!.ingredients.map((l, n) => { const key = `${r!.id}|${n}`, on = saved.checked.includes(key);
            return <Pressable key={key} onPress={() => toggleChecked(key)} style={st.row} accessibilityRole="checkbox" accessibilityState={{ checked: on }}>
              <View style={[st.box, on && { backgroundColor: C.ink }]}>{on ? <Icon name="checkmark" size={14} color="#fff" /> : null}</View>
              <Text style={[st.txt, on && { textDecorationLine: 'line-through', opacity: .5 }]}>{scaleLine(l, serves / (r!.serves || 1))}</Text>
            </Pressable>; })}
        </Box>)}
      </>}
    </ScrollView>
  );
}
const st = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  txt: { fontFamily: F.body, fontSize: 15, color: C.ink, flex: 1 },
});
