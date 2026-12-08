import React, { useState } from 'react';
import { View } from 'react-native';
import { useStore } from '../store';
import { Btn, Card, H1, H2, Input, T } from '../ui';

export default function DatenScreen() {
  const { S, replace } = useStore();
  const [txt, setTxt] = useState('');
  const [msg, setMsg] = useState('');
  return (
    <View>
      <H1>Daten</H1>
      <T mute>Alles bleibt nur auf diesem Gerät.</T>
      <Card>
        <H2>Backup aus der Web-App übernehmen</H2>
        <T mute>In der Web-App unter Daten auf „Backup kopieren“ tippen und hier einfügen.</T>
        <Input value={txt} onChangeText={setTxt} placeholder="Backup hier einfügen" multiline style={{ marginTop: 10, minHeight: 90 }} />
        <Btn label="Backup wiederherstellen" pri style={{ marginTop: 10 }} onPress={() => {
          try { const d = JSON.parse(txt); if (d.v !== 1) throw 0; replace(d); setTxt(''); setMsg('Übernommen: ' + d.workouts.length + ' Trainings, ' + Object.keys(d.days || {}).length + ' Tage.'); }
          catch { setMsg('Backup nicht lesbar. Bitte komplett kopieren.'); }
        }} />
        {!!msg && <T mute style={{ marginTop: 8 }}>{msg}</T>}
      </Card>
      <T mute>{S.workouts.length} Trainings, {Object.keys(S.days).length} Tage, {S.weights.length} Gewichtseinträge gespeichert.</T>
    </View>
  );
}
