/* The animated splash.
   iPhone only allows a still launch screen, so this takes over from it with the same
   background and the logo in exactly the same spot (220 wide, centred), then:
   the chef's hat jumps, lands with a squash, hops again and wobbles still,
   and the whole logo shrinks away while Home fades in underneath.
   The logo is drawn as two layers (wordmark + hat) cut from splash-logo.png,
   so together they look exactly like the still splash.
   With Reduce Motion on it just fades, like the plain splash did before. */
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';

const WORD = require('../../assets/images/splash-word.png');   // the logo without the hat (1200 × 623)
const HAT = require('../../assets/images/splash-hat.png');     // the hat, cut from x 138, y 0 (322 × 274)
const W = 220;                 // same as imageWidth in app.json
const K = W / 1200;            // logo pixels → points
const H = 623 * K;
const HAT_BOX = { left: 138 * K, top: 0, width: 322 * K, height: 274 * K };
const BG = { light: '#a48cf4', dark: '#1f1a33' };   // same as the native splash in app.json

export function AnimatedSplash({ dark, start, onShown, onDone }: { dark: boolean; start: boolean; onShown: () => void; onDone: () => void }) {
  const [hy] = useState(() => new Animated.Value(0));    // hat lift (points, negative = up)
  const [hx] = useState(() => new Animated.Value(1));    // hat width scale
  const [hs] = useState(() => new Animated.Value(1));    // hat height scale
  const [rot] = useState(() => new Animated.Value(0));   // hat tilt (degrees)
  const [size] = useState(() => new Animated.Value(1));  // whole logo
  const [fade] = useState(() => new Animated.Value(1));
  const [loaded, setLoaded] = useState(0);
  const shown = useRef(false);

  // swap the native launch screen for this one once both layers are drawn
  useEffect(() => {
    if (loaded >= 2 && !shown.current) { shown.current = true; onShown(); }
  }, [loaded, onShown]);

  useEffect(() => {
    if (!start) return;
    let stop = false;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then(still => {
      if (stop) return;
      const go = (v: Animated.Value, toValue: number, duration: number, easing = Easing.out(Easing.quad)) =>
        Animated.timing(v, { toValue, duration, easing, useNativeDriver: true });
      const hat = (y: number, x: number, s: number, r: number, duration: number, easing = Easing.out(Easing.quad)) =>
        Animated.parallel([go(hy, y, duration, easing), go(hx, x, duration, easing), go(hs, s, duration, easing), go(rot, r, duration, easing)]);
      const anim = still
        ? go(fade, 0, 450)
        : Animated.sequence([
            hat(0, 1.14, 0.8, 0, 110),                                  // crouch
            hat(-46, 0.88, 1.18, -12, 210),                              // big jump, tilting
            hat(0, 1, 1, 0, 170, Easing.in(Easing.quad)),                // fall
            hat(0, 1.26, 0.72, 0, 70),                                   // splat
            hat(-20, 0.94, 1.1, 8, 150),                                 // second hop
            hat(0, 1, 1, 0, 130, Easing.in(Easing.quad)),
            hat(0, 1.12, 0.86, 0, 60),                                   // small splat
            hat(0, 0.95, 1.05, 0, 90),                                   // wobble still
            hat(0, 1, 1, 0, 80),
            Animated.parallel([                                          // shrink away, Home fades in
              go(size, 0.05, 380, Easing.in(Easing.back(1.6))),
              Animated.timing(fade, { toValue: 0, duration: 380, delay: 120, easing: Easing.in(Easing.quad), useNativeDriver: true }),
            ]),
          ]);
      anim.start(() => { if (!stop) onDone(); });
    });
    return () => { stop = true; };
  }, [start, hy, hx, hs, rot, size, fade, onDone]);

  const tilt = rot.interpolate({ inputRange: [-90, 90], outputRange: ['-90deg', '90deg'] });
  const drawn = () => setLoaded(n => n + 1);
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, s.wrap, { backgroundColor: dark ? BG.dark : BG.light, opacity: fade }]}>
      <Animated.View style={{ width: W, height: H, transform: [{ scale: size }] }}>
        <Animated.Image source={WORD} onLoad={drawn} resizeMode="contain" style={{ width: W, height: H }} />
        <View style={[s.hat, HAT_BOX]}>
          <Animated.Image source={HAT} onLoad={drawn} resizeMode="contain"
            style={{ width: '100%', height: '100%', transformOrigin: 'bottom', transform: [{ translateY: hy }, { rotate: tilt }, { scaleX: hx }, { scaleY: hs }] }} />
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', zIndex: 100 },
  hat: { position: 'absolute' },
});
