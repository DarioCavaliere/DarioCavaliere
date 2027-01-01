// Little pictures on the Meal type and Diet chips, the same drawings as on daddolo.com.
// The outline follows the chip's text colour (white when the chip is picked); the fills stay the same.
import { SvgXml } from 'react-native-svg';

const MEAL: Record<string, string> = {
  breakfast: '<ellipse cx="11" cy="19.2" rx="8.2" ry="1.9" fill="#ffc27a"/><path d="M15.8 10h1.4a2.6 2.6 0 0 1 0 5.2h-1.9"/><path fill="#fffdf8" d="M5 8.5h11v4.2a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path fill="#8a5a2b" stroke="none" d="M5.8 9.3h9.4v1.6H5.8z"/><path d="M9 3.5c-.8 1 .8 1.6 0 2.8M12.2 3.5c-.8 1 .8 1.6 0 2.8"/>',
  starters: '<path d="M13.8 10.6l4.2-7"/><path fill="#fffdf8" d="M3 11h18a9 7.6 0 0 1-18 0z"/><path fill="#f2a93b" d="M3.4 11c0-.9 3.9-1.6 8.6-1.6s8.6.7 8.6 1.6-3.9 1.6-8.6 1.6S3.4 11.9 3.4 11z"/><path d="M9 20.2h6"/>',
  lunch: '<path fill="#f2b55c" d="M4 10.4C4 7 7.6 4.6 12 4.6s8 2.4 8 5.8z"/><path stroke-width="1.1" d="M9.2 7.3l.8.3M12.4 6.6l.8.2M14.9 7.9l.7.4"/><path fill="#6fbf4a" stroke="none" d="M3.2 10.6h17.6v1.5c-1 .9-2 .9-2.9 0-1 .9-2 .9-2.9 0-1 .9-2 .9-2.9 0-1 .9-2 .9-2.9 0-1 .9-2 .9-2.9 0-1 .9-2 .9-2.9 0z"/><rect x="4" y="13.2" width="16" height="2.8" rx="1.4" fill="#8a5a2b"/><path fill="#f2b55c" d="M4 16.8h16v.6a2.4 2.4 0 0 1-2.4 2.4H6.4A2.4 2.4 0 0 1 4 17.4z"/>',
  dinner: '<path fill="#f6e7b0" d="M4.5 17a7.5 7.5 0 0 1 15 0z"/><path stroke="#fffdf8" stroke-width="1.4" d="M8.2 14.6a4.6 4.6 0 0 1 2.4-3.1"/><circle cx="12" cy="8.2" r="1.3" fill="#ffc27a"/><rect x="2.6" y="17" width="18.8" height="2.4" rx="1.2" fill="#ffc27a"/>',
  dessert: '<path fill="#fffdf8" d="M4 11.5L18 7v4.5z"/><path fill="#f6e7b0" d="M4 11.5h14V20H4z"/><path fill="#f6b2ef" stroke="none" d="M4.7 14.6h12.6v1.8H4.7z"/><path d="M4 11.5h14V20H4z"/><path d="M15.3 5c0-1 .5-1.9 1.4-2.4"/><circle cx="15" cy="6.6" r="1.8" fill="#f2765c" stroke-width="1"/>',
};
const LEAF = '<path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15"/><path d="M5 19l8-8"/>';

const svg = (inner: string, color: string, width: number) => `<svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

/** the meal picture for Breakfast, Starters, Lunch, Dinner or Dessert (nothing for other keys) */
export function MealIcon({ k, color, size = 26 }: { k: string; color: string; size?: number }) {
  const p = MEAL[k]; if (!p) return null;
  return <SvgXml xml={svg(p, color, 1.3)} width={size} height={size} />;
}
/** the leaf on the Vegetarian, Vegan and Fish chips */
export function LeafIcon({ color, size = 18 }: { color: string; size?: number }) {
  return <SvgXml xml={svg(LEAF, color, 1.8)} width={size} height={size} />;
}
