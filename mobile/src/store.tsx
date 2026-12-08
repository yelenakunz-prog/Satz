import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

/* Gleiches Datenformat wie die Web-App ("satz.v1"), damit ein Backup 1:1 übernommen werden kann. */
export const KEY = 'satz.v1';

export type Day = {
  water: number; crea: boolean; en: number; sl: number; mo: number; tags: string[]; note: string; per: boolean;
  hab: Record<string, boolean>; sauna: number; str: boolean; sleep: string; rhr: string; hrv: string;
  food: any[]; drinks: any[]; skin?: { am: string[]; pm: string[]; tags: string[] };
};
export type State = {
  v: 1; workouts: any[]; days: Record<string, Day>; weights: { d: string; kg: number; fat?: number; mus?: number }[];
  settings: { water: number; rest: number; playlist?: string }; active: any; habits: { id: string; name: string }[];
  [k: string]: any;
};

const initial = (): State => ({
  v: 1, workouts: [], days: {}, weights: [], settings: { water: 2500, rest: 120 }, active: null,
  habits: [{ id: 'h1', name: 'Lesen, 10 Seiten' }],
});

export const pad = (n: number) => String(n).padStart(2, '0');
export const dk = (d: Date) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export const today = () => dk(new Date());
export const kd = (k: string) => new Date(k + 'T12:00');
export const shift = (k: string, n: number) => { const d = kd(k); d.setDate(d.getDate() + n); return dk(d); };
export const DEF = (): Day => ({ water: 0, crea: false, en: 0, sl: 0, mo: 0, tags: [], note: '', per: false, hab: {}, sauna: 0, str: false, sleep: '', rhr: '', hrv: '', food: [], drinks: [] });

type Ctx = { S: State; ready: boolean; update: (fn: (s: State) => void) => void; replace: (s: State) => void };
const C = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [S, setS] = useState<State>(initial);
  const [ready, setReady] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then(t => {
      try { const d = t ? JSON.parse(t) : null; if (d && d.v === 1) setS({ ...initial(), ...d }); } catch {}
      setReady(true);
    }).catch(() => setReady(true));
  }, []);

  const persist = (s: State) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {}); }, 300);
  };

  const update = useCallback((fn: (s: State) => void) => {
    setS(prev => { const next: State = JSON.parse(JSON.stringify(prev)); fn(next); persist(next); return next; });
  }, []);
  const replace = useCallback((s: State) => { const next = { ...initial(), ...s }; persist(next); setS(next); }, []);

  return <C.Provider value={{ S, ready, update, replace }}>{children}</C.Provider>;
}

export function useStore() { const c = useContext(C); if (!c) throw new Error('StoreProvider fehlt'); return c; }

/* Tag lesen (ohne zu schreiben) und Tag ändern */
export const peek = (S: State, k: string): Day => ({ ...DEF(), ...(S.days[k] || {}) });
export const day = (S: State, k: string): Day => (S.days[k] = { ...DEF(), ...(S.days[k] || {}) });

export function cycle(S: State, ref: string) {
  const ks = Object.keys(S.days).filter(k => S.days[k].per && k <= ref).sort();
  const starts = ks.filter(k => !(S.days[shift(k, -1)] || ({} as Day)).per);
  if (!starts.length) return null;
  const last = kd(starts[starts.length - 1]); let len = 28;
  if (starts.length > 1) {
    const g: number[] = []; for (let i = 1; i < starts.length; i++) g.push((+kd(starts[i]) - +kd(starts[i - 1])) / 864e5);
    const r = g.filter(x => x >= 20 && x <= 40); if (r.length) len = Math.round(r.reduce((a, b) => a + b) / r.length);
  }
  const cd = Math.round((+kd(ref) - +last) / 864e5) + 1; const nx = new Date(last); nx.setDate(nx.getDate() + len);
  const phase = cd <= 5 ? 'Periode' : cd <= 13 ? 'Follikelphase' : cd <= 16 ? 'Eisprung' : 'Lutealphase';
  return { cd, nx, phase };
}

export function streak(S: State, ref: string, test: (d: Day) => boolean) {
  let n = 0, k = ref; if (!test(peek(S, k))) k = shift(k, -1);
  while (S.days[k] && test(peek(S, k))) { n++; k = shift(k, -1); }
  return n;
}
