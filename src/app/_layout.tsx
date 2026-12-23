import { AnekDevanagari_400Regular, AnekDevanagari_600SemiBold } from '@expo-google-fonts/anek-devanagari'
import { Marcellus_400Regular } from '@expo-google-fonts/marcellus'
import { TiroDevanagariHindi_400Regular } from '@expo-google-fonts/tiro-devanagari-hindi'
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client'
import { useFonts } from 'expo-font'
import { Stack, type ErrorBoundaryProps } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import * as SystemUI from 'expo-system-ui'
import { useEffect, useState } from 'react'
import { View } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { KeyboardProvider } from 'react-native-keyboard-controller'
import { SafeAreaInsetsContext, SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context'
import { persistOptions, queryClient, watchDevice } from '@/lib/client'
import { DEMO, configProblem } from '@/lib/config'
import { useGuest } from '@/lib/guest'
import { registerDevice, setUpNotifications, syncReminders, watchNotifications } from '@/lib/push'
import { useBookings, useSite } from '@/lib/queries'
import { reportError, watchCrashes } from '@/lib/report'
import { useSession } from '@/lib/session'
import { useSettings, useT } from '@/lib/settings'
import { Intro } from '@/ui/Intro'
import { Empty, T, Toaster } from '@/ui/kit'
import { useTheme } from '@/ui/theme'

SplashScreen.preventAutoHideAsync().catch(() => {})
watchCrashes()

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => { reportError(error, 'screen'); SplashScreen.hideAsync().catch(() => {}) }, [error])
  const t = useT(), c = useTheme()
  return <SafeAreaProvider><View style={{ flex: 1, justifyContent: 'center', padding: 20, backgroundColor: c.night }}><Empty title={t('Something went wrong', 'कुछ गड़बड़ हुई')} text={t('Your bookings and payments are safe on our server.', 'आपकी बुकिंग और भुगतान सर्वर पर सुरक्षित हैं।')} action={t('Try again', 'फिर कोशिश करें')} onAction={retry} /></View></SafeAreaProvider>
}

/** Work that needs a signed-in person: reminders follow their bookings, and the server learns this phone's address. */
function Background() {
  const user = useSession((s) => s.user?.id), remind = useSettings((s) => s.remind), push = useSettings((s) => s.push), lang = useSettings((s) => s.lang), bookings = useBookings().data
  useEffect(() => { if (user) registerDevice() }, [user, push, lang])
  useEffect(() => { if (user && bookings) syncReminders(bookings).catch(() => {}) }, [user, bookings, remind, push, lang])
  return null
}

function Maintenance({ children }: { children: React.ReactNode }) {
  const site = useSite().data?.site, t = useT(), c = useTheme()
  if (!site?.maintenance) return <>{children}</>
  return <View style={{ flex: 1, justifyContent: 'center', padding: 20, backgroundColor: c.night }}><Empty title={t('We will be back soon', 'हम जल्द लौटेंगे')} text={site.maintenanceMessage} /></View>
}

/** Sits above every page of the demo build, so nobody can take its bookings for real ones. */
function DemoStrip({ children }: { children: React.ReactNode }) {
  const edge = useSafeAreaInsets(), t = useT()
  if (!DEMO) return <>{children}</>
  return <><View style={{ paddingTop: edge.top + 3, paddingBottom: 4, paddingHorizontal: 12, backgroundColor: '#d6b36a' }}><T size="tiny" bold center color="#171022">{t('DEMO: no real bookings or payments', 'डेमो: असली बुकिंग या भुगतान नहीं')}</T></View><SafeAreaInsetsContext.Provider value={{ ...edge, top: 0 }}><View style={{ flex: 1 }}>{children}</View></SafeAreaInsetsContext.Provider></>
}

function App() {
  const c = useTheme()
  useEffect(() => { SystemUI.setBackgroundColorAsync(c.night).catch(() => {}) }, [c.night])
  useEffect(() => watchNotifications(), [])
  if (configProblem) return <View style={{ flex: 1, justifyContent: 'center', padding: 20, backgroundColor: c.night }}><Empty title="Not configured" text={configProblem} /></View>
  return (
    <View style={{ flex: 1, backgroundColor: c.night }}>
      <StatusBar style={c.isDark && !DEMO ? 'light' : 'dark'} />
      <DemoStrip><Maintenance><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.night }, animation: 'slide_from_right', gestureEnabled: true }}>
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="onboarding" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="auth" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="pay/[id]" options={{ gestureEnabled: false }} />
      </Stack></Maintenance></DemoStrip>
      <Background />
      <Toaster />
    </View>
  )
}

export default function Root() {
  const [fonts, fontError] = useFonts({ AnekDevanagari_400Regular, AnekDevanagari_600SemiBold, Marcellus_400Regular, TiroDevanagariHindi_400Regular })
  const settings = useSettings((s) => s.ready), user = useSession((s) => s.user), [intro, setIntro] = useState(true)
  useEffect(() => {
    useSession.getState().start().catch(() => useSession.setState({ user: null }))
    useGuest.getState().load()
    setUpNotifications().catch(() => {})
    return watchDevice()
  }, [])
  const ready = (fonts || !!fontError) && settings && user !== undefined
  useEffect(() => { if (ready) SplashScreen.hideAsync().catch(() => {}) }, [ready])
  if (!ready) return null
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <KeyboardProvider>
          <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
            <App />
            {intro && <Intro onDone={() => setIntro(false)} />}
          </PersistQueryClientProvider>
        </KeyboardProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}
