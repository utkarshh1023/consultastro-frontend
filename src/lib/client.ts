import AsyncStorage from '@react-native-async-storage/async-storage'
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister'
import { QueryClient, focusManager, onlineManager } from '@tanstack/react-query'
import * as Network from 'expo-network'
import { AppState, Platform } from 'react-native'
import { ApiError } from './api'

const DAY = 864e5

/** Reads are retried twice with growing pauses. Writes never are: a repeated booking must be the person's choice. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000, gcTime: 7 * DAY,
      retry: (n, e) => n < 2 && !(e instanceof ApiError && e.status >= 400 && e.status < 500),
      retryDelay: (n) => Math.min(1000 * 2 ** n, 8000),
    },
    mutations: { retry: false, networkMode: 'always' },
  },
})

/** Only public content is written to disk. Bookings, charts and payments stay in memory. */
export const persistOptions = {
  persister: createAsyncStoragePersister({ storage: AsyncStorage, key: 'public-cache', throttleTime: 2000 }),
  maxAge: 7 * DAY, buster: '1',
  dehydrateOptions: { shouldDehydrateQuery: (q: { queryKey: readonly unknown[]; state: { status: string } }) => q.queryKey[0] === 'public' && q.state.status === 'success' },
}

export function watchDevice() {
  if (Platform.OS === 'web') return () => {}
  onlineManager.setEventListener((set) => {
    Network.getNetworkStateAsync().then((s) => set(s.isConnected !== false)).catch(() => {})
    const sub = Network.addNetworkStateListener((s) => set(s.isConnected !== false))
    return () => sub.remove()
  })
  const sub = AppState.addEventListener('change', (s) => focusManager.setFocused(s === 'active'))
  return () => sub.remove()
}
