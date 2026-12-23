import { useMutation, useQuery } from '@tanstack/react-query'
import { router } from 'expo-router'
import { Send } from '@/ui/icons'
import { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, ScrollView, TextInput, View } from 'react-native'
import { KeyboardAvoidingView } from 'react-native-keyboard-controller'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { del, get, message, post } from '@/lib/api'
import { queryClient } from '@/lib/client'
import { day } from '@/lib/format'
import { useProfiles } from '@/lib/queries'
import { useSettings, useT } from '@/lib/settings'
import { BackButton, Button, Chip, Chips, Empty, Load, Row, Sheet, T, Tap, toast } from '@/ui/kit'
import { Need } from '@/ui/Need'
import { Prose } from '@/ui/Prose'
import { GUTTER, fonts, useTheme } from '@/ui/theme'

type Message = { role: string; content: string }
type Conversation = { id: number; title: string; birthProfileId: number | null; createdAt: string }

function Chat() {
  const t = useT(), c = useTheme(), lang = useSettings((s) => s.lang), edge = useSafeAreaInsets(), profiles = useProfiles(), list = useRef<React.ComponentRef<typeof ScrollView>>(null)
  const [who, setWho] = useState<number | null>(null), [talk, setTalk] = useState<number | null>(null), [lines, setLines] = useState<Message[]>([]), [text, setText] = useState(''), [past, setPast] = useState(false)
  const old = useQuery({ queryKey: ['me', 'conversations'], enabled: past, queryFn: () => get<Conversation[]>('/me/conversations') })
  const person = who ?? profiles.data?.[0]?.id ?? null
  const ask = useMutation({
    mutationFn: (question: string) => post<{ conversationId: number; answer?: string; content?: string }>('/ai/ask', { conversationId: talk, birthProfileId: person, question, language: lang }, { timeout: 90_000 }),
    onSuccess: (r) => { setTalk(r.conversationId); setLines((l) => [...l, { role: 'assistant', content: r.answer ?? r.content ?? '' }]) },
    onError: (e, question) => { setLines((l) => l.slice(0, -1)); setText(question); toast(message(e), true) },
  })
  useEffect(() => { const id = setTimeout(() => list.current?.scrollToEnd({ animated: true }), 80); return () => clearTimeout(id) }, [lines, ask.isPending])
  const send = (q: string) => { const s = q.trim(); if (!s || ask.isPending) return; setText(''); setLines((l) => [...l, { role: 'user', content: s }]); ask.mutate(s) }
  const open = async (id: number) => { setPast(false); try { const r = await get<{ birthProfileId: number | null; messages: Message[] }>(`/me/conversations/${id}`); setTalk(id); setWho(r.birthProfileId); setLines(r.messages) } catch (e) { toast(message(e), true) } }
  return (
    <View style={{ flex: 1, backgroundColor: c.night, paddingTop: edge.top + 6 }}>
      <Row style={{ paddingHorizontal: GUTTER, minHeight: 46 }}><BackButton /><T size="h2" style={{ flex: 1 }}>{t('Ask about your chart', 'कुंडली पर प्रश्न')}</T><Button kind="text" small title={t('Past', 'पिछले')} onPress={() => setPast(true)} /></Row>
      <Load q={profiles}>{(l) => (!l.length ? <Empty title={t('Add birth details first', 'पहले जन्म विवरण जोड़ें')} text={t('Answers are read from your calculated chart.', 'उत्तर आपकी गणित कुंडली से आते हैं।')} action={t('Add birth details', 'जन्म विवरण जोड़ें')} onAction={() => router.push('/account/birth')} /> : (
        <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
          <ScrollView ref={list} keyboardDismissMode="interactive" keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: GUTTER, gap: 18, flexGrow: 1 }}>
            {!lines.length && <View style={{ gap: 18 }}>{l.length > 1 && <Chips bleed>{l.map((p) => <Chip key={p.id} label={p.label} on={person === p.id} onPress={() => setWho(p.id)} />)}</Chips>}<T color={c.haze}>{t('AI explains what the tradition says about positions our engine has already calculated. It is an interpretation, not a certainty, and not medical, legal or financial advice.', 'हमारा इंजन जो स्थितियाँ निकालता है, AI बताता है कि परंपरा उनके बारे में क्या कहती है। यह व्याख्या है, निश्चितता नहीं; चिकित्सा, कानूनी या वित्तीय सलाह भी नहीं।')}</T>{[t('What does my Moon sign say about me?', 'मेरी चंद्र राशि मेरे बारे में क्या कहती है?'), t('What is my current dasha about?', 'मेरी वर्तमान दशा किस बारे में है?'), t('Which house matters most for my career?', 'करियर के लिए कौन सा भाव प्रमुख है?')].map((q) => <Button key={q} kind="line" title={q} onPress={() => send(q)} />)}</View>}
            {lines.map((m, i) => (m.role === 'user' ? <View key={i} style={{ alignSelf: 'flex-end', maxWidth: '86%', backgroundColor: c.violet, borderRadius: 18, borderBottomRightRadius: 5, paddingHorizontal: 16, paddingVertical: 11 }}><T color="#fff">{m.content}</T></View> : <View key={i} accessibilityLiveRegion="polite"><Prose markdown={m.content} /></View>))}
            {ask.isPending && <Row><ActivityIndicator color={c.gold} /><T color={c.haze}>{t('Reading your chart…', 'कुंडली पढ़ रहे हैं…')}</T></Row>}
          </ScrollView>
          <Row style={{ paddingHorizontal: GUTTER, paddingTop: 10, paddingBottom: Math.max(edge.bottom, 12), borderTopWidth: 1, borderTopColor: c.line, backgroundColor: c.ink, alignItems: 'flex-end' }}>
            <TextInput accessibilityLabel={t('Your question', 'आपका प्रश्न')} testID="field-question" value={text} onChangeText={setText} multiline maxLength={2000} placeholder={t('Your question', 'आपका प्रश्न')} placeholderTextColor={c.haze} style={{ flex: 1, minWidth: 0, maxHeight: 130, minHeight: 48, color: c.text, fontFamily: fonts.body, fontSize: 16.5, borderWidth: 1, borderColor: c.edge, borderRadius: 24, paddingHorizontal: 18, paddingVertical: 12 }} />
            <Tap accessibilityLabel={t('Send', 'भेजें')} disabled={!text.trim() || ask.isPending} onPress={() => send(text)} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.violet, alignItems: 'center', justifyContent: 'center', opacity: text.trim() ? 1 : 0.5 }}><Send size={20} color="#fff" /></Tap>
          </Row>
        </KeyboardAvoidingView>))}</Load>
      <Sheet open={past} onClose={() => setPast(false)} title={t('Past conversations', 'पिछली बातचीत')}><Button kind="line" title={t('Start a new one', 'नई शुरू करें')} onPress={() => { setPast(false); setTalk(null); setLines([]) }} /><Load q={old} empty={<Empty title={t('None yet', 'अभी कोई नहीं')} />}>{(l) => l.map((x) => <Row key={x.id} style={{ borderBottomWidth: 1, borderBottomColor: c.line, paddingVertical: 8 }}><Tap accessibilityLabel={x.title} onPress={() => open(x.id)} style={{ flex: 1, minHeight: 48, justifyContent: 'center' }}><T numberOfLines={2}>{x.title}</T><T size="small" color={c.haze}>{day(x.createdAt, lang)}</T></Tap><Button kind="text" small title={t('Delete', 'हटाएँ')} label={`${t('Delete', 'हटाएँ')} ${x.title}`} onPress={() => del(`/me/conversations/${x.id}`).then(() => { if (talk === x.id) { setTalk(null); setLines([]) } queryClient.invalidateQueries({ queryKey: ['me', 'conversations'] }) }).catch((e) => toast(message(e), true))} /></Row>)}</Load></Sheet>
    </View>
  )
}
export default function Ask() { const t = useT(); return <Need title={t('Ask about your chart', 'कुंडली पर प्रश्न')}><Chat /></Need> }
