import Constants, { ExecutionEnvironment } from 'expo-constants'
import * as Device from 'expo-device'
import * as Notifications from 'expo-notifications'
import { router } from 'expo-router'
import { Platform } from 'react-native'
import { del, post } from './api'
import { queryClient } from './client'
import { EAS_PROJECT_ID } from './config'
import { clock } from './format'
import { routeFor } from './links'
import { onSignOut, useSession } from './session'
import { tr, useSettings } from './settings'
import type { Booking } from './types'

const native = Platform.OS !== 'web'
const expoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient
let token: string | null = null

export async function setUpNotifications() {
  if (!native) return
  Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }) })
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('bookings', { name: tr('Bookings and payments', 'बुकिंग और भुगतान'), importance: Notifications.AndroidImportance.HIGH, lightColor: '#d6b36a' })
    await Notifications.setNotificationChannelAsync('news', { name: tr('Announcements', 'घोषणाएँ'), importance: Notifications.AndroidImportance.DEFAULT })
  }
}

export async function allowed() {
  return native && (await Notifications.getPermissionsAsync()).granted
}

/** Asks only when the person has just done something notifications help with. Returns whether they are on. */
export async function askPermission() {
  if (!native) return false
  const now = await Notifications.getPermissionsAsync()
  const ok = now.granted || (now.canAskAgain && (await Notifications.requestPermissionsAsync()).granted)
  useSettings.getState().set({ push: ok })
  if (ok) await registerDevice()
  return ok
}

/** Tells the server where to reach this phone. Needs an account, a real phone and a build with an EAS project. */
export async function registerDevice() {
  if (!native || expoGo || !Device.isDevice || !EAS_PROJECT_ID || !useSession.getState().user || !useSettings.getState().push || !(await allowed())) return
  try {
    token = (await Notifications.getExpoPushTokenAsync({ projectId: EAS_PROJECT_ID })).data
    await post('/me/devices', { token, platform: Platform.OS, language: useSettings.getState().lang })
  } catch { /* tried again at the next start */ }
}
export async function forgetDevice() {
  if (token) await del(`/me/devices?token=${encodeURIComponent(token)}`)
  token = null
}
onSignOut(async () => {
  await Promise.all([forgetDevice(), native ? clearReminders() : undefined])
})

const REMINDER = 'reminder-'
async function clearReminders() {
  const all = await Notifications.getAllScheduledNotificationsAsync()
  await Promise.all(all.filter((n) => n.identifier.startsWith(REMINDER)).map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)))
}

/** An hour before each confirmed consultation, set on the phone itself so it works without a connection. */
export async function syncReminders(bookings: Booking[]) {
  if (!native || !(await allowed())) return
  await clearReminders()
  if (!useSettings.getState().remind) return
  const { lang } = useSettings.getState()
  for (const b of bookings) {
    const at = b.startsAt && b.bookingStatus === 'CONFIRMED' ? Date.parse(b.startsAt) - 3_600_000 : 0
    if (at > Date.now()) await Notifications.scheduleNotificationAsync({
      identifier: REMINDER + b.id,
      content: { title: tr('Your consultation is in one hour', 'आपका परामर्श एक घंटे में है'), body: `${b.serviceName}, ${clock(b.startsAt!, lang)}`, data: { url: '/bookings' } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: 'bookings' },
    })
  }
}

/** Opens the page a tapped notification is about, and refreshes bookings when one arrives. */
export function watchNotifications() {
  if (!native) return () => {}
  const open = (r: Notifications.NotificationResponse | null) => {
    const to = typeof r?.notification.request.content.data?.url === 'string' ? routeFor(r.notification.request.content.data.url) : null
    if (to) router.push(to as never)
  }
  open(Notifications.getLastNotificationResponse())
  Notifications.clearLastNotificationResponse()
  const a = Notifications.addNotificationResponseReceivedListener(open)
  const b = Notifications.addNotificationReceivedListener(() => { queryClient.invalidateQueries({ queryKey: ['me'], predicate: (q) => q.queryKey[1] !== 'chart' }) })
  return () => { a.remove(); b.remove() }
}
