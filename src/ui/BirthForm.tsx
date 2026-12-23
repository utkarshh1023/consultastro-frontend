import { useQuery } from '@tanstack/react-query'
import { MapPin } from '@/ui/icons'
import { useEffect, useRef, useState } from 'react'
import { Pressable, View, type TextInput } from 'react-native'
import { get } from '@/lib/api'
import { fromProfile, placeName, useProfiles } from '@/lib/queries'
import { useSettings, useT } from '@/lib/settings'
import type { Birth, Place } from '@/lib/types'
import { toDate, toTime } from '@/lib/validate'
import { Button, Chip, Chips, Field, Row, T } from './kit'
import { useTheme } from './theme'

type InputRef = React.ComponentRef<typeof TextInput>

function PlaceField({ value, onChange, error }: { value: Place | null; onChange: (p: Place | null) => void; error?: string }) {
  const c = useTheme(), t = useT(), lang = useSettings((s) => s.lang)
  const [text, setText] = useState(value ? placeName(value) : ''), [q, setQ] = useState('')
  useEffect(() => { const id = setTimeout(() => setQ(value ? '' : text.trim()), 300); return () => clearTimeout(id) }, [text, value])
  const found = useQuery({ queryKey: ['places', q], enabled: q.length >= 2, staleTime: Infinity, queryFn: () => get<Place[]>('/public/places', { q }) })
  return (
    <View style={{ gap: 6 }}>
      <Field label={t('Place of birth', 'जन्म स्थान')} placeholder={t('Type a town, then choose it', 'शहर लिखें, फिर चुनें')} value={text} autoCorrect={false} onChangeText={(s) => { setText(s); if (value) onChange(null) }} error={error} right={value ? <MapPin size={18} color={c.leaf} style={{ marginRight: 14 }} /> : undefined}
        hint={value ? `${value.latitude.toFixed(4)}, ${value.longitude.toFixed(4)}  ·  ${value.timezone}` : undefined} />
      {!value && q.length >= 2 && (
        <View style={{ borderWidth: 1, borderColor: c.line, borderRadius: 14, overflow: 'hidden' }}>
          {found.isPending ? <T color={c.haze} style={{ padding: 14 }}>{t('Searching…', 'खोज रहे हैं…')}</T>
            : found.isError ? <T color={c.rose} style={{ padding: 14 }}>{t('Places need a connection. Try again.', 'स्थान के लिए इंटरनेट चाहिए।')}</T>
              : !found.data?.length ? <T color={c.haze} style={{ padding: 14 }}>{t('Not found. Try the nearest larger town.', 'नहीं मिला। पास का बड़ा शहर लिखें।')}</T>
                : found.data.map((p, i) => (
                  <Pressable key={`${p.name}${p.latitude}${p.longitude}`} accessibilityRole="button" testID={`place-${i}`} onPress={() => { onChange(p); setText(placeName(p)) }} style={({ pressed }) => ({ padding: 14, minHeight: 48, backgroundColor: pressed ? c.dusk : c.ink, borderTopWidth: i ? 1 : 0, borderTopColor: c.line })}>
                    <T>{lang === 'hi' && p.hindi ? `${p.hindi} (${p.name})` : p.name}, <T color={c.haze}>{p.country}</T></T>
                  </Pressable>))}
        </View>
      )}
    </View>
  )
}

const split = (b?: Birth | null) => {
  const [y = '', m = '', d = ''] = b?.date.split('-') ?? [], [h = '', min = ''] = b?.time.split(':') ?? [], n = Number(h)
  return { d, m, y, h: h ? String(n % 12 || 12) : '', min, half: (n >= 12 ? 'PM' : 'AM') as 'AM' | 'PM' }
}

