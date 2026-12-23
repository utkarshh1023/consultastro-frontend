import { useEffect, useState } from 'react'
import { AppState, Linking, Platform, Switch, View } from 'react-native'
import { when } from '@/lib/format'
import { allowed, askPermission, forgetDevice } from '@/lib/push'
import { useNotices } from '@/lib/queries'
import { useSettings, useT } from '@/lib/settings'
import { Button, Card, Empty, Load, Row, Screen, Section, T } from '@/ui/kit'
import { Need } from '@/ui/Need'
import { useTheme } from '@/ui/theme'

function List() {
  const t = useT(), c = useTheme(), { lang, remind, push, set } = useSettings(), q = useNotices(), [ok, setOk] = useState<boolean | null>(null)
  useEffect(() => { const look = () => { allowed().then(setOk).catch(() => setOk(false)) }; look(); const s = AppState.addEventListener('change', (x) => { if (x === 'active') look() }); return () => s.remove() }, [])
  useEffect(() => { if (q.data?.[0]) set({ noticesSeenAt: q.data[0].createdAt }) }, [q.data, set])
  const toggle = (label: string, hint: string, value: boolean, onChange: (v: boolean) => void) => <Row style={{ minHeight: 60 }}><View style={{ flex: 1 }}><T bold>{label}</T><T size="small" color={c.haze}>{hint}</T></View><Switch accessibilityLabel={label} value={value} onValueChange={onChange} trackColor={{ true: c.violet, false: c.edge }} thumbColor="#fff" /></Row>
  return (
    <Screen back title={t('Notifications', 'सूचनाएँ')} refresh={() => q.refetch()}>
      {ok === false && Platform.OS !== 'web' ? <Card style={{ gap: 10 }}><T size="h3">{t('Notifications are off', 'सूचनाएँ बंद हैं')}</T><T color={c.haze}>{t('Turn them on for confirmations and reminders.', 'पुष्टि और याद दिलाने के लिए चालू करें।')}</T><Button title={t('Turn on', 'चालू करें')} onPress={() => askPermission().then((x) => { setOk(x); if (!x) Linking.openSettings().catch(() => {}) })} /></Card>
        : <Card style={{ gap: 8 }}>{toggle(t('Reminder an hour before', 'एक घंटा पहले याद दिलाएँ'), t('Set on this phone', 'इसी फ़ोन पर'), remind, (v) => set({ remind: v }))}{toggle(t('Updates from us', 'हमारी ओर से सूचनाएँ'), t('Bookings, payments, reports, announcements', 'बुकिंग, भुगतान, रिपोर्ट, घोषणाएँ'), push, (v) => { set({ push: v }); if (v) askPermission(); else forgetDevice().catch(() => {}) })}</Card>}
      <Section title={t('Recent', 'हाल की')}><Load q={q} empty={<Empty title={t('Nothing yet', 'अभी कुछ नहीं')} text={t('Booking and payment updates will be listed here.', 'बुकिंग और भुगतान की सूचनाएँ यहाँ दिखेंगी।')} />}>{(l) => <View style={{ gap: 12 }}>{l.map((n) => <Card key={n.id} style={{ gap: 4 }}><T bold>{n.subject}</T><T color={c.haze}>{n.body}</T><T size="tiny" color={c.gold}>{when(n.createdAt, lang)}</T></Card>)}</View>}</Load></Section>
    </Screen>
  )
}
export default function Notifications() { const t = useT(); return <Need title={t('Notifications', 'सूचनाएँ')}><List /></Need> }
