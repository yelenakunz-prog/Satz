import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { cycle, day, kd, peek, shift, streak, today, useStore } from '../store';
import { F, useColors } from '../theme';
import { Bar, Btn, Card, H1, H2, Input, Row, T } from '../ui';

const TAGS = ['Kopfschmerzen', 'Muskelkater', 'Müde', 'Stress', 'Krämpfe', 'Gut drauf'];
const WEEK: Record<number, string[]> = { 2: ['Ruhetag', 'Wiegen'], 3: ['Push'], 4: ['Pull'], 5: ['Legs', 'Wiegen'], 6: ['Push'], 0: ['Pull'], 1: ['Legs'] };
const tage = (n: number) => n + (n === 1 ? ' Tag' : ' Tage');
const fmt = (d: Date) => String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.';

export default function TagScreen() {
  const { S, update } = useStore();
  const c = useColors();
  const [sel, setSel] = useState(today());
  const [newHabit, setNewHabit] = useState('');
  const D = peek(S, sel);
  const isT = sel === today();
  const label = isT ? 'Heute' : sel === shift(today(), -1) ? 'Gestern' : kd(sel).toLocaleDateString('de-CH', { weekday: 'long' });
  const plan = WEEK[kd(sel).getDay()];
  const ws = S.workouts.filter(w => { const d = new Date(w.start); return d.toDateString() === kd(sel).toDateString(); });
  const cy = cycle(S, sel);
  const wkg = S.weights.find(w => w.d === sel)?.kg;
  const set = (fn: (d: ReturnType<typeof day>) => void) => update(s => fn(day(s, sel)));

  const Dots = ({ f, l }: { f: 'en' | 'sl' | 'mo'; l: string }) => (
    <Row between style={{ marginVertical: 4 }}>
      <T>{l}</T>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {[1, 2, 3, 4, 5].map(i => (
          <Btn key={i} label={String(i)} on={D[f] === i} a11y={`${l} ${i}`} style={{ width: 40, paddingHorizontal: 0 }}
            onPress={() => set(d => { d[f] = d[f] === i ? 0 : i; })} />
        ))}
      </View>
    </Row>
  );

  return (
    <View>
      <Row between style={{ flexWrap: 'nowrap' }}>
        <Btn label="‹" a11y="Tag zurück" onPress={() => setSel(shift(sel, -1))} style={{ width: 44, paddingHorizontal: 0 }} />
        <View style={{ alignItems: 'center', flex: 1 }}>
          <H1>{label}</H1>
          <T mute>{kd(sel).toLocaleDateString('de-CH', { day: 'numeric', month: 'long' })}{isT ? '' : ' · nachtragen'}</T>
        </View>
        <Btn label="›" a11y="Tag vor" onPress={() => !isT && setSel(shift(sel, 1))} style={{ width: 44, paddingHorizontal: 0, opacity: isT ? 0.3 : 1 }} />
      </Row>

      <Card>
        <T mute>{ws.length ? 'Erledigt' : isT ? 'Heute dran' : 'Plan'}</T>
        <Text style={{ fontFamily: F.head, fontSize: 52, color: c.ink }}>{ws.length ? ws.map(w => w.title).join(' + ') + ' ✓' : plan[0]}</Text>
        {plan.includes('Wiegen') && <T mute>Wiegen: morgens, nüchtern, ohne Kleider.</T>}
      </Card>

      <Card>
        <H2>Trinken</H2>
        <Row between>
          <Text style={{ fontFamily: F.head, fontSize: 40, color: c.ink }}>{(D.water / 1000).toFixed(2).replace('.', ',')} l</Text>
          <T mute>Ziel {(S.settings.water / 1000).toString().replace('.', ',')} l</T>
        </Row>
        <View style={{ marginVertical: 10 }}><Bar pct={D.water / S.settings.water * 100} /></View>
        <Row>
          <Btn label="+ Glas" onPress={() => set(d => { d.water += 250; })} />
          <Btn label="+ Flasche" onPress={() => set(d => { d.water += 500; })} />
          <Btn label="Rückgängig" onPress={() => set(d => { d.water = Math.max(0, d.water - 250); })} />
        </Row>
      </Card>

      <Card>
        <H2>Ziele</H2>
        {[{ id: '__crea', name: 'Creatin' }, ...S.habits].map(h => {
          const done = h.id === '__crea' ? D.crea : !!D.hab[h.id];
          const n = streak(S, sel, d => (h.id === '__crea' ? d.crea : !!d.hab?.[h.id]));
          return (
            <Row between key={h.id} style={{ marginVertical: 4, flexWrap: 'nowrap' }}>
              <View style={{ flex: 1 }}><T bold>{h.name}</T><T mute>{tage(n)} am Stück</T></View>
              <Pressable accessibilityRole="button" accessibilityLabel={`${h.name} erledigt`}
                onPress={() => set(d => { if (h.id === '__crea') d.crea = !d.crea; else d.hab[h.id] = !d.hab[h.id]; })}
                style={{ width: 52, height: 44, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderColor: done ? c.ok : c.line, backgroundColor: done ? c.ok : 'transparent' }}>
                <Text style={{ color: done ? '#fff' : c.ink, fontSize: 18 }}>✓</Text>
              </Pressable>
            </Row>
          );
        })}
        <Row style={{ marginTop: 8, flexWrap: 'nowrap' }}>
          <Input value={newHabit} onChangeText={setNewHabit} placeholder="Neues Ziel" style={{ flex: 1 }} />
          <Btn label="+" onPress={() => { const v = newHabit.trim(); if (!v) return; update(s => { s.habits.push({ id: 'h' + Date.now(), name: v }); }); setNewHabit(''); }} />
        </Row>
      </Card>

      <Card>
        <H2>Körper</H2>
        <Row style={{ flexWrap: 'nowrap' }}>
          {[['Gewicht kg', wkg != null ? String(wkg).replace('.', ',') : '', 'bw'], ['Schlaf Std.', D.sleep, 'sleep'], ['Ruhepuls', D.rhr, 'rhr']].map(([l, v, k]) => (
            <View key={k} style={{ flex: 1 }}>
              <T mute>{l}</T>
              <Input defaultValue={v} keyboardType="decimal-pad" onEndEditing={e => {
                const t = e.nativeEvent.text;
                update(s => {
                  if (k === 'bw') { const n = parseFloat(t.replace(',', '.')); s.weights = s.weights.filter(w => w.d !== sel); if (n > 20 && n < 250) s.weights.push({ d: sel, kg: n }); }
                  else (day(s, sel) as any)[k] = t;
                });
              }} />
            </View>
          ))}
        </Row>
      </Card>

      <Card>
        <H2>Wohlbefinden</H2>
        <Dots f="en" l="Energie" /><Dots f="sl" l="Schlafqualität" /><Dots f="mo" l="Stimmung" />
        <Row style={{ marginTop: 8 }}>
          {TAGS.map(t => <Btn key={t} chip label={t} on={D.tags.includes(t)} onPress={() => set(d => { d.tags = d.tags.includes(t) ? d.tags.filter(x => x !== t) : [...d.tags, t]; })} />)}
        </Row>
        <Input key={sel} defaultValue={D.note} placeholder="Notiz zum Tag" multiline style={{ marginTop: 10, minHeight: 60 }}
          onEndEditing={e => { const t = e.nativeEvent.text; set(d => { d.note = t; }); }} />
      </Card>

      <Card>
        <Row between style={{ flexWrap: 'nowrap' }}>
          <View style={{ flex: 1 }}>
            <H2 style={{ marginBottom: 0 }}>Zyklus</H2>
            <T mute>{cy ? `Tag ${cy.cd}, ${cy.phase}, nächste Periode ca. ${fmt(cy.nx)}` : 'Trag deinen ersten Periodentag ein'}</T>
          </View>
          <Btn label={D.per ? 'Periode ✓' : 'Periode'} pri={D.per} onPress={() => set(d => { d.per = !d.per; })} />
        </Row>
      </Card>
    </View>
  );
}
