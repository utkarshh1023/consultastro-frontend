import { create } from 'zustand'
import type { Birth } from './types'

/** Birth details on their way from a form to a chart or a booking. Kept in memory only. */
export const useDraft = create<{ birth: Birth | null; setBirth: (b: Birth | null) => void }>()((set) => ({ birth: null, setBirth: (birth) => set({ birth }) }))
