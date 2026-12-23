import { Redirect, Tabs } from 'expo-router'
import { CalendarClock, Compass, House, UserRound } from '@/ui/icons'
import type { ColorValue } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Path } from 'react-native-svg'
import { useSettings, useT } from '@/lib/settings'
import { tap } from '@/ui/kit'
import { fonts, useTheme } from '@/ui/theme'

const Kundli = ({ color, size }: { color: ColorValue; size: number }) => <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M3 3h18v18H3ZM3 3l18 18M21 3 3 21M12 3l9 9-9 9-9-9Z" fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" /></Svg>

export default function TabLayout() {
  const t = useT(), c = useTheme(), edge = useSafeAreaInsets(), onboarded = useSettings((s) => s.onboarded)
  if (!onboarded) return <Redirect href="/onboarding" />
  return (
    <Tabs screenListeners={{ tabPress: () => tap() }} screenOptions={{
      headerShown: false, animation: 'fade', tabBarActiveTintColor: c.gold, tabBarInactiveTintColor: c.haze, tabBarHideOnKeyboard: true, sceneStyle: { backgroundColor: c.night },
      tabBarStyle: { backgroundColor: c.ink, borderTopColor: c.line, height: 62 + edge.bottom, paddingTop: 5 }, tabBarLabelStyle: { fontFamily: fonts.strong, fontSize: 11.5, lineHeight: 18 }, tabBarAllowFontScaling: false,
    }}>
      <Tabs.Screen name="index" options={{ title: t('Home', 'होम'), tabBarIcon: ({ color, size }) => <House color={color as string} size={size} strokeWidth={1.7} /> }} />
      <Tabs.Screen name="explore" options={{ title: t('Explore', 'खोजें'), tabBarIcon: ({ color, size }) => <Compass color={color as string} size={size} strokeWidth={1.7} /> }} />
      <Tabs.Screen name="bookings" options={{ title: t('Bookings', 'बुकिंग'), tabBarIcon: ({ color, size }) => <CalendarClock color={color as string} size={size} strokeWidth={1.7} /> }} />
      <Tabs.Screen name="kundli" options={{ title: t('Kundli', 'कुंडली'), tabBarIcon: ({ color, size }) => <Kundli color={color as string} size={size} /> }} />
      <Tabs.Screen name="profile" options={{ title: t('Profile', 'प्रोफ़ाइल'), tabBarIcon: ({ color, size }) => <UserRound color={color as string} size={size} strokeWidth={1.7} /> }} />
    </Tabs>
  )
}
