/** Shapes returned by the consultASTRO v2 backend (see MOBILE_API_INTEGRATION.md). */
export type User = { id: number; email: string; fullName: string; phone: string; role: string; language: 'en' | 'hi'; totpEnabled: boolean; deletionRequested: boolean }
export type Session = { accessToken: string; refreshToken: string | null; user: User }

export type Service = {
  id: number; slug: string; title: string; description: string; details: string | null; category: string; listPrice: number; price: number
  priceUsd: number | null; discountPercent: number; duration: number; imageUrl: string | null; deliveryType: 'LIVE' | 'REPORT'; featured: boolean
}
export type Astrologer = { id: number; name: string; bio: string | null; languages: string | null; specialities: string | null; experienceYears: number | null; photoUrl: string | null; timezone: string; bookable: number | boolean }

export type Article = { id: number; slug: string; title: string; excerpt: string | null; coverUrl: string | null; category: string | null; tags: string | null; author: string | null; publishedAt: string; readMinutes: number }
export type FullArticle = Article & { body: string; related?: Article[]; updatedAt: string }
export type ArticlePage = { page: { items: Article[]; total: number; page: number; size: number }; categories: { name: string; total: number }[] }

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED' | 'NEEDS_RESCHEDULE'
export type Booking = {
  id: number; serviceName: string; price: number; discount: number; paymentStatus: string; bookingStatus: BookingStatus; startsAt: string | null; endsAt: string | null
  createdAt: string; astrologerId: number | null; astrologerName: string | null
}
export type NewBooking = { bookingId: number; bookingToken: string; serviceName: string; servicePrice: number; priceUsd: number | null; paymentRequired: boolean; holdUntil: string }
export type PaymentState = { id: number; serviceName: string; price: number; paymentStatus: string; bookingStatus: BookingStatus; startsAt: string | null }
export type Payment = { id: number; bookingId: number; provider: string; providerPaymentId: string; amountMinor: number; refundedMinor: number; currency: string; status: string; paidAt: string; serviceName: string; fullName: string; email: string }

export type Place = { name: string; country: string; latitude: number; longitude: number; timezone: string; hindi?: string }
export type Birth = { label: string; date: string; time: string; place: Place }
export type BirthProfile = { id: number; label: string; gender: string | null; birthDate: string; birthTime: string; place: string; latitude: number; longitude: number; timezone: string }

export type Point = { longitude: number; sign: number; degree: number; nakshatra: number; pada: number }
export type Planet = Point & { name: string; nakshatraLord: string; house: number; signLord: string; speed: number; retrograde: boolean; combust: boolean; dignity: string }
export type Period = { lord: string; start: string; end: string; sub: Period[] }
export type Chart = {
  engineVersion: string; ayanamsaName: string; ayanamsa: number; birthUtc: string; utcOffset: string; timezone: string; latitude: number; longitude: number; notes: string[]
  lagna: Point; planets: Planet[]; houses: { number: number; sign: number; lord: string; lordHouse: number; occupants: string[] }[]
  vargas: Record<string, { lagna: number; planets: Record<string, number> }>; dashas: Period[]; currentDasha: Period[]; manglik: { fromLagna: boolean; fromMoon: boolean }
}
export type Match = { total: number; max: number; kootas: { name: string; points: number; max: number }[]; groomManglik: boolean; brideManglik: boolean }
export type Report = { id: number; topic: string; language: string; content: string; createdAt?: string; label?: string | null }
export type Notice = { id: number; code: string; subject: string; body: string; bookingId: number | null; createdAt: string }

export type SiteInfo = {
  site: { brand: string; email: string; phone: string; whatsapp: string; address: string; social: Record<string, string>; bookingPolicy: string; refundPolicy: string; maintenance: boolean; maintenanceMessage: string; flags: { ai: boolean; kundli: boolean; matching: boolean; booking: boolean } }
  homepage: { banner: { enabled: boolean; text?: string; link?: string }; banners: { enabled?: boolean; title: string; text: string; button: string; link: string; imageUrl: string }[]; faq: { q: string; a: string }[] }
  astrology: { defaultAyanamsa: string; chartStyles: ChartStyle[]; vargas: string[] }
}
export type ChartStyle = 'north' | 'south' | 'east'
