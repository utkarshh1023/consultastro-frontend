import * as SecureStore from 'expo-secure-store'
import { ApiError, get, post, setAccessToken } from '@/lib/api'
import { useSession } from '@/lib/session'

const user = { id: 1, email: 'a@b.c', fullName: 'Asha', phone: '', role: 'CUSTOMER', language: 'en', totpEnabled: false, deletionRequested: false }
const answer = (status: number, body?: unknown) => ({ status, text: async () => (body === undefined ? '' : JSON.stringify(body)) })
const net = jest.fn()
beforeEach(async () => { net.mockReset(); globalThis.fetch = net as never; await useSession.getState().enter({ accessToken: 'old', refreshToken: 'sid.r1', user } as never) })
const saved = () => SecureStore.getItemAsync('refresh_token')

it('renews once for many requests that expire together, and stores the new token', async () => {
  let valid = 'new'
  net.mockImplementation(async (url: string, o: { headers: Record<string, string> }) => (url.endsWith('/auth/mobile/refresh') ? answer(200, { accessToken: valid, refreshToken: 'sid.r2', user }) : o.headers.Authorization === `Bearer ${valid}` ? answer(200, []) : answer(401, { code: 'UNAUTHENTICATED', message: 'Please sign in' })))
  await Promise.all([get('/me/bookings'), get('/me/payments'), get('/me/reports')])
  expect(net.mock.calls.filter(([u]) => u.endsWith('/refresh'))).toHaveLength(1)
  expect(await saved()).toBe('sid.r2')
})
it('signs out when the server ended the session', async () => {
  net.mockImplementation(async (url: string) => (url.endsWith('/refresh') ? answer(401, { code: 'SESSION_EXPIRED', message: 'Please sign in again' }) : answer(401, { code: 'UNAUTHENTICATED', message: 'x' })))
  await expect(get('/me/bookings')).rejects.toThrow()
  expect([useSession.getState().user, await saved()]).toEqual([null, null])
})
it('stays signed in when the phone is only offline', async () => {
  net.mockImplementation(async (url: string) => { if (url.endsWith('/refresh')) throw new TypeError('Network request failed'); return answer(401, { code: 'UNAUTHENTICATED', message: 'x' }) })
  await expect(get('/me/bookings')).rejects.toThrow()
  expect(useSession.getState().user?.id).toBe(1)
  expect(await saved()).toBe('sid.r1')
})
it('does not renew after a wrong password, and never sends the website’s cookies', async () => {
  net.mockResolvedValue(answer(401, { code: 'BAD_CREDENTIALS', message: 'Email or password is incorrect' }))
  await expect(post('/auth/mobile/login', {}, { anonymous: true })).rejects.toMatchObject({ code: 'BAD_CREDENTIALS' })
  expect(net).toHaveBeenCalledTimes(1)
  expect(net.mock.calls[0][1]).toMatchObject({ credentials: 'omit' })
  expect(net.mock.calls[0][1].headers.Authorization).toBeUndefined()
})
it('explains a lost connection and a page that is not ours', async () => {
  setAccessToken(null)
  net.mockRejectedValueOnce(new TypeError('x'))
  await expect(get('/services')).rejects.toMatchObject({ status: 0, code: 'OFFLINE' })
  net.mockResolvedValueOnce({ status: 502, text: async () => '<html>' })
  await expect(get('/services')).rejects.toBeInstanceOf(ApiError)
  net.mockResolvedValueOnce({ status: 200, text: async () => { throw new TypeError('cut off') } })
  await expect(get('/services')).rejects.toMatchObject({ status: 0, code: 'OFFLINE' })
  net.mockResolvedValueOnce({ status: 200, text: async () => '<html>Wi-Fi login</html>' })
  await expect(get('/services')).rejects.toBeInstanceOf(ApiError)
})
