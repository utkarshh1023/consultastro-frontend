import { router } from 'expo-router'
import { useT } from '@/lib/settings'
import { Empty, Screen } from '@/ui/kit'

export default function NotFound() {
  const t = useT()
  return <Screen back><Empty title={t('This page does not exist', 'यह पृष्ठ नहीं है')} action={t('Go home', 'होम पर जाएँ')} onAction={() => router.replace('/')} /></Screen>
}
