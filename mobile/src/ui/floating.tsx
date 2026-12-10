// Two round buttons that float above the pill bar on the right once you've scrolled down about a screen, like the
// lime ↑ on daddolo.com: Back to top (lime, above) and Search (pink, below). They fade away again near the top.
// FloatScroll is a ScrollView with these buttons built in; screens use it in place of their main ScrollView.
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance, type ScrollViewProps } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { usePillTop } from './pillbar';
import { C, LINE } from './theme';

const SIZE = 54, GAP = 12, ABOVE_PILL = 14;

const Arrow = () => <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><Path d="M12 19V5M5 12l7-7 7 7" /></Svg>;
const Lens = () => <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={C.ink} strokeWidth={2.4} strokeLinecap="round"><Circle cx={10.5} cy={10.5} r={6.5} /><Path d="M15.5 15.5 20 20" /></Svg>;

export function FloatScroll({ children, search = true, onScroll, ...props }: ScrollViewProps & { children?: ReactNode; search?: boolean }) {
  const ref = useRef<ScrollViewInstance>(null);
  const { height } = useWindowDimensions();
  const [shown, setShown] = useState(false);
  const scrolled = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const on = e.nativeEvent.contentOffset.y > height * 0.9;
    setShown(was => was === on ? was : on);
    onScroll?.(e);
  };
  return <View style={{ flex: 1 }}>
    <ScrollView ref={ref} {...props} onScroll={scrolled} scrollEventThrottle={32}>{children}</ScrollView>
    <FloatButtons shown={shown} search={search} onTop={reduce => ref.current?.scrollTo({ y: 0, animated: !reduce })} />
  </View>;
}

function FloatButtons({ shown, search, onTop }: { shown: boolean; search: boolean; onTop: (reduceMotion: boolean) => void }) {
  const bottom = usePillTop() + ABOVE_PILL;
  const [anim] = useState(() => new Animated.Value(0));
  const [reduce, setReduce] = useState(false);
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {}); }, []);
  useEffect(() => {
    Animated.timing(anim, { toValue: shown ? 1 : 0, duration: reduce ? 0 : 220, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [shown, reduce, anim]);
  const tap = () => { if (Platform.OS !== 'web') Haptics.selectionAsync(); };
  const move = { opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }, { scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] };
  return <Animated.View pointerEvents={shown ? 'box-none' : 'none'} style={[st.wrap, { bottom }, move]}>
    <Pressable onPress={() => { tap(); onTop(reduce); }} style={({ pressed }) => [st.btn, { backgroundColor: C.lime }, pressed && st.pressed]}
      accessibilityRole="button" accessibilityLabel="Back to top" hitSlop={4}><Arrow /></Pressable>
    {search ? <Pressable onPress={() => { tap(); router.push({ pathname: '/search', params: { focus: String(Date.now()) } }); }}
      style={({ pressed }) => [st.btn, { backgroundColor: C.pink }, pressed && st.pressed]} accessibilityRole="button" accessibilityLabel="Search recipes" hitSlop={4}><Lens /></Pressable> : null}
  </Animated.View>;
}

const st = StyleSheet.create({
  wrap: { position: 'absolute', right: 16, gap: GAP, alignItems: 'center' },
  btn: { width: SIZE, height: SIZE, borderRadius: SIZE / 2, borderWidth: LINE, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  pressed: { transform: [{ scale: 0.92 }] },
});
