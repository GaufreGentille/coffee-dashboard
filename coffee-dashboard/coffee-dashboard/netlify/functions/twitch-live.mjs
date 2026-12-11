// Le navigateur ne voit jamais les identifiants Twitch.
const CHANNEL = 'gaufregentille'
const TOKEN_URL = 'https://id.twitch.tv/oauth2/token'
const STREAM_URL = 'https://api.twitch.tv/helix/streams?user_login=' + CHANNEL
let cachedToken = null
let tokenPending = null

// Codes de diagnostic fermés : jamais de corps HTTP, jeton ou secret Twitch.
class TwitchFailure extends Error {
  constructor(stage, reason, status = null) {
    super(stage + ':' + reason)
    this.stage = stage
    this.reason = reason
    this.status = status
  }
}
async function twitchFetch(stage, url, options) {
  let response
  try {
    response = await fetch(url, { ...options, signal: AbortSignal.timeout(6000) })
  } catch (e) {
    throw new TwitchFailure(stage, e?.name === 'TimeoutError' || e?.name === 'AbortError' ? 'timeout' : 'network')
  }
  return response
}
async function twitchJson(stage, response) {
  if (!response.ok) throw new TwitchFailure(stage, 'http', response.status)
  try { return await response.json() }
  catch { throw new TwitchFailure(stage, 'invalid_response') }
}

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
      const response = await twitchFetch('oauth', TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ client_id: id, client_secret: secret, grant_type: 'client_credentials' }),
      })
      const data = await twitchJson('oauth', response)
      if (typeof data?.access_token !== 'string' || !data.access_token || !Number.isFinite(data.expires_in)) throw new TwitchFailure('oauth', 'invalid_response')
      cachedToken = { value: data.access_token, until: Date.now() + Math.max(0, data.expires_in - 60) * 1000 }
      return cachedToken.value
    })().finally(() => { tokenPending = null })
  }
  return tokenPending
}
async function streams(id, secret) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const access = await token(id, secret)
    const response = await twitchFetch('helix', STREAM_URL, {
      headers: { 'Client-Id': id, Authorization: 'Bearer ' + access },
    })
    if (response.status === 401 && attempt === 0) { cachedToken = null; continue }
    const data = await twitchJson('helix', response)
    if (!Array.isArray(data?.data)) throw new TwitchFailure('helix', 'invalid_response')
    return data.data
  }
  throw new TwitchFailure('helix', 'http', 401)
}
export default async function handler(req) {
  if (req.method !== 'GET') return json({ error: 'method_not_allowed' }, 405)
  const id = process.env.TWITCH_CLIENT_ID?.trim()
  const secret = process.env.TWITCH_CLIENT_SECRET?.trim()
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
  } catch (e) {
    // Ne jamais renvoyer ou journaliser les erreurs OAuth brutes.
    const diagnostic = e instanceof TwitchFailure
      ? { stage: e.stage, reason: e.reason, ...(e.status !== null ? { upstreamStatus: e.status } : {}) }
      : { stage: 'internal', reason: 'unexpected' }
    console.warn('Twitch status unavailable', diagnostic)
    return json({ configured: true, live: false, error: 'status_unavailable', ...diagnostic }, 503)
  }
}
