import { router } from 'expo-router'
import { BookOpen, HeartHandshake, MoonStar, Sparkles } from '@/ui/icons'
import { useState } from 'react'
import { View, useWindowDimensions } from 'react-native'
import { queryClient } from '@/lib/client'
import { useServices, useSite } from '@/lib/queries'
import { useT } from '@/lib/settings'
import { ServiceCard } from '@/ui/cards'
import { Card, Chip, Chips, Empty, Load, Screen, Section, T } from '@/ui/kit'
import { GUTTER, useTheme } from '@/ui/theme'

export default function Explore() {
  const t = useT(), c = useTheme(), { width } = useWindowDimensions(), q = useServices(), flags = useSite().data?.site.flags, [only, setOnly] = useState('')
  const wide = width >= 700, tools = [
    { icon: MoonStar, title: t('Panchang and transits', 'पंचांग और गोचर'), text: t('The sky today', 'आज का आकाश'), to: '/sky', on: true }, { icon: HeartHandshake, title: t('Match two charts', 'गुण मिलान'), text: t('36-point Ashtakoota', '36 गुण अष्टकूट'), to: '/match', on: flags?.matching !== false },
    { icon: Sparkles, title: t('Ask about your chart', 'कुंडली पर प्रश्न'), text: t('AI, from your calculated chart', 'AI, आपकी गणना से'), to: '/ask', on: flags?.ai !== false }, { icon: BookOpen, title: t('Articles', 'लेख'), text: t('Jyotish, one idea at a time', 'ज्योतिष, एक-एक विचार'), to: '/articles', on: true },
  ].filter((x) => x.on)
  return (
    <Screen title={t('Explore', 'खोजें')} tab refresh={() => queryClient.refetchQueries({ queryKey: ['public'], type: 'active' })}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{tools.map((x) => <Card key={x.to} onPress={() => router.push(x.to as never)} label={x.title} style={{ width: (Math.min(width - GUTTER * 2, 680) - 12) / 2, gap: 6, padding: 16 }}><x.icon size={26} color={c.gold} strokeWidth={1.5} /><T bold style={{ marginTop: 4 }}>{x.title}</T><T size="small" color={c.haze}>{x.text}</T></Card>)}</View>
      <Section title={t('Consultations', 'परामर्श')}>
        <Load q={q} empty={<Empty title={t('No consultations are open right now', 'अभी कोई परामर्श उपलब्ध नहीं है')} />}>{(all) => { const kinds = [...new Set(all.map((s) => s.category))]; return (
          <View style={{ gap: 16 }}>
            {kinds.length > 1 && <Chips bleed><Chip label={t('All', 'सभी')} on={!only} onPress={() => setOnly('')} />{kinds.map((k) => <Chip key={k} label={k} on={only === k} onPress={() => setOnly(k)} />)}</Chips>}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>{all.filter((s) => !only || s.category === only).map((s) => <ServiceCard key={s.id} s={s} width={wide ? (Math.min(width - GUTTER * 2, 680) - 14) / 2 : width - GUTTER * 2} />)}</View>
          </View>) }}</Load>
      </Section>
    </Screen>
  )
}
