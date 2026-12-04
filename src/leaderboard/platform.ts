
// instellingen voor het escape room platform

declare global {
  interface Window {
    // code van het team, serve.php zet deze erin
    WM_CODE?: string
  }
}

// room id, moet hetzelfde zijn als in config.php en leaderboard.html!!
export const GAME_ID = 'osint-social-media'

// elke 10 sec de stand sturen
export const CHECK_IN_ELKE = 10

// serve.php locatie
export const opPlatform = () => window.location.pathname.includes('/serve.php/')

/*
  waar staat sync.php:
  1. VITE_SYNC_URL als die er is (npm run dev:platform zet die)
  2. via serve.php -> sync.php staat in dezelfde app map
  3. anders null, dan sturen we niks
*/
export function syncUrl(): string | null {
  const uitEnv = import.meta.env.VITE_SYNC_URL as string | undefined
  if (uitEnv) return uitEnv
  const pad = window.location.pathname
  const i = pad.indexOf('/serve.php/')
  if (i > -1) return pad.slice(0, i) + '/sync.php'
  return null
}

// leeg als je niet via het platform speelt
export const toegangsCode = () => window.WM_CODE ?? ''
