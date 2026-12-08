import { useColorScheme } from 'react-native';

const light = { bg: '#f2efe9', card: '#fffdf9', line: '#ddd7cd', ink: '#16181b', mute: '#6b6760', acc: '#d9432a', ok: '#2f7d55' };
const dark = { bg: '#16181b', card: '#202328', line: '#30343b', ink: '#f2efe9', mute: '#9a9ea6', acc: '#ff5a3c', ok: '#5fc28f' };
export type Colors = typeof light;

export function useColors(): Colors {
  return useColorScheme() === 'light' ? light : dark;
}

export const F = {
  head: 'BarlowCondensed_700Bold',
  body: 'Barlow_400Regular',
  bodyBold: 'Barlow_600SemiBold',
};
