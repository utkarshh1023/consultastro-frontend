import { create } from 'zustand'
import { readSecret, writeSecret } from './secure'

/** The backend lets people book without an account and hands back a private token. It is the only key to that booking, so it is stored like a password. */
export type GuestBooking = { id: number; token: string; serviceName: string }
const KEY = 'guest_bookings'

export const useGuest = create<{ list: GuestBooking[]; load: () => Promise<void>; add: (b: GuestBooking) => Promise<void> }>()((set, get) => ({
  list: [],
  async load() { try { set({ list: JSON.parse((await readSecret(KEY)) ?? '[]') }) } catch { /* unreadable: start again */ } },
  async add(b) {
    const list = [b, ...get().list.filter((x) => x.id !== b.id)].slice(0, 12)
    set({ list })
    await writeSecret(KEY, JSON.stringify(list)).catch(() => {})
  },
}))
export const guestToken = (id: number) => useGuest.getState().list.find((b) => b.id === id)?.token
