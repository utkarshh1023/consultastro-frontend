import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { ChevronDown, ChevronUp, Mail, MessageCircle, Phone, type LucideIcon } from '@/ui/icons'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Linking, Pressable, View } from 'react-native'
import type { z } from 'zod'
import { post } from '@/lib/api'
import { openLink } from '@/lib/links'
import { useSite } from '@/lib/queries'
import { useSession } from '@/lib/session'
import { useT } from '@/lib/settings'
import { messageSchema } from '@/lib/validate'
import { Button, Card, Field, Row, Screen, Section, T, failed, toast } from '@/ui/kit'
import { useTheme } from '@/ui/theme'

export default function Support() {
  const t = useT(), c = useTheme(), user = useSession((s) => s.user), info = useSite().data, site = info?.site, faq = info?.homepage.faq.filter((x) => x.q) ?? [], [open, setOpen] = useState(-1)
  const form = useForm<z.infer<ReturnType<typeof messageSchema>>>({ resolver: zodResolver(messageSchema()), defaultValues: { name: user?.fullName ?? '', email: user?.email ?? '', message: '' } })
  const send = useMutation({ mutationFn: () => post('/public/contact', form.getValues()), onSuccess: () => { form.setValue('message', ''); toast(t('Message sent. We will reply by email.', 'संदेश भेजा गया। हम ईमेल से उत्तर देंगे।')) }, onError: failed })
  const call = (url: string) => Linking.openURL(url).catch(() => toast(t('No app on this phone can open that', 'इस फ़ोन में इसे खोलने वाला ऐप नहीं है'), true)), wa = site?.whatsapp.replace(/\D/g, '')
  const ways: [LucideIcon, string, string, string][] = [...(wa ? [[MessageCircle, 'WhatsApp', site!.whatsapp, `https://wa.me/${wa}`] as [LucideIcon, string, string, string]] : []), ...(site?.phone ? [[Phone, t('Call', 'फ़ोन'), site.phone, `tel:${site.phone.replace(/[^\d+]/g, '')}`] as [LucideIcon, string, string, string]] : []), ...(site?.email ? [[Mail, t('Email', 'ईमेल'), site.email, `mailto:${site.email}`] as [LucideIcon, string, string, string]] : [])]
  return (
    <Screen back title={t('Help and contact', 'सहायता और संपर्क')}>
      {ways.length > 0 && <View style={{ gap: 12 }}>{ways.map(([Icon, label, text, url]) => <Card key={label} onPress={() => call(url)} label={`${label} ${text}`}><Row style={{ gap: 16 }}><Icon size={24} color={c.gold} strokeWidth={1.6} /><View style={{ flex: 1 }}><T bold>{label}</T><T color={c.haze}>{text}</T></View></Row></Card>)}</View>}
      <Section title={t('Write to us', 'हमें लिखें')}><View style={{ gap: 16 }}>
        <Controller control={form.control} name="name" render={({ field, fieldState }) => <Field label={t('Name', 'नाम')} autoComplete="name" value={field.value} onChangeText={field.onChange} error={fieldState.error?.message} />} />
        <Controller control={form.control} name="email" render={({ field, fieldState }) => <Field label={t('Email', 'ईमेल')} autoComplete="email" keyboardType="email-address" autoCapitalize="none" value={field.value} onChangeText={field.onChange} error={fieldState.error?.message} />} />
        <Controller control={form.control} name="message" render={({ field, fieldState }) => <Field label={t('Message', 'संदेश')} multiline maxLength={4000} value={field.value} onChangeText={field.onChange} error={fieldState.error?.message} hint={t('For a booking, include its number.', 'बुकिंग के लिए उसका नंबर लिखें।')} />} />
        <Button title={t('Send message', 'संदेश भेजें')} busy={send.isPending} onPress={form.handleSubmit(() => send.mutate())} />
      </View></Section>
      {faq.length > 0 && <Section title={t('Questions people ask', 'आम प्रश्न')}>{faq.map((x, i) => <View key={i} style={{ borderBottomWidth: 1, borderBottomColor: c.line }}><Pressable accessibilityRole="button" accessibilityState={{ expanded: open === i }} onPress={() => setOpen(open === i ? -1 : i)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 10 }}><T bold style={{ flex: 1 }}>{x.q}</T>{open === i ? <ChevronUp size={18} color={c.haze} /> : <ChevronDown size={18} color={c.haze} />}</Pressable>{open === i && <T color={c.haze} style={{ paddingBottom: 16 }}>{x.a}</T>}</View>)}</Section>}
      <Row style={{ marginTop: 28, flexWrap: 'wrap', justifyContent: 'center' }}>{([['/about', t('About', 'परिचय')], ['/privacy', t('Privacy', 'निजता')], ['/terms', t('Terms', 'शर्तें')]]).map(([to, l]) => <Button key={to} kind="text" small title={l} onPress={() => openLink(to)} />)}</Row>
    </Screen>
  )
}
