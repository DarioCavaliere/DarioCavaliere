// Time & calories: the website's two round dials (turn with a finger), a Both / Time / Calories / None switch and one result line
import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type GestureResponderEvent } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Icon } from './kit';
import { C, F, LINE } from './theme';

export type DialKey = 'time' | 'kcal';
export type DialMode = 'both' | 'time' | 'kcal' | 'none';
export type DialState = { time: number; kcal: number; mode: DialMode };

export const DIALS = {
  time: { min: 10, max: 120, step: 5, cap: 'Ready in', unit: 'minutes', anyUnit: 'cooking time', name: 'Time', icon: 'time-outline' as const, orb: '#ffc27a', ring: '#f2765c', label: 'Minutes you have to cook' },
  kcal: { min: 100, max: 1200, step: 50, cap: 'Up to', unit: 'kcal / serving', anyUnit: 'calories', name: 'Calories', icon: 'flame-outline' as const, orb: '#f6b2ef', ring: '#a48cf4', label: 'Maximum calories per serving' },
};
export const DIAL_START: DialState = { time: DIALS.time.max, kcal: DIALS.kcal.max, mode: 'both' };
export const dialOn = (d: DialState, k: DialKey) => d.mode === 'both' || d.mode === k;
/* the top of each dial means "no limit" */
export const dialAny = (d: DialState, k: DialKey) => d[k] >= DIALS[k].max;
/* the limit a dial sets, or null when it filters nothing */
export const dialLimit = (d: DialState, k: DialKey) => dialOn(d, k) && !dialAny(d, k) ? d[k] : null;
export const dialShort = (d: DialState) => [dialLimit(d, 'time') != null ? `≤ ${d.time} min` : '', dialLimit(d, 'kcal') != null ? `≤ ${d.kcal} kcal` : ''].filter(Boolean).join(' · ');

const tap = (strong: boolean) => {
  if (Platform.OS === 'web') return;
  (strong ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium) : Haptics.selectionAsync()).catch(() => {});
};

function Infinity8({ size }: { size: number }) {
  return <Svg width={size * 1.45} height={size * .72} viewBox="0 0 48 24" fill="none" stroke={C.ink} strokeWidth={4} strokeLinecap="round">
    <Path d="M24 12c-3.6-4.6-6.6-7-10-7a7 7 0 0 0 0 14c3.4 0 6.4-2.4 10-7s6.6-7 10-7a7 7 0 0 1 0 14c-3.4 0-6.4-2.4-10-7z" />
  </Svg>;
}

