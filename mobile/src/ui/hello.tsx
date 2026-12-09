/* The greeting, as on the website: "Hello!" or "Ciao!" picked at random each time the app starts, in a random colour
   from the website's palette (all deep enough to read on the orange box). Tap it for a new colour, with a little bounce. */
import { useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, type TextStyle, type StyleProp } from 'react-native';

const HELLO = ['#7a4fd6', '#8a5a1c', '#b0479a', '#b4472c', '#4a5fd0', '#b83a63'];
const GREET = Math.random() < .5 ? 'Hello!' : 'Ciao!';
const pick = (not: number) => { let i; do { i = Math.floor(Math.random() * HELLO.length); } while (i === not); return i; };

export function Hello({ style }: { style: StyleProp<TextStyle> }) {
  const [idx, setIdx] = useState(() => pick(-1));
  const [pop] = useState(() => new Animated.Value(0));
  const bump = async () => {
    setIdx(i => pick(i));
    if (await AccessibilityInfo.isReduceMotionEnabled()) return;
    pop.setValue(0);
    Animated.timing(pop, { toValue: 1, duration: 450, easing: Easing.bezier(.3, 1.6, .5, 1), useNativeDriver: true }).start();
  };
  const scale = pop.interpolate({ inputRange: [0, .4, 1], outputRange: [1, 1.14, 1] });
  const rotate = pop.interpolate({ inputRange: [0, .4, 1], outputRange: ['0deg', '-3deg', '0deg'] });
  return <Pressable onPress={bump} accessibilityRole="button" accessibilityLabel={`${GREET} Tap to change its colour`}
    accessibilityLanguage={GREET === 'Ciao!' ? 'it' : undefined} style={{ alignSelf: 'center' }}>
    <Animated.Text style={[style, { color: HELLO[idx], transform: [{ scale }, { rotate }] }]}>{GREET}</Animated.Text>
  </Pressable>;
}
