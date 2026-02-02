// API base URL dari environment variable, fallback ke empty string untuk development (proxy)
const API_BASE_URL = import.meta.env.VITE_API_URL || ''

async function parseJson(res) {
  const text = await res.text()
  try {
    return text ? JSON.parse(text) : null
  } catch {
    return null
  }
}

export async function apiGet(path) {
  // Gunakan API_BASE_URL jika path tidak dimulai dengan http
  const url = path.startsWith('http') ? path : `${API_BASE_URL}${path}`
  const res = await fetch(url)
  const data = await parseJson(res)
  if (!res.ok) {
    const msg = data?.error || `Request failed (${res.status})`
    throw new Error(msg)
  }
  return data
}

export async function apiPost(path, body) {
  // Gunakan API_BASE_URL jika path tidak dimulai dengan http
  const url = path.startsWith('http') ? path : `${API_BASE_URL}${path}`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  })
  const data = await parseJson(res)
  if (!res.ok) {
    const msg = data?.error || `Request failed (${res.status})`
    throw new Error(msg)
  }
  return data
}


