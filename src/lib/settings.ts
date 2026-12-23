import AsyncStorage from '@react-native-async-storage/async-storage'
import { getLocales } from 'expo-localization'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Article, ChartStyle } from './types'

export type Lang = 'en' | 'hi'
export type ThemeChoice = 'system' | 'light' | 'dark'

type Settings = {
  onboarded: boolean; lang: Lang; theme: ThemeChoice; chartStyle: ChartStyle; remind: boolean; push: boolean; noticesSeenAt: string; bookmarks: Article[]; ready: boolean
  set: (s: Partial<Settings>) => void; toggleBookmark: (a: Article) => void
}

/** Preferences only: nothing private is kept here. */
export const useSettings = create<Settings>()(persist((set) => ({
  onboarded: false, lang: getLocales()[0]?.languageCode === 'hi' ? 'hi' : 'en', theme: 'dark', chartStyle: 'north', remind: true, push: false, noticesSeenAt: '', bookmarks: [], ready: false,
  set: (s) => set(s),
  toggleBookmark: (a) => set((s) => ({ bookmarks: s.bookmarks.some((b) => b.slug === a.slug) ? s.bookmarks.filter((b) => b.slug !== a.slug) : [{ id: a.id, slug: a.slug, title: a.title, excerpt: a.excerpt, coverUrl: a.coverUrl, category: a.category, tags: a.tags, author: a.author, publishedAt: a.publishedAt, readMinutes: a.readMinutes }, ...s.bookmarks] })),
}), {
  name: 'settings', storage: createJSONStorage(() => AsyncStorage),
  partialize: ({ ready, set, toggleBookmark, ...rest }) => rest,
  onRehydrateStorage: () => () => useSettings.setState({ ready: true }),
}))

/** t('English', 'हिंदी') in the chosen language. */
export function useT() {
  const lang = useSettings((s) => s.lang)
  return (en: string, hi?: string) => (lang === 'hi' && hi ? hi : en)
}
export const tr = (en: string, hi?: string) => (useSettings.getState().lang === 'hi' && hi ? hi : en)
