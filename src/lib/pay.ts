import * as WebBrowser from 'expo-web-browser'
import { NativeModules, Platform, TurboModuleRegistry } from 'react-native'
import { ApiError, get, post } from './api'
import { guestToken } from './guest'
import { tr } from './settings'
import type { PaymentState, Service } from './types'

type Order = { orderId: string; amount: number; currency: string; keyId: string; name: string; email: string; phone: string }
type RazorpayAnswer = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }
type Checkout = { open: (o: object) => Promise<RazorpayAnswer> }

export const paymentMethods = () => get<{ razorpay: boolean; stripe: boolean }>('/payment/methods')
const ref = (bookingId: number) => ({ bookingId, bookingToken: guestToken(bookingId) })

/** The truth about a payment: the server asks the provider when it does not know yet. */
export const paymentStatus = (bookingId: number) => post<PaymentState>('/payment/status', ref(bookingId))

/**
 * Live one-to-one consultations may be sold with an outside gateway in both stores. Written reports are digital goods, which the
 * stores want sold through their own billing, so the app shows them without a price button. See PLAY_STORE_RELEASE.md.
 */
export const soldInApp = (s: Pick<Service, 'deliveryType'>) => Platform.OS === 'web' || s.deliveryType === 'LIVE'

function razorpay(): Checkout {
  const linked = Platform.OS !== 'web' && (NativeModules.RNRazorpayCheckout || TurboModuleRegistry.get('RNRazorpayCheckout'))
  if (!linked) throw new ApiError(0, 'NO_CHECKOUT', tr('Payments work in the installed app, not in this preview.', 'भुगतान केवल इंस्टॉल किए ऐप में होता है, इस पूर्वावलोकन में नहीं।'))
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- its native part does not exist in Expo Go or a browser
  return require('react-native-razorpay').default
}

/**
 * Opens the provider's own payment screen. Card and UPI details never pass through this app. "finished" only means the screen
 * closed after a payment: the result page then asks the server, which checks the signature and the amount.
 */
export async function pay(bookingId: number, provider: 'RAZORPAY' | 'STRIPE', about: { brand: string; serviceName: string }): Promise<'finished' | 'closed'> {
  if (process.env.EXPO_PUBLIC_DEMO === '1') { // no payment window opens and no money moves
    await post('/__test/pay', { bookingId })
    return 'finished'
  }
  if (provider === 'STRIPE') {
    const { url } = await post<{ url: string }>('/payment/create-order', { ...ref(bookingId), provider })
    if (!/^https:\/\/([a-z0-9-]+\.)*stripe\.com\//.test(url)) throw new ApiError(0, 'BAD_ADDRESS', tr('The payment page address is not valid.', 'भुगतान पृष्ठ का पता सही नहीं है।'))
    await WebBrowser.openBrowserAsync(url)
    return 'finished'
  }
  const checkout = razorpay()
  const o = await post<Order>('/payment/create-order', { ...ref(bookingId), provider })
  let r: RazorpayAnswer
  try {
    r = await checkout.open({ key: o.keyId, order_id: o.orderId, amount: o.amount, currency: o.currency, name: about.brand, description: about.serviceName, prefill: { name: o.name, email: o.email, contact: o.phone }, theme: { color: '#6d45d9' } })
  } catch {
    return 'closed' // cancelled or failed inside Razorpay's screen, which has already said why
  }
  // If this call is lost the money is still safe: the webhook and the status check find it.
  await post('/payment/verify', { razorpayOrderId: r.razorpay_order_id, razorpayPaymentId: r.razorpay_payment_id, razorpaySignature: r.razorpay_signature }).catch(() => {})
  return 'finished'
}
