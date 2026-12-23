import { useMutation } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useState } from 'react'
import { Share, View } from 'react-native'
import { TOPICS } from '@/astro/jyotish'
import { del, post } from '@/lib/api'
import { queryClient } from '@/lib/client'
import { day } from '@/lib/format'
import { useProfiles, useReports, useSite } from '@/lib/queries'
import { useSettings, useT } from '@/lib/settings'
import type { Report } from '@/lib/types'
import { Button, Card, Chip, Chips, Confirm, Empty, Load, Row, Screen, Section, Sheet, T, failed, type Ask } from '@/ui/kit'
import { Need } from '@/ui/Need'
import { Prose } from '@/ui/Prose'
import { useTheme } from '@/ui/theme'

function List() {
  const t = useT(), c = useTheme(), lang = useSettings((s) => s.lang), q = useReports(), profiles = useProfiles(), ai = useSite().data?.site.flags.ai !== false
  const [topic, setTopic] = useState('personality'), [who, setWho] = useState<number | null>(null), [open, setOpen] = useState<Report | null>(null), [ask, setAsk] = useState<Ask | null>(null), person = who ?? profiles.data?.[0]?.id
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['me', 'reports'] }), title = (k: string) => (TOPICS[k] ? t(...TOPICS[k]) : k)
  const make = useMutation({ mutationFn: () => post<{ id: number; content: string }>('/ai/report', { topic, birthProfileId: person, language: lang }, { timeout: 120_000 }), onSuccess: (r) => { refresh(); setOpen({ ...r, topic, language: lang }) }, onError: failed }), remove = useMutation({ mutationFn: (id: number) => del(`/me/reports/${id}`), onSuccess: refresh, onError: failed })
  return (
    <Screen back title={t('Reports', 'रिपोर्ट')} refresh={() => q.refetch()}>
      {ai && profiles.data && (profiles.data.length ? <Card style={{ gap: 14 }}><T size="h3">{t('Write a new report', 'नई रिपोर्ट लिखें')}</T><Chips>{Object.keys(TOPICS).map((k) => <Chip key={k} label={title(k)} on={topic === k} onPress={() => setTopic(k)} />)}</Chips>{profiles.data.length > 1 && <Chips>{profiles.data.map((p) => <Chip key={p.id} label={p.label} on={person === p.id} onPress={() => setWho(p.id)} />)}</Chips>}<Button title={make.isPending ? t('Writing, up to a minute…', 'लिखा जा रहा है…') : t('Create report', 'रिपोर्ट बनाएँ')} busy={make.isPending} onPress={() => make.mutate()} /></Card> : <Card style={{ gap: 12 }}><T>{t('Add birth details to create a report.', 'रिपोर्ट के लिए जन्म विवरण जोड़ें।')}</T><Button kind="line" title={t('Add birth details', 'जन्म विवरण जोड़ें')} onPress={() => router.push('/account/birth')} /></Card>)}
      <Section title={t('Saved reports', 'सहेजी रिपोर्ट')}><Load q={q} empty={<Empty title={t('No reports yet', 'अभी कोई रिपोर्ट नहीं')} />}>{(l) => <View style={{ gap: 12 }}>{l.map((r) => <Card key={r.id} onPress={() => setOpen(r)} label={title(r.topic)}><Row><View style={{ flex: 1 }}><T size="h3">{title(r.topic)}</T><T size="small" color={c.haze}>{[r.label, r.createdAt && day(r.createdAt, lang)].filter(Boolean).join(', ')}</T></View><Button small kind="text" title={t('Delete', 'हटाएँ')} label={`${t('Delete', 'हटाएँ')} ${title(r.topic)}`} onPress={() => setAsk({ title: t('Delete this report?', 'रिपोर्ट हटाएँ?'), text: t('It cannot be brought back.', 'इसे वापस नहीं लाया जा सकता।'), action: t('Delete', 'हटाएँ'), run: () => remove.mutate(r.id) })} /></Row></Card>)}</View>}</Load></Section>
      <Sheet open={!!open} onClose={() => setOpen(null)} title={open ? title(open.topic) : ''}>{open && <View style={{ gap: 18 }}><Prose markdown={open.content} /><T size="small" color={c.haze}>{t('Written by AI from your calculated chart. Interpretation, not certainty.', 'आपकी गणित कुंडली से AI द्वारा लिखित। व्याख्या है, निश्चितता नहीं।')}</T><Button kind="line" title={t('Share', 'साझा करें')} onPress={() => Share.share({ message: open.content }).catch(() => {})} /></View>}</Sheet><Confirm ask={ask} onClose={() => setAsk(null)} />
    </Screen>
  )
}
export default function Reports() { const t = useT(); return <Need title={t('Reports', 'रिपोर्ट')}><List /></Need> }