function Dial({ k, value, off, size, onChange, onGrab }: { k: DialKey; value: number; off: boolean; size: number; onChange: (v: number) => void; onGrab: (on: boolean) => void }) {
  const d = DIALS[k];
  const box = useRef({ x: 0, y: 0 });
  const cur = useRef(value);
  useEffect(() => { cur.current = value; }, [value]);
  const set = (v: number) => {
    v = Math.round(Math.min(d.max, Math.max(d.min, v)) / d.step) * d.step;
    if (v !== cur.current) { cur.current = v; onChange(v); tap(v === d.min || v === d.max); }
  };
  const fromTouch = (e: GestureResponderEvent) => {
    const x = e.nativeEvent.pageX - box.current.x, y = e.nativeEvent.pageY - box.current.y;
    let a = Math.atan2(x, -y) * 180 / Math.PI; if (a < 0) a += 360;
    set(d.min + a / 360 * (d.max - d.min));
  };
  // the dial's centre on screen, worked out at touch-down from where the finger landed on the dial
  const grant = (e: GestureResponderEvent) => {
    const n = e.nativeEvent;
    box.current = { x: n.pageX - n.locationX + size / 2, y: n.pageY - n.locationY + size / 2 };
    onGrab(true); fromTouch(e);
  };
  const release = () => onGrab(false);

  const any = value >= d.max;
  const frac = (value - d.min) / (d.max - d.min);
  const r = size / 2 - 12 - 4, circ = 2 * Math.PI * r;
  const ang = frac * 2 * Math.PI, hx = size / 2 + r * Math.sin(ang), hy = size / 2 - r * Math.cos(ang);
  const orb = size - 60, valSize = Math.min(46, orb * (k === 'kcal' ? .19 : .21));
  const step = (dir: 1 | -1) => set(cur.current + dir * d.step);

  return <View style={[st.wrap, off && { opacity: .38 }]}>
    <View style={st.name}><Icon name={d.icon} size={16} /><Text style={st.nameText}>{d.name}</Text></View>
    <View style={[st.dial, { width: size, height: size, borderRadius: size / 2 }]}
      accessible accessibilityRole="adjustable" accessibilityLabel={d.label}
      accessibilityValue={{ min: d.min, max: d.max, now: value, text: any ? `any ${d.anyUnit}` : `${value} ${d.unit}` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={e => step(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
      onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderTerminationRequest={() => false}
      onResponderGrant={grant} onResponderMove={fromTouch} onResponderRelease={release} onResponderTerminate={release}>
      {/* the ring is drawn on the dial's outer size, so it starts on the outside of the black border, not inside it */}
      <Svg width={size} height={size} style={{ position: 'absolute', left: -LINE, top: -LINE }} pointerEvents="none">
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(22,22,22,.1)" strokeWidth={8} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={d.ring} strokeWidth={8} fill="none"
          strokeDasharray={`${circ * frac} ${circ}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
        <Circle cx={hx} cy={hy} r={9} fill="#fff" stroke={C.ink} strokeWidth={LINE} />
      </Svg>
      <View pointerEvents="none" style={[st.orb, { width: orb, height: orb, borderRadius: orb / 2, backgroundColor: d.orb }]}>
        <Text style={st.cap}>{any ? 'No limit' : d.cap}</Text>
        <View style={{ height: valSize * 1.15, justifyContent: 'center' }}>
          {any ? <Infinity8 size={valSize} /> : <Text style={[st.val, { fontSize: valSize, lineHeight: valSize * 1.15 }]}>{value}</Text>}
        </View>
        <Text style={st.unit}>{any ? d.anyUnit : d.unit}</Text>
      </View>
    </View>
  </View>;
}

const MODES: [DialMode, string][] = [['both', 'Both'], ['time', 'Time'], ['kcal', 'Calories'], ['none', 'None']];

export function TimeCalories({ dials, setDials, count, onGrab, size = 220 }: {
  dials: DialState; setDials: (f: (d: DialState) => DialState) => void; count: number; onGrab: (on: boolean) => void; size?: number;
}) {
  // using a switched-off dial turns it back on
  const change = (k: DialKey) => (v: number) => setDials(d => ({ ...d, [k]: v, mode: dialOn(d, k) ? d.mode : 'both' }));
  const short = dialShort(dials);
  const dishes = `dish${count === 1 ? '' : 'es'}`;
  return <View style={st.box}>
    <View style={st.head}><Icon name="time-outline" /><Text style={st.title}>Time & calories</Text></View>
    <View style={st.seg} accessibilityRole="radiogroup" accessibilityLabel="Filter dishes by">
      {MODES.map(([m, l]) => <Pressable key={m} onPress={() => setDials(d => ({ ...d, mode: m }))} accessibilityRole="radio" accessibilityState={{ checked: dials.mode === m }}
        style={[st.segBtn, dials.mode === m && { backgroundColor: C.ink }]}>
        <Text style={[st.segText, dials.mode === m && { color: '#fff' }]}>{l}</Text>
      </Pressable>)}
    </View>
    {/* stacked on phones, side by side when there is room (iPad) */}
    <View style={st.dials}>
      <Dial k="time" value={dials.time} off={!dialOn(dials, 'time')} size={size} onChange={change('time')} onGrab={onGrab} />
      <Dial k="kcal" value={dials.kcal} off={!dialOn(dials, 'kcal')} size={size} onChange={change('kcal')} onGrab={onGrab} />
    </View>
    <View style={st.result} accessibilityLiveRegion="polite">
      {dials.mode !== 'none' && short && !count ? <Text style={st.resText}>No dishes fit. Turn a dial up a little</Text>
        : <Text style={st.resText}><Text style={st.resNum}>{count}</Text> {dishes} · {dials.mode === 'none' ? 'dials off' : short || 'turn a dial to filter'}</Text>}
    </View>
  </View>;
}

const st = StyleSheet.create({
  box: { backgroundColor: C.lime, borderWidth: LINE, borderColor: C.ink, borderRadius: 36, padding: 18, alignItems: 'center' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', marginBottom: 14 },
  title: { fontFamily: F.display, fontSize: 18, color: C.ink },
  seg: { flexDirection: 'row', backgroundColor: '#fff', borderWidth: LINE, borderColor: C.ink, borderRadius: 999, padding: 4, gap: 2 },
  segBtn: { borderRadius: 999, paddingVertical: 8, paddingHorizontal: 13 },
  segText: { fontFamily: F.semi, fontSize: 14, color: C.ink },
  dials: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 40, alignSelf: 'stretch' },
  wrap: { alignItems: 'center', gap: 10, marginTop: 20 },
  name: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  nameText: { fontFamily: F.semi, fontSize: 12, letterSpacing: 2.2, textTransform: 'uppercase', color: C.ink },
  dial: { backgroundColor: '#fff', borderWidth: LINE, borderColor: C.ink, alignItems: 'center', justifyContent: 'center', userSelect: 'none' },
  orb: { borderWidth: LINE, borderColor: C.ink, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  cap: { fontFamily: F.semi, fontSize: 11, letterSpacing: 1.6, textTransform: 'uppercase', color: C.ink, opacity: .75 },
  val: { fontFamily: F.display, color: C.ink, letterSpacing: -1 },
  unit: { fontFamily: F.body, fontSize: 13, color: C.ink, opacity: .85 },
  result: { minHeight: 64, justifyContent: 'center', marginTop: 12 },
  resText: { fontFamily: F.body, fontSize: 16, color: C.ink, textAlign: 'center' },
  resNum: { fontFamily: F.display, fontSize: 30, color: C.ink },
});
