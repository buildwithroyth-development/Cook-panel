// Objects are sent as JSON. Give `type` to send text or a file as it is.
export async function api(path, { method = 'GET', body, type } = {}) {
  let res
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': type ?? 'application/json' } : undefined,
      body: body && !type ? JSON.stringify(body) : body,
    })
  } catch {
    throw new Error('Cannot reach the server')
  }
  if (res.status === 204) return null
  const data = await res.json().catch(() => null)
  if (!res.ok || data === null) throw new Error(data?.error ?? 'Cannot reach the server')
  return data
}
