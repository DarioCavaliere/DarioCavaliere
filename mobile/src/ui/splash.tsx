/* The animated splash.
   iPhone only allows a still launch screen, so this takes over from it with the same
   background and the logo in exactly the same spot (220 wide, centred), then:
   the logo squashes, bounces back, shrinks away and Home fades in underneath.
   With Reduce Motion on it just fades, like the plain splash did before. */
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet } from 'react-native';

const LOGO = require('../../assets/images/splash-logo.png');
const LOGO_DARK = require('../../assets/images/splash-logo-dark.png');
const W = 220;                          // same as imageWidth in app.json
const H = Math.round(W * 623 / 1200);   // the logo PNGs are 1200 × 623

export function AnimatedSplash({ dark, start, onShown, onDone }: { dark: boolean; start: boolean; onShown: () => void; onDone: () => void }) {
  const [sx] = useState(() => new Animated.Value(1));
  const [sy] = useState(() => new Animated.Value(1));
  const [fade] = useState(() => new Animated.Value(1));
  const [loaded, setLoaded] = useState(false);
  const shown = useRef(false);

  // swap the native launch screen for this one as soon as the logo is drawn
  useEffect(() => {
    if (loaded && !shown.current) { shown.current = true; onShown(); }
  }, [loaded, onShown]);

  useEffect(() => {
    if (!start) return;
    let stop = false;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then(still => {
      if (stop) return;
      const both = (x: number, y: number, duration: number, easing = Easing.out(Easing.quad)) => Animated.parallel([
        Animated.timing(sx, { toValue: x, duration, easing, useNativeDriver: true }),
        Animated.timing(sy, { toValue: y, duration, easing, useNativeDriver: true }),
      ]);
      const anim = still
        ? Animated.timing(fade, { toValue: 0, duration: 450, easing: Easing.out(Easing.quad), useNativeDriver: true })
        : Animated.sequence([
            both(1.14, 0.84, 140),                                   // squash
            both(0.9, 1.14, 150),                                    // spring up
            both(1.04, 0.97, 120),                                   // settle…
            both(1, 1, 110),
            Animated.parallel([                                      // shrink away, Home fades in
              both(0.05, 0.05, 380, Easing.in(Easing.back(1.6))),
              Animated.timing(fade, { toValue: 0, duration: 380, delay: 120, easing: Easing.in(Easing.quad), useNativeDriver: true }),
            ]),
          ]);
      anim.start(() => { if (!stop) onDone(); });
    });
    return () => { stop = true; };
  }, [start, sx, sy, fade, onDone]);

  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, s.wrap, { backgroundColor: dark ? '#1f1a33' : '#a48cf4', opacity: fade }]}>
      <Animated.Image source={dark ? LOGO_DARK : LOGO} onLoad={() => setLoaded(true)} resizeMode="contain"
        style={{ width: W, height: H, transform: [{ scaleX: sx }, { scaleY: sy }] }} />
    </Animated.View>
  );
}

const s = StyleSheet.create({ wrap: { alignItems: 'center', justifyContent: 'center', zIndex: 100 } });
