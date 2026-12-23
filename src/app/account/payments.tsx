import { useMutation } from '@tanstack/react-query'
import { View } from 'react-native'
import { money, when } from '@/lib/format'
import { receiptHtml, sharePdf } from '@/lib/pdf'
import { usePayments, useSite } from '@/lib/queries'
import { useSettings, useT } from '@/lib/settings'
import type { Payment } from '@/lib/types'
import { Button, Card, Empty, Load, Row, Screen, Status, T, toast } from '@/ui/kit'
import { Need } from '@/ui/Need'
import { useTheme } from '@/ui/theme'

function List() {
  const t = useT(), c = useTheme(), lang = useSettings((s) => s.lang), q = usePayments(), site = useSite().data?.site
  const receipt = useMutation({ mutationFn: (p: Payment) => sharePdf(receiptHtml(p, site!, lang), t('Receipt', 'रसीद')), onError: () => toast(t('The receipt could not be created', 'रसीद नहीं बन सकी'), true) })
  return <Screen back title={t('Payments', 'भुगतान')} refresh={() => q.refetch()}><Load q={q} empty={<Empty title={t('No payments yet', 'अभी कोई भुगतान नहीं')} text={t('Receipts and refunds will appear here.', 'रसीदें और धनवापसी यहाँ दिखेंगी।')} />}>{(l) => <View style={{ gap: 12 }}>{l.map((p) => <Card key={p.id} style={{ gap: 6 }}><Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}><T size="h3" style={{ flex: 1 }}>{p.serviceName}</T><T bold>{money(p.amountMinor, p.currency)}</T></Row><T size="small" color={c.haze}>{when(p.paidAt, lang)}, #{p.bookingId}</T>{p.refundedMinor > 0 && <T size="small">{t('Refunded', 'धनवापसी')} {money(p.refundedMinor, p.currency)}</T>}<Row style={{ justifyContent: 'space-between', marginTop: 4 }}><Status value={p.status} /><Button small kind="line" title={t('Receipt', 'रसीद')} label={`${t('Receipt', 'रसीद')} ${p.serviceName}`} disabled={!site} busy={receipt.isPending && receipt.variables?.id === p.id} onPress={() => receipt.mutate(p)} /></Row></Card>)}</View>}</Load></Screen>
}
export default function Payments() { const t = useT(); return <Need title={t('Payments', 'भुगतान')}><List /></Need> }
