import { Image } from 'expo-image'
import { useLocalSearchParams } from 'expo-router'
import { Bookmark, BookmarkCheck, Share2 } from '@/ui/icons'
import { Share, View } from 'react-native'
import { imageUrl } from '@/lib/config'
import { day } from '@/lib/format'
import { share } from '@/lib/links'
import { useArticle } from '@/lib/queries'
import { useSettings, useT } from '@/lib/settings'
import { ArticleRow } from '@/ui/cards'
import { Load, Row, Screen, Section, T, Tap, toast } from '@/ui/kit'
import { Prose } from '@/ui/Prose'
import { useTheme } from '@/ui/theme'

export default function ArticlePage() {
  const { slug } = useLocalSearchParams<{ slug: string }>(), t = useT(), c = useTheme(), { lang, bookmarks, toggleBookmark } = useSettings(), q = useArticle(slug), a = q.data, on = bookmarks.some((b) => b.slug === slug), link = share(`/articles/${slug}`), cover = imageUrl(a?.coverUrl), box = { width: 46, height: 46, alignItems: 'center', justifyContent: 'center' } as const
  return (
    <Screen back refresh={() => q.refetch()} right={a && <Row style={{ gap: 0 }}><Tap accessibilityLabel={on ? t('Remove bookmark', 'बुकमार्क हटाएँ') : t('Bookmark', 'बुकमार्क')} accessibilityState={{ selected: on }} onPress={() => { toggleBookmark(a); toast(on ? t('Removed', 'हटाया गया') : t('Saved', 'सहेजा गया')) }} style={box}>{on ? <BookmarkCheck size={22} color={c.gold} /> : <Bookmark size={22} color={c.text} strokeWidth={1.7} />}</Tap>{!!link && <Tap accessibilityLabel={t('Share', 'साझा करें')} onPress={() => Share.share({ message: `${a.title} ${link}` }).catch(() => {})} style={box}><Share2 size={21} color={c.text} strokeWidth={1.7} /></Tap>}</Row>}>
      <Load q={q}>{(d) => <View style={{ gap: 16 }}><T size="hero">{d.title}</T><T size="small" color={c.haze}>{[d.author, day(d.publishedAt, lang), `${Math.max(1, d.readMinutes)} ${t('min read', 'मिनट')}`].filter(Boolean).join('  ·  ')}</T>{cover && <Image source={cover} contentFit="cover" cachePolicy="memory-disk" style={{ width: '100%', aspectRatio: 1.7, borderRadius: 18 }} accessible={false} />}<Prose html={d.body} />{!!d.related?.length && <Section title={t('Read next', 'आगे पढ़ें')}><View style={{ gap: 12 }}>{d.related.map((r) => <ArticleRow key={r.id} a={r} />)}</View></Section>}</View>}</Load>
    </Screen>
  )
}
