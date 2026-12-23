import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { View } from 'react-native'
import { get } from '@/lib/api'
import { clock, dateIn } from '@/lib/format'
import { useSettings, useT } from '@/lib/settings'
import type { Astrologer } from '@/lib/types'
import { Chip, Chips, Problem, Row, Skeleton, T } from './kit'
import { useTheme } from './theme'

export type Slot = { astrologerId: number; startsAt: string }

/** Free times come from the server for one day at a time, and the server checks again when the booking is made. */
export function SlotPicker({ serviceId, astrologers, value, onChange }: { serviceId: number; astrologers: Astrologer[]; value: Slot | null; onChange: (s: Slot | null) => void }) {
  const t = useT(), c = useTheme(), lang = useSettings((s) => s.lang)
  const [who, setWho] = useState(value?.astrologerId ?? astrologers[0].id), a = astrologers.find((x) => x.id === who) ?? astrologers[0]
  const days = Array.from({ length: 21 }, (_, i) => dateIn(a.timezone, i)), [date, setDate] = useState(value ? dateIn(a.timezone, 0, new Date(value.startsAt)) : days[0])
  const q = useQuery({ queryKey: ['slots', serviceId, a.id, date], staleTime: 20_000, queryFn: () => get<string[]>('/public/slots', { serviceId, astrologerId: a.id, date }) })
  // Opens on the first day with a free time, until the person picks a day.
  const [picked, setPicked] = useState(!!value), i = days.indexOf(date), none = q.isSuccess && !q.data.length, seeking = none && !picked && i < 13
  useEffect(() => { if (seeking) setDate(days[i + 1]) }, [seeking, date]) // eslint-disable-line react-hooks/exhaustive-deps -- one step per empty answer
  const label = (d: string, i: number) => (i === 0 ? t('Today', 'आज') : i === 1 ? t('Tomorrow', 'कल') : new Date(`${d}T12:00:00Z`).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }))
  const parts = (l: string[]) => [[t('Morning', 'सुबह'), 0, 12], [t('Afternoon', 'दोपहर'), 12, 17], [t('Evening', 'शाम'), 17, 24]].map(([n, x, y]) => [n as string, l.filter((s) => { const h = new Date(s).getHours(); return h >= Number(x) && h < Number(y) })] as const).filter(([, s]) => s.length)
  return (
    <View style={{ gap: 20 }}>
      {astrologers.length > 1 && <View style={{ gap: 10 }}><T bold>{t('Astrologer', 'ज्योतिषी')}</T><Chips bleed>{astrologers.map((x) => <Chip key={x.id} label={x.name} on={x.id === a.id} onPress={() => { setWho(x.id); onChange(null) }} />)}</Chips></View>}
      <View style={{ gap: 10 }}><T bold>{t('Day', 'दिन')}</T><Chips bleed>{days.map((d, i) => <Chip key={d} label={label(d, i)} on={d === date} onPress={() => { setPicked(true); setDate(d); onChange(null) }} />)}</Chips></View>
      {q.isPending || seeking ? <Row style={{ flexWrap: 'wrap' }}>{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} width={92} height={42} radius={21} />)}</Row>
        : q.isError ? <Problem error={q.error} retry={() => q.refetch()} />
          : !q.data.length ? <T color={c.haze}>{t('No free time on this day. Try the next one.', 'इस दिन समय खाली नहीं। अगला दिन देखें।')}</T>
            : parts(q.data).map(([n, l]) => <View key={n} style={{ gap: 10 }}><T bold>{n}</T><Row style={{ flexWrap: 'wrap' }}>{l.map((s) => <Chip key={s} label={clock(s, lang)} on={value?.startsAt === s} onPress={() => onChange({ astrologerId: a.id, startsAt: s })} />)}</Row></View>)}
      <T size="small" color={c.haze}>{t('Times are shown on your phone’s clock.', 'समय आपके फ़ोन की घड़ी के अनुसार है।')}</T>
    </View>
  )
}