/** Date and time are typed: scrolling a calendar back to 1962 is slower and easier to get wrong. */
export function BirthForm({ initial, action, onSubmit, busy, saved = true, named = true }: { initial?: Birth | null; action: string; onSubmit: (b: Birth) => void; busy?: boolean; saved?: boolean; named?: boolean }) {
  const t = useT(), c = useTheme(), profiles = useProfiles()
  const [f, setF] = useState(() => ({ ...split(initial), label: initial?.label ?? '' })), [place, setPlace] = useState<Place | null>(initial?.place ?? null)
  const [key, setKey] = useState(0), [tried, setTried] = useState(false)
  const month = useRef<InputRef>(null), year = useRef<InputRef>(null), minute = useRef<InputRef>(null)
  const date = toDate(f.d, f.m, f.y), time = toTime(f.h, f.min, f.half)
  const num = (k: 'd' | 'm' | 'y' | 'h' | 'min', max: number, next?: React.RefObject<InputRef | null>) => ({ value: f[k], keyboardType: 'number-pad' as const, maxLength: max, onChangeText: (s: string) => { const v = s.replace(/\D/g, ''); setF((x) => ({ ...x, [k]: v })); if (v.length === max) next?.current?.focus() } })
  const use = (b: Birth) => { setF({ ...split(b), label: b.label }); setPlace(b.place); setKey((k) => k + 1) }
  const submit = () => { setTried(true); if (date && time && place) onSubmit({ label: f.label.trim(), date, time, place }) }
  return (
    <View style={{ gap: 18 }}>
      {saved && !!profiles.data?.length && <View style={{ gap: 8 }}><T size="small" bold color={c.haze}>{t('Use saved details', 'सहेजे विवरण चुनें')}</T><Chips bleed>{profiles.data.map((p) => <Chip key={p.id} label={p.label} onPress={() => use(fromProfile(p))} />)}</Chips></View>}
      {named && <Field label={t('Name', 'नाम')} value={f.label} onChangeText={(label) => setF((x) => ({ ...x, label }))} maxLength={120} autoComplete="name" />}
      <View style={{ gap: 6 }}>
        <Row style={{ alignItems: 'flex-end' }}>
          <View style={{ flex: 1 }}><Field label={t('Day', 'दिन')} placeholder="DD" {...num('d', 2, month)} /></View>
          <View style={{ flex: 1 }}><Field ref={month} label={t('Month', 'माह')} placeholder="MM" {...num('m', 2, year)} /></View>
          <View style={{ flex: 1.4 }}><Field ref={year} label={t('Year', 'वर्ष')} placeholder="YYYY" {...num('y', 4)} /></View>
        </Row>
        {tried && !date && <T size="small" color={c.rose}>{t('Enter a real date between 1800 and today', '1800 से आज के बीच की सही तिथि लिखें')}</T>}
      </View>
      <View style={{ gap: 6 }}>
        <Row style={{ alignItems: 'flex-end' }}>
          <View style={{ flex: 1 }}><Field label={t('Hour', 'घंटा')} placeholder="HH" {...num('h', 2, minute)} /></View>
          <View style={{ flex: 1 }}><Field ref={minute} label={t('Minute', 'मिनट')} placeholder="MM" {...num('min', 2)} /></View>
          <Row style={{ flex: 1.4, gap: 6, height: 54 }}>{(['AM', 'PM'] as const).map((h) => <Chip key={h} label={h} on={f.half === h} onPress={() => setF((x) => ({ ...x, half: h }))} />)}</Row>
        </Row>
        {tried && !time ? <T size="small" color={c.rose}>{t('Enter the time on a 12-hour clock, such as 6:30', 'समय लिखें, जैसे 6:30')}</T> : <T size="small" color={c.haze}>{t('As on the birth certificate. Four minutes can change the Lagna degree by one.', 'जन्म प्रमाणपत्र के अनुसार। चार मिनट से लग्न एक अंश बदल सकता है।')}</T>}
      </View>
      <PlaceField key={key} value={place} onChange={setPlace} error={tried && !place ? t('Choose a place from the list', 'सूची से स्थान चुनें') : undefined} />
      <Button title={action} onPress={submit} busy={busy} />
    </View>
  )
}
