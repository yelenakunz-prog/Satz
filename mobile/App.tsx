import { Barlow_400Regular, Barlow_600SemiBold } from '@expo-google-fonts/barlow';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import DatenScreen from './src/screens/DatenScreen';
import TagScreen from './src/screens/TagScreen';
import { StoreProvider, useStore } from './src/store';
import { F, useColors } from './src/theme';
import { Card, H1, T } from './src/ui';

const TABS = ['Tag', 'Woche', 'Essen', 'Training', 'Verlauf', 'Daten'] as const;
type Tab = typeof TABS[number];

function Soon({ name, items }: { name: string; items: string[] }) {
  return (
    <View>
      <H1>{name}</H1>
      <Card><T bold>Kommt im nächsten Schritt</T><T mute style={{ marginTop: 6 }}>{items.join(' · ')}</T></Card>
    </View>
  );
}

function Shell() {
  const c = useColors();
  const ins = useSafeAreaInsets();
  const { ready } = useStore();
  const [tab, setTab] = useState<Tab>('Tag');
  if (!ready) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: ins.top + 12, paddingHorizontal: 14, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        {tab === 'Tag' && <TagScreen />}
        {tab === 'Daten' && <DatenScreen />}
        {tab === 'Woche' && <Soon name="Woche" items={['Agenda', 'Sauna-Timer', 'Spagat-Routine']} />}
        {tab === 'Essen' && <Soon name="Essen" items={['Lebensmittel', 'Getränke', 'Vorlagen', 'Bedarf', 'Strichcode']} />}
        {tab === 'Training' && <Soon name="Training" items={['Push, Pull, Legs', 'Gym und Home Gym', 'Pausentimer', 'Skills', 'Laufen, Schwimmen, Ski']} />}
        {tab === 'Verlauf' && <Soon name="Verlauf" items={['Wochenrückblick', 'Fotos', 'Kraft', 'Health-Monitor', 'Zyklus und Kraft']} />}
      </ScrollView>
      <View style={{ flexDirection: 'row', borderTopWidth: 1, borderColor: c.line, backgroundColor: c.card, paddingBottom: ins.bottom }}>
        {TABS.map(t => (
          <Pressable key={t} accessibilityRole="tab" accessibilityState={{ selected: tab === t }} onPress={() => setTab(t)}
            style={{ flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: F.bodyBold, fontSize: 13, color: tab === t ? c.acc : c.mute }}>{t}</Text>
          </Pressable>
        ))}
      </View>
      <StatusBar style="auto" />
    </View>
  );
}

export default function App() {
  const [loaded] = useFonts({ Barlow_400Regular, Barlow_600SemiBold, BarlowCondensed_700Bold });
  if (!loaded) return null;
  return (
    <SafeAreaProvider>
      <StoreProvider><Shell /></StoreProvider>
    </SafeAreaProvider>
  );
}
