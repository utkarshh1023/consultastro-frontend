import { View } from 'react-native'
import { put } from '@/lib/api'
import { useSession } from '@/lib/session'
import { useSettings, useT, type Lang } from '@/lib/settings'
import type { User } from '@/lib/types'
import { Chip, Row, Screen, Section } from '@/ui/kit'

export default function SettingsPage() {
  const t = useT(), { lang, theme, chartStyle, set } = useSettings(), { user, setUser } = useSession()
  const language = (l: Lang) => { set({ lang: l }); if (user) put<User>('/auth/me', { fullName: user.fullName, phone: user.phone, language: l }).then(setUser).catch(() => {}) }
  return (
    <Screen back title={t('Language and appearance', 'भाषा और रूप')}><View style={{ marginTop: -20 }}>
      <Section title={t('Language', 'भाषा')}><Row><Chip label="English" on={lang === 'en'} onPress={() => language('en')} /><Chip label="हिंदी" on={lang === 'hi'} onPress={() => language('hi')} /></Row></Section>
      <Section title={t('Appearance', 'रूप')}><Row style={{ flexWrap: 'wrap' }}>{([['dark', t('Night', 'रात')], ['light', t('Sunrise', 'सूर्योदय')], ['system', t('Same as phone', 'फ़ोन जैसा')]] as const).map(([k, l]) => <Chip key={k} label={l} on={theme === k} onPress={() => set({ theme: k })} />)}</Row></Section>
      <Section title={t('Chart style', 'कुंडली शैली')}><Row style={{ flexWrap: 'wrap' }}>{([['north', t('North Indian', 'उत्तर भारतीय')], ['south', t('South Indian', 'दक्षिण भारतीय')], ['east', t('East Indian', 'पूर्व भारतीय')]] as const).map(([k, l]) => <Chip key={k} label={l} on={chartStyle === k} onPress={() => set({ chartStyle: k })} />)}</Row></Section>
    </View></Screen>
  )
}
