import { Platform } from 'react-native'
import * as SecureStore from 'expo-secure-store'

/** Android Keystore / iOS Keychain. The browser build exists for development only and keeps these values in memory. */
const memory = new Map<string, string>()
const web = Platform.OS === 'web'
const options: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY }

export async function readSecret(key: string) {
  if (web) return memory.get(key) ?? null
  // A phone restored from a backup can hold values its new keystore cannot open. Treat them as absent.
  return SecureStore.getItemAsync(key, options).catch(() => null)
}
export async function writeSecret(key: string, value: string | null) {
  if (web) { if (value === null) memory.delete(key); else memory.set(key, value); return }
  if (value === null) await SecureStore.deleteItemAsync(key, options)
  else await SecureStore.setItemAsync(key, value, options)
}
