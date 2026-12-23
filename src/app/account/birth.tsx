import { useMutation } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { HouseMark } from '@/astro/drawing'
import { del } from '@/lib/api'
import { queryClient } from '@/lib/client'
import { useDraft } from '@/lib/draft'
import { fromProfile, saveProfile, useProfiles } from '@/lib/queries'
import { useT } from '@/lib/settings'
import type { Birth } from '@/lib/types'
import { BirthForm } from '@/ui/BirthForm'
import { Button, Card, Confirm, Empty, Load, Row, Screen, Sheet, T, failed, toast, type Ask } from '@/ui/kit'
import { Need } from '@/ui/Need'
import { useTheme } from '@/ui/theme'

function List() {
  const t = useT(), c = useTheme(), q = useProfiles(), setBirth = useDraft((s) => s.setBirth), [adding, setAdding] = useState(false), [ask, setAsk] = useState<Ask | null>(null)
  const done = () => { setAdding(false); queryClient.invalidateQueries({ queryKey: ['me', 'profiles'] }) }
  const add = useMutation({ mutationFn: (b: Birth) => saveProfile(b, b.label || t('My chart', 'मेरी कुंडली')), onSuccess: () => { done(); toast(t('Saved', 'सहेजा गया')) }, onError: failed }), remove = useMutation({ mutationFn: (id: number) => del(`/me/birth-profiles/${id}`), onSuccess: done, onError: failed })
  return (
    <Screen back title={t('Birth details', 'जन्म विवरण')} refresh={() => q.refetch()} footer={<Button title={t('Add a person', 'व्यक्ति जोड़ें')} onPress={() => setAdding(true)} />}>
      <Load q={q} empty={<Empty art={<HouseMark houses={[1]} size={92} color={c.gold} />} title={t('Add yourself first', 'पहले अपना विवरण जोड़ें')} text={t('Then family members, if you wish. Your Kundli, reports and answers all use these.', 'फिर चाहें तो परिवार का। कुंडली, रिपोर्ट और उत्तर इन्हीं पर आधारित हैं।')} />}>{(l) => <View style={{ gap: 12 }}>{l.map((p) => <Card key={p.id} style={{ gap: 4 }}><T size="h3">{p.label}</T><T color={c.haze}>{p.birthDate.split('-').reverse().join('-')}, {p.birthTime.slice(0, 5)}</T><T color={c.haze}>{p.place}</T><Row style={{ marginTop: 8 }}><Button small title={t('Open Kundli', 'कुंडली खोलें')} onPress={() => { setBirth(fromProfile(p)); router.push('/chart') }} /><Button small kind="text" title={t('Delete', 'हटाएँ')} label={`${t('Delete', 'हटाएँ')} ${p.label}`} onPress={() => setAsk({ title: t(`Delete ${p.label}?`, `${p.label} हटाएँ?`), text: t('Saved reports stay in your account.', 'सहेजी रिपोर्ट बनी रहेंगी।'), action: t('Delete', 'हटाएँ'), run: () => remove.mutate(p.id) })} /></Row></Card>)}</View>}</Load>
      <Sheet open={adding} onClose={() => setAdding(false)} title={t('Add birth details', 'जन्म विवरण जोड़ें')}><BirthForm saved={false} busy={add.isPending} action={t('Save', 'सहेजें')} onSubmit={(b) => add.mutate(b)} /></Sheet><Confirm ask={ask} onClose={() => setAsk(null)} />
    </Screen>
  )
}
export default function BirthPage() { const t = useT(); return <Need title={t('Birth details', 'जन्म विवरण')}><List /></Need> }
