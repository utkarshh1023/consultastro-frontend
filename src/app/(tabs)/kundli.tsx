import { router } from 'expo-router'
import { useDraft } from '@/lib/draft'
import { useSite } from '@/lib/queries'
import { useT } from '@/lib/settings'
import { BirthForm } from '@/ui/BirthForm'
import { Empty, Screen, T } from '@/ui/kit'
import { useTheme } from '@/ui/theme'

export default function Kundli() {
  const t = useT(), c = useTheme(), flags = useSite().data?.site.flags, { birth, setBirth } = useDraft()
  if (flags?.kundli === false) return <Screen title={t('Kundli', 'कुंडली')} tab><Empty title={t('Kundli is closed for now', 'कुंडली अभी बंद है')} text={t('Please check again later.', 'कृपया बाद में देखें।')} /></Screen>
  return (
    <Screen title={t('Make a Kundli', 'कुंडली बनाएँ')} tab>
      <T color={c.haze} style={{ marginBottom: 22 }}>{t('Free. Every position is calculated from these details, with historic time zones worked out for you.', 'निःशुल्क। हर स्थिति की गणना इन्हीं विवरणों से होती है; पुराने समय क्षेत्र अपने आप निकलते हैं।')}</T>
      <BirthForm initial={birth} action={t('Show my Kundli', 'मेरी कुंडली दिखाएँ')} onSubmit={(b) => { setBirth(b); router.push('/chart') }} />
    </Screen>
  )
}
