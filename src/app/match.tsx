import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import { post } from '@/lib/api'
import { birthBody, placeName } from '@/lib/queries'
import { useT } from '@/lib/settings'
import type { Birth, Match } from '@/lib/types'
import { BirthForm } from '@/ui/BirthForm'
import { Button, Card, Line, Row, Screen, T, failed } from '@/ui/kit'
import { useTheme } from '@/ui/theme'

const KOOTA: Record<string, [string, string, string]> = { Varna: ['Outlook', 'वर्ण', 'दृष्टिकोण'], Vashya: ['Mutual pull', 'वश्य', 'आकर्षण'], Tara: ['Wellbeing', 'तारा', 'कुशल'], Yoni: ['Intimacy', 'योनि', 'निकटता'], 'Graha Maitri': ['Friendship', 'ग्रह मैत्री', 'मित्रता'], Gana: ['Temperament', 'गण', 'स्वभाव'], Bhakoot: ['Family and prosperity', 'भकूट', 'परिवार और समृद्धि'], Nadi: ['Health and children', 'नाड़ी', 'स्वास्थ्य और संतान'] }

export default function MatchPage() {
  const t = useT(), c = useTheme(), [groom, setGroom] = useState<Birth | null>(null), [bride, setBride] = useState<Birth | null>(null), [edit, setEdit] = useState<'groom' | 'bride' | null>('groom')
  const run = useMutation({ mutationFn: (p: { groom: Birth; bride: Birth }) => post<Match>('/kundli/match', { groom: birthBody(p.groom), bride: birthBody(p.bride) }), onError: failed }), r = run.data
  const person = (who: 'groom' | 'bride', b: Birth | null) => b && edit !== who && <Card style={{ gap: 2 }}><Row style={{ justifyContent: 'space-between' }}><View style={{ flex: 1 }}><T size="small" color={c.haze}>{who === 'groom' ? t('Groom', 'वर') : t('Bride', 'वधू')}</T><T bold>{b.label || b.date}</T><T size="small" color={c.haze}>{b.date}, {b.time}, {placeName(b.place)}</T></View><Button kind="text" small title={t('Change', 'बदलें')} onPress={() => { setEdit(who); run.reset() }} /></Row></Card>
  const L = 2 * Math.PI * 70
  return (
    <Screen back title={t('Match two charts', 'गुण मिलान')}>
      <View style={{ gap: 18 }}>
        {person('groom', groom)}
        {edit === 'groom' && <><T size="h2">{t('Groom’s birth details', 'वर का जन्म विवरण')}</T><BirthForm key="groom" initial={groom} action={t('Continue', 'आगे बढ़ें')} onSubmit={(b) => { setGroom(b); setEdit(bride ? null : 'bride') }} /></>}
        {person('bride', bride)}
        {edit === 'bride' && <><T size="h2">{t('Bride’s birth details', 'वधू का जन्म विवरण')}</T><BirthForm key="bride" initial={bride} action={t('Continue', 'आगे बढ़ें')} onSubmit={(b) => { setBride(b); setEdit(null); if (groom) run.mutate({ groom, bride: b }) }} /></>}
        {groom && bride && !edit && !r && <Button title={t('Compare', 'मिलान करें')} busy={run.isPending} onPress={() => run.mutate({ groom, bride })} />}
        {r && <>
          <View style={{ alignItems: 'center', justifyContent: 'center', height: 180 }} accessible accessibilityLabel={t(`${r.total} of ${r.max} points`, `${r.max} में से ${r.total} गुण`)}><Svg width={170} height={170} viewBox="0 0 160 160" style={{ position: 'absolute' }}><Circle cx={80} cy={80} r={70} fill="none" stroke={c.line} strokeWidth={8} /><Circle cx={80} cy={80} r={70} fill="none" stroke={c.gold} strokeWidth={8} strokeLinecap="round" strokeDasharray={[(L * r.total) / r.max, L]} transform="rotate(-90 80 80)" /></Svg><T size="hero" sans bold>{r.total}</T><T color={c.haze}>{t(`of ${r.max}`, `${r.max} में से`)}</T></View>
          <Card style={{ paddingVertical: 6 }}>{r.kootas.map((k) => <Line key={k.name} label={KOOTA[k.name] ? t(`${k.name}: ${KOOTA[k.name][0]}`, `${KOOTA[k.name][1]}: ${KOOTA[k.name][2]}`) : k.name} value={`${k.points} / ${k.max}`} />)}<Line label={t('Manglik, groom', 'मांगलिक, वर')} value={r.groomManglik ? t('Yes', 'हाँ') : t('No', 'नहीं')} /><Line label={t('Manglik, bride', 'मांगलिक, वधू')} value={r.brideManglik ? t('Yes', 'हाँ') : t('No', 'नहीं')} /></Card>
          <T color={c.haze}>{t('Tradition often asks for 18 or more. A score compares two Moons; it does not decide a marriage.', 'परंपरा में 18 या अधिक गुण माने जाते हैं। यह दो चंद्रों की तुलना है, विवाह का निर्णय नहीं।')}</T>
        </>}
      </View>
    </Screen>
  )
}
