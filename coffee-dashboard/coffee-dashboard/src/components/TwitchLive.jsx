import { useEffect, useState } from 'react'
import './twitch-live.css'

const CHANNEL = 'gaufregentille'
const TWITCH = 'https://www.twitch.tv/' + CHANNEL
const CHAT = 'https://www.twitch.tv/popout/' + CHANNEL + '/chat?popout='
const STATUS = '/.netlify/functions/twitch-live'

// Un seul poll pour toute l'application, suspendu lorsque l'onglet est masqué.
export function useTwitchLive() {
  const [stream, setStream] = useState(null)
  useEffect(() => {
    let stopped = false, timer, controller
    async function check() {
      if (stopped || document.hidden || controller) return
      clearTimeout(timer)
      const request = new AbortController()
      controller = request
      const deadline = setTimeout(() => request.abort(), 12000)
      let interval = 60000
      try {
        const response = await fetch(STATUS, { signal: request.signal, cache: 'no-cache' })
        if (!response.ok) throw new Error('statut indisponible')
        const data = await response.json()
        if (!stopped) setStream(data.live === true && data.stream ? data.stream : null)
        if (data.configured === false) interval = 300000
      } catch {
        if (!stopped) setStream(null)
      } finally {
        clearTimeout(deadline)
        controller = null
        if (!stopped && !document.hidden) timer = setTimeout(check, interval)
      }
    }
    function visibility() {
      clearTimeout(timer)
      if (!document.hidden) check()
    }
    document.addEventListener('visibilitychange', visibility)
    check()
    return () => {
      stopped = true
      clearTimeout(timer)
      controller?.abort()
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [])
  return stream
}

export function TwitchLiveBadge({ live, onOpen }) {
  if (!live) return null
  return <button type="button" className="ks-twitch-badge" onClick={onOpen} aria-label="GaufreGentille est en direct sur Twitch" title="Regarder le direct">
    <i aria-hidden="true" /><span>EN DIRECT</span>
  </button>
}

export function TwitchLiveBanner({ stream, onOpen }) {
  return <section className="ks-twitch-banner" aria-label="Direct Twitch">
    <div className="ks-shell ks-twitch-banner-inner">
      <div>
        <span className="ks-twitch-kicker"><i aria-hidden="true" /> GAUFREGENTILLE · EN DIRECT</span>
        <h2>Le Kissa est ouvert<span>.</span></h2>
        <p>{stream.title || 'Retrouvons-nous sur Twitch.'}</p>
        {stream.game && <small>{stream.game}</small>}
      </div>
      <button type="button" onClick={onOpen} className="ks-twitch-cta">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
        Regarder le direct
      </button>
    </div>
  </section>
}

export function TwitchLiveDock({ stream, onClose }) {
  const [accepted, setAccepted] = useState(false)
  const [minimized, setMinimized] = useState(false)
  const [wide, setWide] = useState(() => window.innerWidth >= 440)
  useEffect(() => {
    const media = window.matchMedia('(min-width: 440px)')
    const update = () => setWide(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    const key = e => { if (e.key === 'Escape' && !document.querySelector('.ks-menu')) onClose() }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [onClose])
  const params = new URLSearchParams({ channel: CHANNEL, parent: window.location.hostname, autoplay: 'false' })
  return <aside className="ks-twitch-dock" aria-label="Lecteur du direct Twitch">
    <header className="ks-twitch-dock-head">
      <div><span className="ks-twitch-kicker"><i aria-hidden="true" /> EN DIRECT</span><strong>Le Kissa est ouvert.</strong></div>
      <button type="button" onClick={() => setMinimized(v => !v)} aria-label={minimized ? 'Déplier le lecteur' : 'Replier le lecteur (arrête la vidéo)'} aria-expanded={!minimized}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={minimized ? 'M5 15l7-7 7 7' : 'M5 9l7 7 7-7'} /></svg>
      </button>
      <button type="button" onClick={onClose} aria-label="Fermer le lecteur et retirer son activation">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </header>
    {!minimized && <>
      {wide && accepted ? <iframe className="ks-twitch-frame" title="Direct Twitch de GaufreGentille" src={'https://player.twitch.tv/?' + params.toString()} allowFullScreen allow="fullscreen; autoplay" /> :
        <div className="ks-twitch-consent">
          <p>{wide ? 'Le lecteur est fourni par Twitch. Son activation transmet des données techniques à Twitch et peut autoriser des traceurs tiers.' : 'Le lecteur Twitch nécessite au moins 400 pixels de largeur. Retrouve le direct sur Twitch.'}</p>
          {wide && <button className="ks-twitch-cta" type="button" onClick={() => setAccepted(true)}>Accepter et charger le lecteur</button>}
          {wide && <a href="/confidentialite.html">Confidentialité</a>}
        </div>}
      <div className="ks-twitch-dock-meta">
        <p>{stream.title || 'GaufreGentille en direct'}</p>
        <div><a href={TWITCH} target="_blank" rel="noopener noreferrer">Ouvrir sur Twitch</a><a href={CHAT} target="_blank" rel="noopener noreferrer">Chat Twitch</a></div>
        {accepted && <button type="button" className="ks-twitch-revoke" onClick={() => setAccepted(false)}>Retirer l’activation du lecteur</button>}
      </div>
    </>}
  </aside>
}
