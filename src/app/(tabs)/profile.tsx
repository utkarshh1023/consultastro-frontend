import { router } from 'expo-router'
import * as Application from 'expo-application'
import { Bell, Bookmark, ChevronRight, CircleHelp, CreditCard, FileText, LogOut, Orbit, Settings, Shield, UserRound, type LucideIcon } from '@/ui/icons'
import { useState } from 'react'
import { View } from 'react-native'
import { useSession } from '@/lib/session'
import { useT } from '@/lib/settings'
import { Button, Card, Confirm, Row, Screen, T, Tap, toast, type Ask } from '@/ui/kit'
import { useTheme } from '@/ui/theme'

export default function Profile() {
  const t = useT(), c = useTheme(), { user, signOut } = useSession(), [ask, setAsk] = useState<Ask | null>(null)
  const item = (Icon: LucideIcon, label: string, to: string) => <Tap key={to} accessibilityLabel={label} onPress={() => router.push(to as never)} scale={0.99} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 58, paddingHorizontal: 18, borderBottomWidth: 1, borderBottomColor: c.line }}><Icon size={21} color={c.gold} strokeWidth={1.6} /><T style={{ flex: 1 }}>{label}</T><ChevronRight size={18} color={c.haze} /></Tap>
  const group = (items: React.ReactNode[]) => <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: 18, overflow: 'hidden', backgroundColor: c.ink, marginBottom: -1 }}>{items}</View>
  return (
    <Screen title={t('Profile', 'प्रोफ़ाइल')} tab>
      <View style={{ gap: 18 }}>
        {user ? <Card onPress={() => router.push('/account/edit')} label={t('Edit profile', 'प्रोफ़ाइल बदलें')}><Row style={{ gap: 16 }}><View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: c.violet, alignItems: 'center', justifyContent: 'center' }}><T size="h2" color="#fff">{user.fullName.trim().charAt(0).toUpperCase()}</T></View><View style={{ flex: 1 }}><T size="h3">{user.fullName}</T><T size="small" color={c.haze} numberOfLines={1}>{user.email}</T></View><ChevronRight size={18} color={c.haze} /></Row></Card>
          : <Card style={{ gap: 8 }}><T size="h2">{t('Keep everything together', 'सब कुछ एक जगह')}</T><T color={c.haze}>{t('One account for this app and the website: bookings, birth details, receipts and reports.', 'ऐप और वेबसाइट का एक ही खाता: बुकिंग, जन्म विवरण, रसीदें और रिपोर्ट।')}</T><Button title={t('Sign in or create account', 'साइन इन करें या खाता बनाएँ')} onPress={() => router.push('/auth')} style={{ marginTop: 8 }} /></Card>}
        {user && group([item(Orbit, t('Birth details', 'जन्म विवरण'), '/account/birth'), item(FileText, t('Reports', 'रिपोर्ट'), '/account/reports'), item(CreditCard, t('Payments and receipts', 'भुगतान और रसीदें'), '/account/payments'), item(Bell, t('Notifications', 'सूचनाएँ'), '/account/notifications'), item(Shield, t('Security', 'सुरक्षा'), '/account/security'), item(UserRound, t('Privacy and account', 'निजता और खाता'), '/account/privacy')])}
        {group([item(Bookmark, t('Saved articles', 'सहेजे लेख'), '/articles?saved=1'), item(Settings, t('Language and appearance', 'भाषा और रूप'), '/account/settings'), item(CircleHelp, t('Help and contact', 'सहायता और संपर्क'), '/support')])}
        {user && <Button kind="line" icon={<LogOut size={18} color={c.text} />} title={t('Sign out', 'साइन आउट')} onPress={() => setAsk({ title: t('Sign out?', 'साइन आउट करें?'), text: t('Your bookings and charts stay in your account.', 'बुकिंग और कुंडली खाते में रहेंगी।'), action: t('Sign out', 'साइन आउट'), run: () => { signOut().then(() => toast(t('Signed out', 'साइन आउट हुए'))) } })} />}
        <T size="tiny" color={c.haze} center>consultASTRO {Application.nativeApplicationVersion ?? ''}</T>
      </View>
      <Confirm ask={ask} onClose={() => setAsk(null)} />
    </Screen>
  )
}
