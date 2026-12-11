import test from 'node:test'
import assert from 'node:assert/strict'
import handler from '../netlify/functions/twitch-live.mjs'

test('statut public, mode désactivé, direct, hors ligne, renouvellement et erreur', async () => {
  const originalFetch = globalThis.fetch
  const oldId = process.env.TWITCH_CLIENT_ID, oldSecret = process.env.TWITCH_CLIENT_SECRET
  const request = () => new Request('https://kissasoko.gg/.netlify/functions/twitch-live')
  try {
    delete process.env.TWITCH_CLIENT_ID
    delete process.env.TWITCH_CLIENT_SECRET
    globalThis.fetch = () => { throw Error('unexpected fetch') }
    assert.deepEqual(await (await handler(request())).json(), { configured: false, live: false })
    assert.equal((await handler(new Request(request().url, { method: 'POST' }))).status, 405)
    process.env.TWITCH_CLIENT_ID = 'test-client'
    process.env.TWITCH_CLIENT_SECRET = 'test-secret'
    let tokens = 0, mode = 'live', calls = 0
    globalThis.fetch = async (url, opts) => {
      if (url.includes('/oauth2/token')) {
        tokens++
        assert.equal(opts.body.get('grant_type'), 'client_credentials')
        return Response.json({ access_token: 'test-token-' + tokens, expires_in: 3600 })
      }
      calls++
      assert.equal(opts.headers['Client-Id'], 'test-client')
      assert.ok(url.endsWith('user_login=gaufregentille'))
      if (mode === 'unauthorized') { mode = 'live'; return new Response('', { status: 401 }) }
      if (mode === 'error') return new Response('', { status: 502 })
      return Response.json({ data: mode === 'offline' ? [] : [{ user_login: 'gaufregentille', type: 'live', title: 'Test', game_name: 'Coffee', started_at: '2026-12-11T12:00:00Z' }] })
    }
    let response = await handler(request())
    const data = await response.json()
    assert.equal(data.live, true)
    assert.equal(data.stream.title, 'Test')
    assert.ok(response.headers.get('Netlify-CDN-Cache-Control').includes('durable'))
    assert.ok(!JSON.stringify(data).includes('test-token'))
    mode = 'offline'
    assert.equal((await (await handler(request())).json()).live, false)
    assert.equal(tokens, 1)
    mode = 'unauthorized'
    assert.equal((await (await handler(request())).json()).live, true)
    assert.equal(tokens, 2)
    mode = 'error'
    response = await handler(request())
    assert.equal(response.status, 503)
    assert.equal(response.headers.get('Netlify-CDN-Cache-Control'), 'no-store')
    assert.equal(calls, 5)
  } finally {
    globalThis.fetch = originalFetch
    if (oldId === undefined) delete process.env.TWITCH_CLIENT_ID; else process.env.TWITCH_CLIENT_ID = oldId
    if (oldSecret === undefined) delete process.env.TWITCH_CLIENT_SECRET; else process.env.TWITCH_CLIENT_SECRET = oldSecret
  }
})
