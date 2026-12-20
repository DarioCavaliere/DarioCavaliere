/* Keeps the "Dish of the day" widget filled: whenever the app has the recipes, it schedules the next 14 days
   (a new dish at midnight, the same one Home shows) and copies those photos into the folder the widget can read.
   If the app isn't opened for two weeks, the widget keeps the last dish until it is. iPhone only. */
import { Directory, File } from 'expo-file-system';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { dishOfDay, fmtTime, type Recipe } from '@/lib/recipes';
import { useApp } from '@/lib/store';

const DAYS = 14;
const DATA = process.env.EXPO_PUBLIC_DATA_URL || 'https://www.daddolo.com';
let lastRun = '';

async function fill(recipes: Recipe[]) {
  const { widgetsDirectory } = await import('expo-widgets');
  const DishOfDay = (await import('./DishOfDay')).default;
  if (!widgetsDirectory) return;
  const dir = new Directory(widgetsDirectory, 'dishes');
  if (!dir.exists) dir.create({ intermediates: true });
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const entries = [];
  const keep = new Set<string>();
  for (let i = 0; i < DAYS; i++) {
    const date = new Date(start); date.setDate(start.getDate() + i);
    const r = dishOfDay(recipes, date);
    if (!r) return;
    const f = new File(dir, `${r.id}${r.pv ? '-' + r.pv : ''}.webp`); keep.add(f.name);   // a new photo has a new version, so it's downloaded again
    if (!f.exists) { try { await File.downloadFileAsync(`${DATA}/assets/food/${r.id}.webp${r.pv ? '?v=' + r.pv : ''}`, f); } catch {} }
    const meta = [fmtTime(r.time), r.kcal ? `≈ ${r.kcal} kcal` : '', r.kitchen].filter(Boolean).join(' · ');
    entries.push({ date, props: { id: r.id, title: r.title.replace(/\s*\(.*\)\s*$/, ''), meta, photo: f.exists ? f.uri : '' } });
  }
  DishOfDay.updateTimeline(entries);
  for (const x of dir.list()) if (x instanceof File && !keep.has(x.name)) { try { x.delete(); } catch {} }   // old days' photos
}

export function DishWidgetSync() {
  const { recipes } = useApp();
  useEffect(() => {
    if (Platform.OS !== 'ios' || !recipes.length) return;
    const today = new Date().toDateString() + recipes.length;
    if (lastRun === today) return;
    lastRun = today;
    fill(recipes).catch(() => { lastRun = ''; });
  }, [recipes]);
  return null;
}
