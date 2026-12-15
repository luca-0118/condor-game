// instellingen voor het escape room platform

declare global {
  interface Window {
    WM_CODE?: string
  }
}

// room id, moet hetzelfde zijn als in config.php en leaderboard.html
export const GAME_ID = 'osint-social-media'

// elke hoeveel sec we de stand sturen
export const CHECK_IN_EVERY = 10

// draaien we via serve.php
export const onPlatform = () => window.location.pathname.includes('/serve.php/')

/*
  LET OP: stap 2 is basically gekopieerd van hun demo room
  (wolfmind spul/games/demo-room/index.html, rond regel 97)

  waar staat sync.php:
  1. VITE_SYNC_URL als die er is (npm run dev:platform zet die)
  2. via serve.php -> sync.php staat in dezelfde app map
  3. anders null, dan sturen we niks
*/
export function syncUrl(): string | null {
  const fromEnv = import.meta.env.VITE_SYNC_URL as string | undefined
  if (fromEnv) return fromEnv
  const path = window.location.pathname
  const i = path.indexOf('/serve.php/')
  if (i > -1) return path.slice(0, i) + '/sync.php'
  return null
}

// WM_CODE zet hun serve.php in de pagina, leeg als je niet via het platform speelt
export const accessCode = () => window.WM_CODE ?? ''
