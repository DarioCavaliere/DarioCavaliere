// Daddolo's colours, borders and fonts: the same as the website
export const C = {
  bg: '#a48cf4', ink: '#161616', muted: '#3b3346', cream: '#fffdf8', white: '#ffffff',
  orange: '#ffc27a', lime: '#d8f26e', pink: '#f6b2ef', sky: '#a6d6f5', coral: '#f2765c', lilac: '#c9b8f7', peach: '#ffc27a',
  panel: 'rgba(255,253,248,0.62)', pill: 'rgba(255,255,255,0.6)', veg: '#d8f26e', vegan: '#3b7f33',
};
export const CARD_COLORS = [C.orange, C.lime, C.pink, C.sky, C.coral, C.cream];
export const KITCHEN_COLORS: Record<string, string> = { italian: '#c9b8f7', middleeast: '#ffc27a', japanese: '#f6b2ef', mexican: '#f2765c', indian: '#a6d6f5' };
export const LINE = 2.5;
export const F = {
  display: 'Unbounded_800ExtraBold', displayBold: 'Unbounded_700Bold',
  body: 'Poppins_400Regular', medium: 'Poppins_500Medium', semi: 'Poppins_600SemiBold',
  mono: 'JetBrainsMono_400Regular', logo: 'Modak_400Regular',
};
/* on iPad (and wide windows) every screen is a centred column, like a page */
export const WIDE = { width: '100%', maxWidth: 720, alignSelf: 'center' } as const;
