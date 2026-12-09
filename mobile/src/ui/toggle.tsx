// The lime pill slider: lime with the dark knob on the right when on, cream with the knob on the left when off.
// The knob sits the same distance (GAP) from the top, bottom and end of the pill, so it looks centred in both positions.
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, StyleSheet } from 'react-native';
import { C } from './theme';

const W = 54, H = 32, BORDER = 2, KNOB = 22;
const GAP = (H - 2 * BORDER - KNOB) / 2;          // 3 above, below and at each end
const TRAVEL = W - 2 * BORDER - 2 * GAP - KNOB;   // 22

export function Toggle({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  const [x] = useState(() => new Animated.Value(on ? 1 : 0));
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then(still => {
      if (!live) return;
      if (still) x.setValue(on ? 1 : 0);
      else Animated.spring(x, { toValue: on ? 1 : 0, useNativeDriver: true, speed: 20, bounciness: 6 }).start();
    });
    return () => { live = false; };
  }, [on, x]);
  return <Pressable onPress={() => onChange(!on)} disabled={disabled} hitSlop={10}
    accessibilityRole="switch" accessibilityState={{ checked: on, disabled }} accessibilityLabel={label}
    style={[st.track, { backgroundColor: on ? C.lime : C.cream, opacity: disabled ? .5 : 1 }]}>
    <Animated.View style={[st.knob, { transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, TRAVEL] }) }] }]} />
  </Pressable>;
}
const st = StyleSheet.create({
  track: { width: W, height: H, borderRadius: H / 2, borderWidth: BORDER, borderColor: C.ink },
  knob: { position: 'absolute', top: GAP, left: GAP, width: KNOB, height: KNOB, borderRadius: KNOB / 2, backgroundColor: C.ink },
});
