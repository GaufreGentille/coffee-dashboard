// Le navigateur ne voit jamais les identifiants Twitch.
const CHANNEL = 'gaufregentille'
const TOKEN_URL = 'https://id.twitch.tv/oauth2/token'
const STREAM_URL = 'https://api.twitch.tv/helix/streams?user_login=' + CHANNEL
let cachedToken = null
let tokenPending = null

function json(body, status = 200, ttl = 45) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-cache',
      'Netlify-CDN-Cache-Control': status === 200 ? 'public, durable, max-age=' + ttl : 'no-store',
    },
  })
}
async function token(id, secret) {
  if (cachedToken && cachedToken.until > Date.now()) return cachedToken.value
  if (!tokenPending) {
    tokenPending = (async () => {
      const response = await fetch(TOKEN_URL, {
        method: 'POST',
        body: new URLSearchParams({ client_id: id, client_secret: secret, grant_type: 'client_credentials' }),
        signal: AbortSignal.timeout(6000),
      })
      if (!response.ok) throw new Error('token')
      const data = await response.json()
      if (typeof data.access_token !== 'string' || !Number.isFinite(data.expires_in)) throw new Error('token')
      cachedToken = { value: data.access_token, until: Date.now() + Math.max(0, data.expires_in - 60) * 1000 }
      return cachedToken.value
    })().finally(() => { tokenPending = null })
  }
  return tokenPending
}
async function streams(id, secret) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const access = await token(id, secret)
    const response = await fetch(STREAM_URL, {
      headers: { 'Client-Id': id, Authorization: 'Bearer ' + access },
      signal: AbortSignal.timeout(6000),
    })
    if (response.status === 401 && attempt === 0) { cachedToken = null; continue }
    if (!response.ok) throw new Error('streams')
    const data = await response.json()
    if (!Array.isArray(data.data)) throw new Error('streams')
    return data.data
  }
  throw new Error('streams')
}
export default async function handler(req) {
  if (req.method !== 'GET') return json({ error: 'method_not_allowed' }, 405)
  const id = process.env.TWITCH_CLIENT_ID
  const secret = process.env.TWITCH_CLIENT_SECRET
  if (!id || !secret) return json({ configured: false, live: false }, 200, 300)
  try {
    const list = await streams(id, secret)
    const stream = list.find(s => s.type === 'live' && s.user_login?.toLowerCase() === CHANNEL)
    if (!stream) return json({ configured: true, live: false })
    return json({ configured: true, live: true, stream: {
      title: typeof stream.title === 'string' ? stream.title : '',
      game: typeof stream.game_name === 'string' ? stream.game_name : '',
      startedAt: typeof stream.started_at === 'string' ? stream.started_at : null,
    } })
  } catch {
    // Ne jamais écrire les erreurs OAuth brutes dans les logs.
    return json({ configured: true, live: false, error: 'status_unavailable' }, 503)
  }
}
