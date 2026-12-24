const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '')
export const API_BASE = API_URL
export const mediaUrl = (value) => {
  if (!value) return ''
  if (/^https?:\/\//i.test(value) || value.startsWith('data:')) return value
  const origin = API_URL.replace(/\/api$/, '')
  const relative = value.replace(/^\//, '')
  return `${origin}/${relative.startsWith('storage/') ? relative : `storage/${relative}`}`
}
export async function api(path, options = {}, token = '') {
  const headers = { Accept: 'application/json', ...(options.headers || {}) }
  if (token) headers.Authorization = `Bearer ${token}`
  let body = options.body
  if (body && !(body instanceof FormData) && typeof body !== 'string') {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(body)
  }
  const response = await fetch(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`, { ...options, headers, body })
  if (response.status === 204) return null
  const raw = await response.text()

const data = (() => {
  try {
    return raw ? JSON.parse(raw) : null
  } catch {
    return { message: raw }
  }
})()
  return data
}
