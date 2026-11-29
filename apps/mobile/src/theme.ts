import { useColorScheme } from 'react-native';

/** "Buzdolabı kapağı" kimliği: patlıcan moru kapak, safran, domates ve nane mıknatıslar */
export const brand = {
  fridge: '#3A1F4D',
  fridgeDeep: '#2A1539',
  fridgeInk: '#F7F0FB',
  fridgeMuted: 'rgba(247,240,251,0.62)',
  saffron: '#FFC23C',
  tomato: '#FF8A6D',
  mint: '#9BE3C0',
  sky: '#A6D6FF',
  lilac: '#DCC8FF',
  onTone: '#24132F',
};

const light = {
  bg: '#EDF2EE',
  surface: '#FFFFFF',
  ink: '#24132F',
  muted: '#6B5E73',
  line: 'rgba(36,19,47,0.12)',
  soft: 'rgba(36,19,47,0.05)',
  ok: '#1F8A4C',
  warn: '#C24410',
};

const dark: typeof light = {
  bg: '#130B19',
  surface: '#1F1528',
  ink: '#F4EEF8',
  muted: '#B3A6BC',
  line: 'rgba(244,238,248,0.12)',
  soft: 'rgba(244,238,248,0.06)',
  ok: '#5FD892',
  warn: '#FF8A5C',
};

export type Colors = typeof light;

export function useColors(): { colors: Colors; isDark: boolean } {
  const isDark = useColorScheme() === 'dark';
  return { colors: isDark ? dark : light, isDark };
}

export const MAGNET_TONES = [brand.saffron, brand.tomato, brand.mint, brand.sky, brand.lilac];

/** Malzeme adından sabit bir eğim ve renk */
export function magnetStyle(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return { color: MAGNET_TONES[Math.abs(h) % MAGNET_TONES.length], tilt: ((Math.abs(h) % 9) - 4) * 0.9 };
}
