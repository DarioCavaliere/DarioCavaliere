// Daddolo+ offline recipes: every photo saved on the phone (the recipe list itself is cached by recipes.ts)
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import { photoUrl, type Recipe } from './recipes';

const dir = () => new Directory(Paths.document, 'photos');
const fileFor = (id: string) => new File(dir(), `${id}-wide.webp`);

export function localPhoto(id: string): string | null {
  if (Platform.OS === 'web') return null;
  try { const f = fileFor(id); return f.exists ? f.uri : null; } catch { return null; }
}
export async function downloadAll(recipes: Recipe[], progress: (done: number, total: number) => void) {
  if (Platform.OS === 'web') return 0;
  const d = dir(); if (!d.exists) d.create({ intermediates: true });
  const todo = recipes.filter(r => r.photo);
  let done = 0, saved = 0;
  for (const r of todo) {
    const f = fileFor(r.id), url = photoUrl(r);
    if (!f.exists && url) { try { await File.downloadFileAsync(url, f); saved++; } catch {} }
    progress(++done, todo.length);
  }
  return saved;
}
export function removeAll() {
  if (Platform.OS === 'web') return;
  try { const d = dir(); if (d.exists) d.delete(); } catch {}
}
