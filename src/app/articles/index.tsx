import { useLocalSearchParams } from 'expo-router'
import { Search } from '@/ui/icons'
import { useEffect, useState } from 'react'
import { ActivityIndicator, FlatList, RefreshControl, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { HouseMark } from '@/astro/drawing'
import { useArticles } from '@/lib/queries'
import { useSettings, useT } from '@/lib/settings'
import { ArticleRow } from '@/ui/cards'
import { BackButton, Chip, Chips, Empty, Field, Loading, Problem, Row, T } from '@/ui/kit'
import { GUTTER, useTheme } from '@/ui/theme'

export default function Articles() {
  const params = useLocalSearchParams<{ saved?: string }>(), t = useT(), c = useTheme(), edge = useSafeAreaInsets(), marks = useSettings((s) => s.bookmarks)
  const [saved, setSaved] = useState(params.saved === '1'), [cat, setCat] = useState(''), [text, setText] = useState(''), [q, setQ] = useState('')
  useEffect(() => { const id = setTimeout(() => setQ(text.trim()), 350); return () => clearTimeout(id) }, [text])
  const l = useArticles(q, cat), items = saved ? marks : l.data?.pages.flatMap((p) => p.page.items) ?? [], kinds = l.data?.pages[0].categories ?? []
  return (
    <View style={{ flex: 1, backgroundColor: c.night }}>
      <Row style={{ paddingTop: edge.top + 6, paddingHorizontal: GUTTER, minHeight: 46 }}><BackButton /><T size="h2">{t('Articles', 'लेख')}</T></Row>
      <FlatList data={items} keyExtractor={(a) => a.slug} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: GUTTER, paddingBottom: edge.bottom + 32, gap: 12, maxWidth: 720, width: '100%', alignSelf: 'center' }}
        renderItem={({ item }) => <ArticleRow a={item} />} onEndReachedThreshold={0.6} onEndReached={() => { if (!saved && l.hasNextPage && !l.isFetchingNextPage) l.fetchNextPage() }}
        refreshControl={<RefreshControl refreshing={l.isRefetching && !l.isFetchingNextPage} onRefresh={() => { l.refetch() }} tintColor={c.gold} colors={[c.violet]} />}
        ListHeaderComponent={<View style={{ gap: 14, paddingVertical: 8 }}><Field label={t('Search', 'खोजें')} value={text} onChangeText={(s) => { setText(s); setSaved(false) }} returnKeyType="search" autoCorrect={false} right={<Search size={18} color={c.haze} style={{ marginRight: 14 }} />} /><Chips bleed><Chip label={t('All', 'सभी')} on={!saved && !cat} onPress={() => { setSaved(false); setCat('') }} /><Chip label={t('Saved', 'सहेजे')} on={saved} onPress={() => setSaved(true)} />{kinds.map((k) => <Chip key={k.name} label={k.name} on={!saved && cat === k.name} onPress={() => { setSaved(false); setCat(k.name) }} />)}</Chips></View>}
        ListEmptyComponent={saved ? <Empty art={<HouseMark houses={[9]} size={84} color={c.gold} />} title={t('Nothing saved yet', 'अभी कुछ सहेजा नहीं')} text={t('Use the bookmark on any article to keep it here.', 'लेख पर बुकमार्क दबाकर यहाँ रखें।')} /> : l.isPending ? <Loading /> : l.isError ? <Problem error={l.error} retry={() => l.refetch()} /> : <Empty title={t('No articles found', 'कोई लेख नहीं मिला')} />}
        ListFooterComponent={l.isFetchingNextPage ? <ActivityIndicator color={c.gold} style={{ margin: 16 }} /> : undefined} />
    </View>
  )
}
