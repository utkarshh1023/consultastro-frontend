import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { View } from 'react-native'
import { del, post } from '@/lib/api'
import { openLink } from '@/lib/links'
import { useSession } from '@/lib/session'
import { useT } from '@/lib/settings'
import { Button, Confirm, Line, Screen, Section, T, failed, type Ask } from '@/ui/kit'
import { Need } from '@/ui/Need'
import { useTheme } from '@/ui/theme'

function Page() {
  const t = useT(), c = useTheme(), { user, setUser } = useSession(), [ask, setAsk] = useState<Ask | null>(null), asked = user!.deletionRequested
  const change = useMutation({ mutationFn: (on: boolean) => (on ? post('/me/deletion-request') : del('/me/deletion-request')), onSuccess: (_, on) => setUser({ ...user!, deletionRequested: on }), onError: failed })
  return (
    <Screen back title={t('Privacy and account', 'निजता और खाता')}>
      <T color={c.haze}>{t('What this app keeps, and where:', 'यह ऐप क्या और कहाँ रखता है:')}</T>
      <View><Line label={t('Sign-in', 'साइन इन')} value={t('Encrypted on this phone', 'इस फ़ोन पर एन्क्रिप्टेड')} /><Line label={t('Birth details, bookings', 'जन्म विवरण, बुकिंग')} value={t('In your account on our server', 'हमारे सर्वर पर आपके खाते में')} /><Line label={t('Card and UPI details', 'कार्ड और UPI विवरण')} value={t('Never seen by us', 'हम कभी नहीं देखते')} /><Line label={t('Advertising trackers', 'विज्ञापन ट्रैकर')} value={t('None', 'कोई नहीं')} /></View>
      <Button kind="line" title={t('Read the privacy policy', 'निजता नीति पढ़ें')} onPress={() => openLink('/privacy')} style={{ marginTop: 20 }} />
      <Section title={t('Delete my account', 'खाता हटाएँ')}><T color={c.haze}>{asked ? t('Your request is with us. Your charts, conversations and personal details will be erased; payment records are kept as the law requires.', 'आपका अनुरोध मिल गया है। व्यक्तिगत जानकारी मिटा दी जाएगी; भुगतान रिकॉर्ड कानून अनुसार रखे जाएँगे।') : t('We erase your charts, conversations and personal details. Payment records are kept as the law requires.', 'हम आपकी कुंडली, बातचीत और व्यक्तिगत विवरण मिटा देते हैं। भुगतान रिकॉर्ड कानून अनुसार रखे जाते हैं।')}</T><Button kind={asked ? 'line' : 'danger'} style={{ marginTop: 14 }} busy={change.isPending} title={asked ? t('Withdraw request', 'अनुरोध वापस लें') : t('Delete my account', 'खाता हटाएँ')} onPress={() => (asked ? change.mutate(false) : setAsk({ title: t('Delete your account?', 'खाता हटाएँ?'), text: t('Once erased it cannot be brought back.', 'मिटाने के बाद वापस नहीं लाया जा सकता।'), action: t('Yes, delete it', 'हाँ, हटाएँ'), run: () => change.mutate(true) }))} /></Section>
      <Confirm ask={ask} onClose={() => setAsk(null)} />
    </Screen>
  )
}
export default function Privacy() { const t = useT(); return <Need title={t('Privacy and account', 'निजता और खाता')}><Page /></Need> }
