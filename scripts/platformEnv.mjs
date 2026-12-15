/*
  AI heeft lichtelijk hierbij geholpen
  dit bestand zoekt uit waar het escape-room-platform en php staan (voor npm run dev:platform en build:platform)
  leest PLATFORM_DIR en PHP_BIN uit .env.local, die zit in gitignore dus iedereen zet daar z'n eigen paden in
  checkt ook of sync.php en config.php er zijn, anders stopt hij met een melding
*/
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

function leesEnvLocal() {
  const bestand = resolve('.env.local')
  if (!existsSync(bestand)) return {}
  const uit = {}
  for (const regel of readFileSync(bestand, 'utf8').split(/\r?\n/)) {
    const m = regel.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/)
    if (m) uit[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
  return uit
}

const envLocal = leesEnvLocal()
const waarde = (naam) => process.env[naam] || envLocal[naam] || ''

export function platformDir(argument) {
  const dir = argument || waarde('PLATFORM_DIR')
  if (!dir) {
    console.error('Waar staat het escape-room-platform? Zet PLATFORM_DIR=<pad> in .env.local.')
    process.exit(1)
  }
  if (!existsSync(resolve(dir, 'app', 'sync.php'))) {
    console.error(`Geen app/sync.php gevonden in ${resolve(dir)}. Klopt PLATFORM_DIR?`)
    process.exit(1)
  }
  // config.php staat niet op github, die moet je zelf maken
  if (!existsSync(resolve(dir, 'app', 'config.php'))) {
    console.error(`Geen app/config.php. Kopieer ${resolve(dir, 'app', 'config.example.php')} naar config.php en vul je wachtwoorden in.`)
    process.exit(1)
  }
  return resolve(dir)
}

export const phpBin = () => waarde('PHP_BIN') || 'php'
