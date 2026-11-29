import { useColorScheme } from 'react-native';

/** iOS sistem renklerinden esinlenen açık ve koyu palet */
const light = {
  bg: '#F2F2F7',
  surface: '#FFFFFF',
  fill: 'rgba(118,118,128,0.12)',
  fillStrong: 'rgba(118,118,128,0.2)',
  label: '#1C1C1E',
  secondary: '#6E6E73',
  tertiary: '#AEAEB2',
  separator: 'rgba(60,60,67,0.18)',
  accent: '#007AFF',
  onAccent: '#FFFFFF',
  green: '#248A3D',
  orange: '#C93400',
  tip: 'rgba(52,199,89,0.12)',
  segOn: '#FFFFFF',
  switchOn: '#34C759',
};

const dark: typeof light = {
  bg: '#000000',
  surface: '#1C1C1E',
  fill: 'rgba(118,118,128,0.24)',
  fillStrong: 'rgba(118,118,128,0.36)',
  label: '#F5F5F7',
  secondary: '#98989D',
  tertiary: '#636366',
  separator: 'rgba(84,84,88,0.6)',
  accent: '#0A84FF',
  onAccent: '#FFFFFF',
  green: '#30D158',
  orange: '#FF9F0A',
  tip: 'rgba(48,209,88,0.14)',
  segOn: '#636366',
  switchOn: '#30D158',
};

export type Colors = typeof light;

export function useColors(): { colors: Colors; isDark: boolean } {
  const isDark = useColorScheme() === 'dark';
  return { colors: isDark ? dark : light, isDark };
}
