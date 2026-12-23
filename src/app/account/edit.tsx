import { useMutation } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { put } from '@/lib/api'
import { useSession } from '@/lib/session'
import { useSettings, useT } from '@/lib/settings'
import type { User } from '@/lib/types'
import { fullName, phone } from '@/lib/validate'
import { Button, Field, Screen, failed, toast } from '@/ui/kit'
import { Need } from '@/ui/Need'

function Form() {
  const t = useT(), { user, setUser } = useSession(), lang = useSettings((s) => s.lang), [f, setF] = useState({ fullName: user!.fullName, phone: user!.phone }), [tried, setTried] = useState(false)
  const badName = !fullName().safeParse(f.fullName).success, badPhone = !!f.phone && !phone().safeParse(f.phone).success
  const save = useMutation({ mutationFn: () => put<User>('/auth/me', { ...f, language: lang }), onSuccess: (u) => { setUser(u); toast(t('Profile saved', 'प्रोफ़ाइल सहेजी गई')); router.back() }, onError: failed })
  return <Screen back title={t('Edit profile', 'प्रोफ़ाइल बदलें')}><View style={{ gap: 18 }}><Field label={t('Email', 'ईमेल')} value={user!.email} editable={false} hint={t('Contact us to change your email.', 'ईमेल बदलने के लिए संपर्क करें।')} /><Field label={t('Full name', 'पूरा नाम')} value={f.fullName} maxLength={120} autoComplete="name" onChangeText={(v) => setF({ ...f, fullName: v })} error={tried && badName ? t('Enter your full name', 'पूरा नाम लिखें') : undefined} /><Field label={t('Phone', 'फ़ोन')} value={f.phone} keyboardType="phone-pad" autoComplete="tel" onChangeText={(v) => setF({ ...f, phone: v })} error={tried && badPhone ? t('Enter a valid phone number', 'सही फ़ोन नंबर लिखें') : undefined} /><Button title={t('Save', 'सहेजें')} busy={save.isPending} onPress={() => { setTried(true); if (!badName && !badPhone) save.mutate() }} /></View></Screen>
}
export default function Edit() { const t = useT(); return <Need title={t('Edit profile', 'प्रोफ़ाइल बदलें')}><Form /></Need> }
