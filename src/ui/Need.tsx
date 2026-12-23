import { router } from 'expo-router'
import type { ReactNode } from 'react'
import { useSession } from '@/lib/session'
import { useT } from '@/lib/settings'
import { Empty, Screen } from './kit'

/** Pages that belong to an account. */
export function Need({ title, children }: { title: string; children: ReactNode }) {
  const user = useSession((s) => s.user), t = useT()
  return user ? <>{children}</> : <Screen back title={title}><Empty title={t('Please sign in', 'कृपया साइन इन करें')} text={t('This is kept in your account.', 'यह आपके खाते में रहता है।')} action={t('Sign in', 'साइन इन')} onAction={() => router.push('/auth')} /></Screen>
}
