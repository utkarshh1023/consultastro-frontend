import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { View } from 'react-native'
import { del, get, post } from '@/lib/api'
import { queryClient } from '@/lib/client'
import { SITE_URL } from '@/lib/config'
import { when } from '@/lib/format'
import { openLink } from '@/lib/links'
import { useSession } from '@/lib/session'
import { useSettings, useT } from '@/lib/settings'
import { password } from '@/lib/validate'
import { Button, Field, Load, Row, Screen, Section, T, failed, toast } from '@/ui/kit'
import { Need } from '@/ui/Need'
import { useTheme } from '@/ui/theme'

type Device = { id: string; ip: string | null; userAgent: string | null; lastSeenAt: string; current: number | boolean }
const device = (ua: string | null) => (/consultASTRO/i.test(ua ?? '') ? 'consultASTRO app' : [/(Edg|OPR|Chrome|Firefox|Safari|okhttp|CFNetwork)/.exec(ua ?? '')?.[1], /(Windows|Android|iPhone|iPad|Mac OS|Linux)/.exec(ua ?? '')?.[1]].filter(Boolean).join(', ').replace('okhttp', 'Android app').replace('CFNetwork', 'iPhone app') || 'Unknown device')

function Page() {
  const t = useT(), c = useTheme(), lang = useSettings((s) => s.lang), totp = useSession((s) => s.user!.totpEnabled), [f, setF] = useState({ currentPassword: '', newPassword: '' }), [tried, setTried] = useState(false), rule = password().safeParse(f.newPassword)
  const q = useQuery({ queryKey: ['me', 'sessions'], queryFn: () => get<Device[]>('/auth/sessions') })
  const change = useMutation({ mutationFn: () => post('/auth/password', f), onSuccess: () => { setF({ currentPassword: '', newPassword: '' }); setTried(false); q.refetch(); toast(t('Password changed. Other devices were signed out.', 'पासवर्ड बदल गया। अन्य उपकरण साइन आउट हुए।')) }, onError: failed }), end = useMutation({ mutationFn: (id: string) => del(`/auth/sessions/${id}`), onSuccess: () => queryClient.invalidateQueries({ queryKey: ['me', 'sessions'] }), onError: failed })
  return (
    <Screen back title={t('Security', 'सुरक्षा')} refresh={() => q.refetch()}>
      <View style={{ gap: 16 }}><T size="h2">{t('Change password', 'पासवर्ड बदलें')}</T><Field label={t('Current password', 'वर्तमान पासवर्ड')} secureTextEntry autoComplete="current-password" autoCapitalize="none" value={f.currentPassword} onChangeText={(v) => setF({ ...f, currentPassword: v })} /><Field label={t('New password', 'नया पासवर्ड')} secureTextEntry autoComplete="new-password" autoCapitalize="none" value={f.newPassword} onChangeText={(v) => setF({ ...f, newPassword: v })} error={tried && !rule.success ? rule.error.issues[0].message : undefined} hint={t('At least 8 characters', 'कम से कम 8 अक्षर')} /><Button title={t('Change password', 'पासवर्ड बदलें')} disabled={!f.currentPassword || !f.newPassword} busy={change.isPending} onPress={() => { setTried(true); if (rule.success) change.mutate() }} /></View>
      <Section title={t('Two-factor sign-in', 'दो-चरणीय सुरक्षा')}><T color={c.haze}>{totp ? t('On. A code from your authenticator app is needed at every sign-in.', 'चालू। हर साइन इन पर ऐप का कोड लगेगा।') : t('Off. You can set it up on the website under Security.', 'बंद। इसे वेबसाइट पर सुरक्षा में चालू करें।')}</T>{!!SITE_URL && <Button kind="line" title={t('Open the website', 'वेबसाइट खोलें')} onPress={() => openLink('/dashboard/security')} style={{ marginTop: 12 }} />}</Section>
      <Section title={t('Signed-in devices', 'साइन इन उपकरण')}><Load q={q}>{(l) => l.map((s) => <Row key={s.id} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: c.line }}><View style={{ flex: 1 }}><T bold>{device(s.userAgent)}</T><T size="small" color={c.haze}>{when(s.lastSeenAt, lang)}</T></View>{s.current ? <T size="small" bold color={c.leaf}>{t('This phone', 'यह फ़ोन')}</T> : <Button small kind="line" title={t('Sign out', 'साइन आउट')} onPress={() => end.mutate(s.id)} />}</Row>)}</Load></Section>
    </Screen>
  )
}
export default function Security() { const t = useT(); return <Need title={t('Security', 'सुरक्षा')}><Page /></Need> }
