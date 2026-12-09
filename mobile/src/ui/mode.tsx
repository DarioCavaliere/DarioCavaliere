// Light / dark mode. Follows the phone's setting until you tap the moon or sun, then remembers your choice (like the website).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { applyTheme } from './theme';

const KEY = 'daddolo-theme';
type Mode = { dark: boolean; ready: boolean; toggle: () => void };
const M = createContext<Mode>({ dark: false, ready: true, toggle: () => {} });
export const useMode = () => useContext(M);

export function ModeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [choice, setChoice] = useState<'light' | 'dark' | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then(v => { if (v === 'light' || v === 'dark') setChoice(v); }).catch(() => {}).finally(() => setReady(true));
  }, []);
  const dark = choice ? choice === 'dark' : system === 'dark';
  applyTheme(dark);   // before anything below draws, so every screen picks up the colours
  const toggle = () => { const next = dark ? 'light' : 'dark'; setChoice(next); AsyncStorage.setItem(KEY, next).catch(() => {}); };
  return <M.Provider value={{ dark, ready, toggle }}>{children}</M.Provider>;
}
