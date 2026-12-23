import { z } from 'zod'
import { tr } from './settings'

const PHONE = /^\+?[0-9 ()-]{7,20}$/
const need = (en: string, hi: string) => z.string().trim().min(1, tr(en, hi))
export const email = () => z.string().trim().toLowerCase().pipe(z.email(tr('Enter a valid email', 'सही ईमेल लिखें'))).refine((s) => s.length <= 190)
export const phone = () => z.string().trim().regex(PHONE, tr('Enter a valid phone number', 'सही फ़ोन नंबर लिखें'))
export const fullName = () => need('Enter your full name', 'पूरा नाम लिखें').max(120)
/** The server's rule for customers. */
export const password = () => z.string().min(8, tr('Use at least 8 characters', 'कम से कम 8 अक्षर')).refine((s) => new Set(s).size >= 5, tr('Please choose a less repetitive password', 'कम दोहराव वाला पासवर्ड चुनें'))
export const contactSchema = () => z.object({ fullName: fullName(), email: email(), phone: phone(), qualification: z.string().max(190), question: need('Tell the astrologer what you want to ask', 'अपना प्रश्न लिखें').max(4000) })
export const messageSchema = () => z.object({ name: fullName(), email: email(), message: need('Write your message', 'अपना संदेश लिखें').max(4000) })

/** Typed day, month and year to yyyy-mm-dd, or null when no such day exists or it is outside what the engine supports. */
export function toDate(d: string, m: string, y: string, now = new Date()) {
  const [dd, mm, yy] = [Number(d), Number(m), Number(y)]
  if (!/^\d{4}$/.test(y) || yy < 1800 || !dd || !mm || mm > 12) return null
  const x = new Date(Date.UTC(yy, mm - 1, dd))
  if (x.getUTCDate() !== dd || x.getUTCMonth() !== mm - 1 || x.getTime() > now.getTime()) return null
  return `${y}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`
}
/** Twelve-hour clock to HH:mm, or null. */
export function toTime(h: string, m: string, half: 'AM' | 'PM') {
  const hh = Number(h), mm = Number(m)
  if (!/^\d{1,2}$/.test(h) || !/^\d{1,2}$/.test(m) || hh < 1 || hh > 12 || mm > 59) return null
  return `${String((hh % 12) + (half === 'PM' ? 12 : 0)).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
}
