/*
  stuurt de stand naar sync.php van het escape room platform
  dit is basically hoe zij hun leaderboard-client.js voor de demoroom hebben gemaakt
  stop() heb ik toegevoegd, anders stuurt react in dev mode alles 2x
*/

// de velden voor sync.php, team is verplicht anders werkt het niet
export type TeamStand = {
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

export type LeaderboardOpties = {
  url: string
  game: string
  every?: number
  state: () => TeamStand
  onStatus?: (ok: boolean, fails: number) => void
}

export type Leaderboard = {
  push: () => void
  stop: () => void
}

export function startLeaderboard(opties: LeaderboardOpties): Leaderboard {
  const gap = (opties.every ?? 10) * 1000
  let laatste = 0
  let fouten = 0
  let gestopt = false
  let lock: WakeLockSentinel | null = null
  const herkansingen = new Set<number>()

  const body = () => {
    const s = opties.state()
    return JSON.stringify({
      game: opties.game,
      team: s.team,
      code: s.code,
      step: s.step | 0,
      total: s.total | 0,
      label: s.label,
      solved: s.solved | 0,
      hints: s.hints | 0,
      remaining: s.remaining | 0,
      running: !!s.running,
      done: !!s.done,
    })
  }

  const markeer = (ok: boolean) => {
    fouten = ok ? 0 : fouten + 1
    opties.onStatus?.(ok, fouten)
  }

  const herkans = () => {
    const id = window.setTimeout(() => {
      herkansingen.delete(id)
      push()
    }, 4000)
    herkansingen.add(id)
  }

  function push() {
    if (gestopt || !opties.state().team) return // geen team = niks sturen
    laatste = Date.now()
    fetch(opties.url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: body(),
      keepalive: true,
      cache: 'no-store',
    })
      .then((r) => {
        markeer(r.ok)
        if (!r.ok) herkans()
      })
      .catch(() => {
        markeer(false)
        herkans()
      })
  }

  // tab gaat dicht, sendBeacon komt dan nog wel aan (fetch niet altijd)
  const beacon = () => {
    if (gestopt || !opties.state().team) return
    try {
      if (navigator.sendBeacon) navigator.sendBeacon(opties.url, new Blob([body()], { type: 'text/plain' }))
      else push()
    } catch {
      // idk
    }
  }

  // timers lopen achter in achtergrond tabs
  const tik = () => {
    if (Date.now() - laatste >= gap * 0.9) push()
  }

  const wakker = () => {
    if (!('wakeLock' in navigator) || lock) return
    navigator.wakeLock
      .request('screen')
      .then((l) => {
        lock = l
        l.addEventListener('release', () => { lock = null })
      })
      .catch(() => {})
  }

  const terug = () => {
    if (document.visibilityState === 'visible') {
      push()
      wakker()
    }
  }

  const timer = window.setInterval(tik, gap)
  document.addEventListener('visibilitychange', terug)
  window.addEventListener('focus', terug)
  window.addEventListener('online', push)
  window.addEventListener('pageshow', terug)
  window.addEventListener('pagehide', beacon)
  wakker()

  return {
    push,
    stop() {
      gestopt = true
      window.clearInterval(timer)
      herkansingen.forEach((id) => window.clearTimeout(id))
      document.removeEventListener('visibilitychange', terug)
      window.removeEventListener('focus', terug)
      window.removeEventListener('online', push)
      window.removeEventListener('pageshow', terug)
      window.removeEventListener('pagehide', beacon)
      lock?.release().catch(() => {})
      lock = null
    },
  }
}
