import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { get, post } from './api'
import { useSession } from './session'
import type { Article, ArticlePage, Astrologer, Birth, BirthProfile, Booking, Chart, FullArticle, Notice, Payment, Planet, Report, Service, SiteInfo } from './types'

const MINUTE = 60_000

/** Queries under "public" are kept for offline use; "me" is private, stays in memory and goes at sign-out. */
export const useSite = () => useQuery({ queryKey: ['public', 'site'], queryFn: () => get<SiteInfo>('/public/site') })
export const useServices = () => useQuery({ queryKey: ['public', 'services'], queryFn: () => get<Service[]>('/services') })
export const useAstrologers = () => useQuery({ queryKey: ['public', 'astrologers'], queryFn: () => get<Astrologer[]>('/public/astrologers') })
export const useLatest = () => useQuery({ queryKey: ['public', 'latest'], queryFn: () => get<ArticlePage>('/public/articles', { size: 5 }) })
export const useArticles = (q: string, category: string) => useInfiniteQuery({
  queryKey: [q ? 'search' : 'public', 'articles', category, q], initialPageParam: 0,
  queryFn: ({ pageParam }) => get<ArticlePage>('/public/articles', { q, category, page: pageParam, size: 10 }),
  getNextPageParam: (l) => ((l.page.page + 1) * l.page.size < l.page.total ? l.page.page + 1 : undefined),
})
export const useArticle = (slug: string) => useQuery({ queryKey: ['public', 'article', slug], queryFn: () => get<FullArticle>(`/public/articles/${encodeURIComponent(slug)}`) })
export const usePage = (slug: string) => useQuery({ queryKey: ['public', 'page', slug], queryFn: () => get<Article & { body: string }>(`/public/pages/${encodeURIComponent(slug)}`) })
/** Where the grahas are now. `from` is the sign the houses are counted from. */
export const useSky = (from = 0) => useQuery({ queryKey: ['sky', from], queryFn: async () => ({ at: new Date().toISOString(), planets: await get<Planet[]>('/kundli/transits', { from }) }), refetchInterval: 5 * MINUTE, staleTime: 5 * MINUTE })

const useMine = <T,>(key: string, path: string, more?: object) => {
  const user = useSession((s) => s.user)
  return useQuery({ queryKey: ['me', key], queryFn: () => get<T>(path), enabled: !!user, ...more })
}
export const useBookings = () => useMine<Booking[]>('bookings', '/me/bookings', { staleTime: 15_000 })
export const useProfiles = () => useMine<BirthProfile[]>('profiles', '/me/birth-profiles')
export const usePayments = () => useMine<Payment[]>('payments', '/me/payments')
export const useReports = () => useMine<Report[]>('reports', '/me/reports')
export const useNotices = () => useMine<Notice[]>('notices', '/me/notifications')

export const birthBody = (b: Birth, ayanamsa?: string) => ({ date: b.date, time: b.time, latitude: b.place.latitude, longitude: b.place.longitude, timezone: b.place.timezone, ayanamsa })
export const useChart = (b?: Birth | null) => useQuery({ queryKey: ['me', 'chart', b && birthBody(b)], enabled: !!b, staleTime: Infinity, queryFn: () => post<Chart>('/kundli/calculate', birthBody(b!)) })

export const fromProfile = (p: BirthProfile): Birth => ({ label: p.label, date: p.birthDate, time: p.birthTime.slice(0, 5), place: { name: p.place, country: '', latitude: p.latitude, longitude: p.longitude, timezone: p.timezone } })
export const placeName = (p: { name: string; country: string }) => [p.name, p.country].filter(Boolean).join(', ')
export const saveProfile = (b: Birth, label: string) => post<{ id: number }>('/me/birth-profiles', { label, birthDate: b.date, birthTime: b.time, place: placeName(b.place), latitude: b.place.latitude, longitude: b.place.longitude, timezone: b.place.timezone })
