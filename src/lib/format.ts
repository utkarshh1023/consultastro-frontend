import type { Lang } from './settings'

const locale = (l: Lang) => (l === 'hi' ? 'hi-IN' : 'en-IN')
export const rupees = (n: number) => `₹${new Intl.NumberFormat('en-IN', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(Number(n) || 0)}`
export const money = (minor: number, currency: string) => (currency === 'INR' ? rupees(minor / 100) : `$${(minor / 100).toFixed(2)}`)
export const day = (d: string | Date, l: Lang) => new Date(d).toLocaleDateString(locale(l), { day: 'numeric', month: 'short', year: 'numeric' })
export const when = (d: string | Date, l: Lang) => new Date(d).toLocaleString(locale(l), { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
export const clock = (d: string | Date, l: Lang) => new Date(d).toLocaleTimeString(locale(l), { hour: 'numeric', minute: '2-digit' })
export const words = (s: string) => (s ? s.toLowerCase().replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase()) : '')
export const degrees = (d: number) => { const m = Math.floor(d * 60); return `${Math.floor(m / 60)}°${String(m % 60).padStart(2, '0')}′` }
/** yyyy-mm-dd in the given time zone, some days from now. */
export const dateIn = (timeZone: string, offsetDays = 0, from = new Date()) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(from.getTime() + offsetDays * 864e5)).map((x) => [x.type, x.value]))
  return `${p.year}-${p.month}-${p.day}`
}

/** The languages of a stored status, and whether it is good, bad or waiting. */
export const STATUS: Record<string, [string, string, 'good' | 'bad' | 'wait' | 'calm']> = {
  PENDING: ['Pending', 'लंबित', 'wait'], CONFIRMED: ['Confirmed', 'पक्की', 'good'], IN_PROGRESS: ['In progress', 'जारी', 'good'], COMPLETED: ['Completed', 'पूर्ण', 'calm'],
  CANCELLED: ['Cancelled', 'रद्द', 'bad'], EXPIRED: ['Expired', 'समय बीत गया', 'bad'], NEEDS_RESCHEDULE: ['Needs a new time', 'नया समय चाहिए', 'wait'],
  PAID: ['Paid', 'भुगतान हुआ', 'good'], NOT_REQUIRED: ['No payment needed', 'भुगतान नहीं चाहिए', 'calm'], SUCCESS: ['Paid', 'भुगतान हुआ', 'good'], FAILED: ['Failed', 'असफल', 'bad'],
  REFUND_PENDING: ['Refund in progress', 'धनवापसी जारी', 'wait'], PARTIALLY_REFUNDED: ['Partly refunded', 'आंशिक धनवापसी', 'calm'], REFUNDED: ['Refunded', 'धन वापस हुआ', 'calm'],
}
