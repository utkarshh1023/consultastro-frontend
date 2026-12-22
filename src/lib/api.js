import axios from 'axios'

/** The access token lives only in memory; the refresh token is an HttpOnly cookie that scripts cannot read. */
let token = null
let refreshing = null
let onSignedOut = () => {}

export const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1', withCredentials: true, headers: { 'X-Requested-With': 'web' } })

export const setToken = (t) => { token = t }
export const whenSignedOut = (fn) => { onSignedOut = fn }

export function refresh() {
  refreshing ??= api.post('/auth/refresh', null, { skipRefresh: true })
    .then((r) => { token = r.data.accessToken; return r.data.user })
    .finally(() => { refreshing = null })
  return refreshing
}

api.interceptors.request.use((c) => {
  if (token) c.headers.Authorization = `Bearer ${token}`
  return c
})

api.interceptors.response.use((r) => r, async (error) => {
  const { config, response } = error
  if (response?.status === 401 && response.data?.code === 'UNAUTHENTICATED' && !config.skipRefresh) {
    try {
      await refresh()
    } catch {
      token = null
      onSignedOut()
      return Promise.reject(error)
    }
    return api({ ...config, skipRefresh: true })
  }
  return Promise.reject(error)
})

export const get = (url, params) => api.get(url, { params }).then((r) => r.data)
export const post = (url, body) => api.post(url, body).then((r) => r.data)
export const put = (url, body) => api.put(url, body).then((r) => r.data)
export const patch = (url, body) => api.patch(url, body).then((r) => r.data)
export const del = (url) => api.delete(url).then((r) => r.data)

export function message(error) {
  const d = error?.response?.data
  if (d?.fields && Object.keys(d.fields).length) return `${d.message}: ${Object.entries(d.fields).map(([k, v]) => `${k} ${v}`).join(', ')}`
  if (d?.message) return d.message
  return error?.response ? 'The server could not complete this. Please try again.' : 'Cannot reach the server. Check your connection and try again.'
}
