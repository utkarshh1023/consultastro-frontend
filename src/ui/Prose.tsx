import { Image } from 'expo-image'
import { useMemo } from 'react'
import { View } from 'react-native'
import { imageUrl } from '@/lib/config'
import { parseHtml, parseMarkdown, type Run } from '@/lib/html'
import { openLink } from '@/lib/links'
import { T } from './kit'
import { useTheme } from './theme'

export function Prose({ html, markdown }: { html?: string; markdown?: string }) {
  const c = useTheme()
  const blocks = useMemo(() => (html != null ? parseHtml(html) : parseMarkdown(markdown ?? '')), [html, markdown])
  const words = (runs: Run[]) => runs.map((r, i) => <T key={i} bold={r.bold} color={r.link ? c.gold : undefined} accessibilityRole={r.link ? 'link' : undefined} onPress={r.link ? () => openLink(r.link!) : undefined} style={[{ fontSize: 17, lineHeight: 28 }, r.italic && { fontStyle: 'italic' }, !!r.link && { textDecorationLine: 'underline' }]}>{r.text}</T>)
  return (
    <View style={{ gap: 14 }}>
      {blocks.map((b, i) => {
        if (b.kind === 'rule') return <View key={i} style={{ height: 1, backgroundColor: c.line }} />
        if (b.kind === 'image') { const uri = imageUrl(b.src); return uri ? <Image key={i} source={uri} accessibilityLabel={b.alt} contentFit="contain" style={{ width: '100%', aspectRatio: 1.6, borderRadius: 14 }} /> : null }
        if (b.kind === 'h2' || b.kind === 'h3') return <T key={i} size={b.kind} selectable style={{ marginTop: 10 }}>{b.runs.map((r) => r.text).join('')}</T>
        if (b.kind === 'item') return <View key={i} style={{ flexDirection: 'row', gap: 10 }}><T color={c.gold} style={{ minWidth: 14, lineHeight: 28 }}>{b.mark}</T><T selectable style={{ flex: 1 }}>{words(b.runs)}</T></View>
        return <T key={i} selectable style={b.kind === 'quote' && { borderLeftWidth: 2, borderLeftColor: c.gold, paddingLeft: 16 }}>{words(b.runs)}</T>
      })}
    </View>
  )
}
