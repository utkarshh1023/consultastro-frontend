import { useMutation } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { ApiError, message, post } from '@/lib/api'
import { openLink } from '@/lib/links'
import { register, signIn, useSession } from '@/lib/session'
import { useSettings, useT } from '@/lib/settings'
import { email, fullName, password, phone } from '@/lib/validate'
import { HouseMark } from '@/astro/drawing'
import { BackButton, Button, Chip, Field, Row, Screen, T } from '@/ui/kit'
import { useTheme } from '@/ui/theme'

type Mode = 'in' | 'up' | 'forgot'

export default function Auth() {
  const t = useT(), c = useTheme(), lang = useSettings((s) => s.lang), enter = useSession((s) => s.enter)
  const [mode, setMode] = useState<Mode>('in'), [f, setF] = useState({ email: '', password: '', fullName: '', phone: '', code: '' }), [totp, setTotp] = useState(false), [sent, setSent] = useState(''), [show, setShow] = useState(false), [errors, setErrors] = useState<Record<string, string>>({})
  const field = (k: keyof typeof f) => ({ value: f[k], onChangeText: (v: string) => { setF((x) => ({ ...x, [k]: v })); setErrors((e) => ({ ...e, [k]: '' })) }, error: errors[k] || undefined })
  const go = useMutation({
    mutationFn: async () => {
      if (mode === 'forgot') { setSent((await post<{ message: string }>('/auth/forgot-password', { email: f.email.trim() }, { anonymous: true })).message); return }
      await enter(mode === 'in' ? await signIn(f.email, f.password, totp ? f.code : undefined) : await register({ email: f.email.trim(), password: f.password, fullName: f.fullName.trim(), phone: f.phone.trim(), language: lang }))
      if (router.canGoBack()) router.back()
      else router.replace('/')
    },
    onError: (e) => { if (e instanceof ApiError && e.code === 'TOTP_REQUIRED') { setTotp(true); setErrors({}) } else setErrors({ form: message(e) }) },
  })
  const submit = () => {
    const rules = { email: email(), ...(mode === 'up' && { password: password(), fullName: fullName(), ...(f.phone && { phone: phone() }) }) }, bad: Record<string, string> = {}
    for (const [k, r] of Object.entries(rules)) { const x = r.safeParse(f[k as keyof typeof f]); if (!x.success) bad[k] = x.error.issues[0].message }
    if (mode === 'in' && !f.password) bad.password = t('Enter your password', 'पासवर्ड लिखें')
    setErrors(bad)
    if (!Object.keys(bad).length) go.mutate()
  }
  const turn = (m: Mode) => { setMode(m); setErrors({}); setSent(''); setTotp(false) }
  return (
    <Screen sky right={<BackButton close />}>
      <View style={{ gap: 18, maxWidth: 460, width: '100%', alignSelf: 'center' }}>
        <HouseMark houses={[1]} size={64} color={c.gold} />
        <T size="hero">{mode === 'in' ? t('Welcome back', 'फिर स्वागत है') : mode === 'up' ? t('Create your account', 'खाता बनाएँ') : t('Reset your password', 'पासवर्ड बदलें')}</T>
        <T color={c.haze}>{mode === 'forgot' ? t('We will email you a link. It opens on our website and works for 30 minutes.', 'हम ईमेल पर लिंक भेजेंगे। वह वेबसाइट पर खुलेगा और 30 मिनट चलेगा।') : t('The same account works here and on the website.', 'यही खाता ऐप और वेबसाइट दोनों पर चलता है।')}</T>
        {mode !== 'forgot' && <Row><Chip label={t('Sign in', 'साइन इन')} on={mode === 'in'} onPress={() => turn('in')} /><Chip label={t('New account', 'नया खाता')} on={mode === 'up'} onPress={() => turn('up')} /></Row>}
        {mode === 'up' && <Field label={t('Full name', 'पूरा नाम')} autoComplete="name" maxLength={120} {...field('fullName')} />}
        <Field label={t('Email', 'ईमेल')} autoComplete="email" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} {...field('email')} />
        {mode === 'up' && <Field label={t('Phone (optional)', 'फ़ोन (वैकल्पिक)')} autoComplete="tel" keyboardType="phone-pad" {...field('phone')} />}
        {mode !== 'forgot' && <Field label={t('Password', 'पासवर्ड')} secureTextEntry={!show} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} autoCapitalize="none" autoCorrect={false} hint={mode === 'up' ? t('At least 8 characters', 'कम से कम 8 अक्षर') : undefined} onSubmitEditing={submit} right={<Button kind="text" small title={show ? t('Hide', 'छिपाएँ') : t('Show', 'दिखाएँ')} onPress={() => setShow(!show)} />} {...field('password')} />}
        {totp && <Field label={t('6-digit code from your authenticator app', 'ऑथेंटिकेटर ऐप का 6 अंकों का कोड')} keyboardType="number-pad" autoComplete="one-time-code" maxLength={6} autoFocus {...field('code')} />}
        {!!errors.form && <T color={c.rose} accessibilityLiveRegion="assertive">{errors.form}</T>}
        {!!sent && <T color={c.leaf} accessibilityLiveRegion="polite">{sent}</T>}
        <Button title={mode === 'in' ? t('Sign in now', 'साइन इन करें') : mode === 'up' ? t('Create account', 'खाता बनाएँ') : t('Send the link', 'लिंक भेजें')} busy={go.isPending} onPress={submit} />
        {mode === 'in' ? <Button kind="text" title={t('Forgot your password?', 'पासवर्ड भूल गए?')} onPress={() => turn('forgot')} /> : mode === 'forgot' ? <Button kind="text" title={t('Back to sign in', 'साइन इन पर वापस')} onPress={() => turn('in')} />
          : <T size="small" color={c.haze}>{t('By creating an account you accept our ', 'खाता बनाकर आप स्वीकार करते हैं: ')}<T size="small" color={c.gold} onPress={() => openLink('/terms')}>{t('terms', 'शर्तें')}</T>{t(' and ', ' और ')}<T size="small" color={c.gold} onPress={() => openLink('/privacy')}>{t('privacy policy', 'निजता नीति')}</T>.</T>}
      </View>
    </Screen>
  )
}
