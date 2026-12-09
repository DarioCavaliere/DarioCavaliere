/* the mood faces from the website (index.html faceSVG), drawn the same way */
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

const INK = '#1d1b22';
export type FaceShape = 'circle' | 'square' | 'bolt' | 'round' | 'blob';

function Lines({ d }: { d: string }) {
  return <G fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round"><Path d={d} /></G>;
}

export function Face({ shape, color, size = 34 }: { shape: FaceShape; color: string; size?: number }) {
  let body, feat;
  switch (shape) {
    case 'circle':
      body = <Circle cx={50} cy={50} r={46} fill={color} />;
      feat = <Lines d="M28 44q7 6 14 0M58 44q7 6 14 0M33 61q17 13 34 0" />; break;
    case 'bolt':
      body = <Path d="M60 6 20 56h27l-9 38 43-54H53z" fill={color} stroke={color} strokeWidth={8} strokeLinejoin="round" />;
      feat = <Lines d="M34 47q4-5 8 0M52 43q4-5 8 0M36 58q11 10 24-1" />; break;
    case 'blob':
      body = <Path d="M50 6c26 0 44 18 44 46 0 26-18 42-44 42S6 78 6 52C6 24 24 6 50 6z" fill={color} />;
      feat = <Lines d="M29 50q7-5 14 0M57 50q7-5 14 0M43 66q7 5 14 0" />; break;
    case 'round':
      body = <Circle cx={50} cy={50} r={46} fill={color} />;
      feat = <>
        <Circle cx={36} cy={44} r={8} fill="#fff" stroke={INK} strokeWidth={3.5} />
        <Circle cx={64} cy={44} r={8} fill="#fff" stroke={INK} strokeWidth={3.5} />
        <Circle cx={38} cy={46} r={3.5} fill={INK} /><Circle cx={66} cy={46} r={3.5} fill={INK} />
        <Ellipse cx={50} cy={67} rx={6} ry={7} fill={INK} />
      </>; break;
    case 'square':
      body = <Rect x={8} y={8} width={84} height={84} rx={20} fill={color} />;
      feat = <>
        <Lines d="M27 37l15 7M73 37l-15 7M35 71q15-10 30 0" />
        <Circle cx={38} cy={52} r={4.5} fill={INK} /><Circle cx={62} cy={52} r={4.5} fill={INK} />
      </>; break;
  }
  return <Svg width={size} height={size} viewBox="0 0 100 100" accessible={false}>{body}{feat}</Svg>;
}

/* the orange sparkle in front of "Mood" on the website (PANEL_IC.spark) */
export function Spark({ size = 24 }: { size?: number }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
    <Path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" fill="#f2a33a" stroke="#f2a33a" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>;
}

/* "Meal type": a solid fork and spoon in the Japanese pink */
export function Meal({ size = 28, color = '#f6b2ef' }: { size?: number; color?: string }) {
  return <Svg width={size} height={size} viewBox="0 0 48 48" accessible={false}>
    <Path d="M10.5 8v8M15 8v8M19.5 8v8" fill="none" stroke={color} strokeWidth={3.2} strokeLinecap="round" />
    <Path d="M8.9 15h12.2v1.5a6.1 6.1 0 0 1-12.2 0z" fill={color} />
    <Path d="M13.2 21.5 12.3 39a2.7 2.7 0 0 0 5.4 0l-.9-17.5z" fill={color} />
    <Ellipse cx={33} cy={14.5} rx={6.6} ry={8.6} fill={color} />
    <Path d="M31.3 21 30.4 39a2.6 2.6 0 0 0 5.2 0L34.7 21z" fill={color} />
  </Svg>;
}
