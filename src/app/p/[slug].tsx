import { useLocalSearchParams } from 'expo-router'
import { ApiError } from '@/lib/api'
import { usePage } from '@/lib/queries'
import { useT } from '@/lib/settings'
import { Empty, Load, Screen, T } from '@/ui/kit'
import { Prose } from '@/ui/Prose'

export default function Page() {
  const { slug } = useLocalSearchParams<{ slug: string }>(), t = useT(), q = usePage(slug)
  if (q.error instanceof ApiError && q.error.status === 404) return <Screen back><Empty title={t('This page is not published yet', 'यह पृष्ठ अभी प्रकाशित नहीं है')} /></Screen>
  return <Screen back><Load q={q}>{(d) => <><T size="hero" style={{ marginBottom: 18 }}>{d.title}</T><Prose html={d.body} /></>}</Load></Screen>
}
