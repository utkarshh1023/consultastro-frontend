import { useColorScheme } from 'react-native'
import { useSettings } from '@/lib/settings'

/** The website's palette, night and sunrise. */
const dark = {
  night: '#080a14', ink: '#10172a', dusk: '#1b2140', violet: '#6d45d9', iris: '#a78bfa', gold: '#d6b36a', text: '#f5f3ef', haze: '#a9adc6', line: '#262e4b', edge: '#46507c',
  rose: '#f598a3', leaf: '#8fd9b2', goldTop: '#ecd49a', goldText: '#171022', chartBg: '#0e1430', chartLagna: '#241a52', skyA: '#2a1c69', skyB: '#10112c', isDark: true,
}
const light: typeof dark = {
  night: '#f5f6fc', ink: '#ffffff', dusk: '#e5e8f8', violet: '#5a35c4', iris: '#5a35c4', gold: '#855a0c', text: '#14183a', haze: '#4d5376', line: '#d0d6ea', edge: '#8d96c0',
  rose: '#b3263a', leaf: '#17694a', goldTop: '#2b2675', goldText: '#ffffff', chartBg: '#ffffff', chartLagna: '#fdeccb', skyA: '#ffe2bd', skyB: '#dbe4fb', isDark: false,
}
export type Theme = typeof dark

export function useTheme(): Theme {
  const choice = useSettings((s) => s.theme), system = useColorScheme()
  return (choice === 'system' ? system !== 'light' : choice === 'dark') ? dark : light
}

export const GUTTER = 20
export const fonts = { display: 'Marcellus_400Regular', displayHi: 'TiroDevanagariHindi_400Regular', body: 'AnekDevanagari_400Regular', strong: 'AnekDevanagari_600SemiBold' }
