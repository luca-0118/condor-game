/*
  LET OP: basically gekopieerd van het platform van Condor
  (wolfmind spul/games/demo-room/leaderboard-client.js), alleen in typescript gezet.
  alleen stop() is van ons, anders draaien er 2 timers in react

  al dat achtergrond gedoe is omdat browsers timers op de achtergrond vertragen,
  anders staat een team ineens offline op het leaderboard
*/

// zonder team geeft sync.php een 400
export type TeamState = {
  team: string
  code: string
  step: number
  total: number
  label: string
  solved: number
  hints: number
  remaining: number
  running: boolean
  done: boolean
}

export type LeaderboardOptions = {
  url: string
  game: string
  every?: number
  state: () => TeamState
  onStatus?: (ok: boolean, fails: number) => void
}

export type Leaderboard = {
  push: () => void
  beacon: () => void
  stop: () => void
}

export function startLeaderboard(cfg: LeaderboardOptions): Leaderboard {
  let last = 0
  let fails = 0
  let lock: WakeLockSentinel | null = null
  let stopped = false
  const retries = new Set<number>() // zodat stop() ze kan cancelen

  const body = () => {
    const s = cfg.state()
    return JSON.stringify({
      game: cfg.game,
      team: s.team || '',
      code: s.code || '',
      step: s.step | 0,
      total: s.total | 0,
      label: s.label || '',
      solved: s.solved | 0,
      hints: s.hints | 0,
      remaining: s.remaining | 0,
      running: !!s.running,
      done: !!s.done,
    })
  }

  const mark = (ok: boolean) => {
    fails = ok ? 0 : fails + 1
    cfg.onStatus?.(ok, fails)
  }

  // 1 herkansing na 4 sec
  const retry = () => {
    const id = window.setTimeout(() => {
      retries.delete(id)
      push()
    }, 4000)
    retries.add(id)
  }

  function push() {
    if (stopped) return
    if (!cfg.state().team) return // nog niks te sturen
    last = Date.now()
    try {
      fetch(cfg.url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' }, // text/plain = geen CORS gedoe
        body: body(),
        keepalive: true,
        cache: 'no-store',
      })
        .then((r) => {
          mark(r.ok)
          if (!r.ok) retry()
        })
        .catch(() => {
          mark(false)
          retry()
        })
    } catch {
      mark(false)
    }
  }

  // tab gaat dicht, fetch wordt dan vaak gecanceld maar sendBeacon niet
  function beacon() {
    if (stopped) return
    if (!cfg.state().team) return
    try {
      if (navigator.sendBeacon) navigator.sendBeacon(cfg.url, new Blob([body()], { type: 'text/plain' }))
      else push()
    } catch {
      // kan niks meer aan gedaan worden
    }
  }

  // check de echte klok, de timer loopt achter op de achtergrond
  const tick = () => {
    const gap = (cfg.every || 10) * 1000
    if (Date.now() - last >= gap * 0.9) push()
  }

  // scherm niet laten slapen tijdens het spel
  const keepAwake = () => {
    if (!('wakeLock' in navigator) || lock) return
    navigator.wakeLock
      .request('screen')
      .then((l) => {
        lock = l
        l.addEventListener('release', () => { lock = null })
      })
      .catch(() => {})
  }

  const back = () => {
    if (document.visibilityState === 'visible') {
      push()
      keepAwake()
    }
  }

  const timer = window.setInterval(tick, (cfg.every || 10) * 1000)
  document.addEventListener('visibilitychange', back)
  window.addEventListener('focus', back)
  window.addEventListener('online', push)
  window.addEventListener('pageshow', back) // terug/vooruit knop
  window.addEventListener('pagehide', beacon)
  keepAwake()

  return {
    push,
    beacon,
    // van ons, hun versie heeft dit niet nodig
    stop() {
      stopped = true
      window.clearInterval(timer)
      retries.forEach((id) => window.clearTimeout(id))
      document.removeEventListener('visibilitychange', back)
      window.removeEventListener('focus', back)
      window.removeEventListener('online', push)
      window.removeEventListener('pageshow', back)
      window.removeEventListener('pagehide', beacon)
      lock?.release().catch(() => {})
      lock = null
    },
  }
}
