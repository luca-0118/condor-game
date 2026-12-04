/*
  dit is gemaakt met behulp van AI, omdat ik niet begreep hoe ik meerdere dingen te gelijk moest starten
  run alles door: npm run dev:platform
*/
import { execSync, spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { createServer } from 'vite'
import { phpBin, platformDir } from './platformEnv.mjs'

const PHP_ADRES = '127.0.0.1:8000'
const platform = platformDir(process.argv[2])

// pid van php onthouden, als die de vorige keer is blijven hangen ruimen we hem nu op
const PID_BESTAND = resolve('node_modules', '.cache', 'dev-platform-php.pid')
function oudePhpOpruimen() {
  if (!existsSync(PID_BESTAND)) return
  const pid = Number(readFileSync(PID_BESTAND, 'utf8'))
  rmSync(PID_BESTAND, { force: true })
  if (!pid) return
  try {
    // alleen stoppen als het echt php is (pid kan inmiddels van iets anders zijn)
    const info = process.platform === 'win32'
      ? execSync(`tasklist /FI "PID eq ${pid}" /FO CSV /NH`, { encoding: 'utf8' })
      : execSync(`ps -p ${pid} -o comm=`, { encoding: 'utf8' })
    if (/php/i.test(info)) {
      process.kill(pid)
      console.log(`[php] oude php (pid ${pid}) was blijven hangen, opgeruimd`)
    }
  } catch {
    
  }
}
oudePhpOpruimen()

let vite = null
const php = spawn(phpBin(), ['-S', PHP_ADRES], { cwd: platform, stdio: ['ignore', 'pipe', 'pipe'] })
if (php.pid) {
  mkdirSync(dirname(PID_BESTAND), { recursive: true })
  writeFileSync(PID_BESTAND, String(php.pid))
}
php.on('error', (e) => {
  console.error(`[php] kon php niet starten (${e.message}). Zet PHP_BIN=<pad naar php.exe> in .env.local.`)
  stop(1)
})
// php logt elke request, alleen fouten laten zien anders spamt hij alles vol
const filter = (data) => {
  for (const regel of String(data).split(/\r?\n/)) {
    if (/Development Server|Fatal|Warning|Parse error|Failed| \[(4|5)\d\d\]:/.test(regel)) console.log('[php] ' + regel)
  }
}
php.stdout.on('data', filter)
php.stderr.on('data', filter)

// vite in dit zelfde proces, dan gaat hij altijd mee dood als dit script stopt
process.env.VITE_SYNC_URL = `http://${PHP_ADRES}/app/sync.php`
vite = await createServer()
await vite.listen()

console.log(`
  Platform (PHP):  http://${PHP_ADRES}/app/dashboard.php     dashboard
                   http://${PHP_ADRES}/app/play.php          code invoeren -> gebouwde spel
                   http://${PHP_ADRES}/app/leaderboard.html  leaderboard van de spelleider
  Spel (Vite):     stuurt de stand naar http://${PHP_ADRES}/app/sync.php`)
vite.printUrls()

let gestopt = false
async function stop(code = 0) {
  if (gestopt) return
  gestopt = true
  php.kill()
  rmSync(PID_BESTAND, { force: true })
  await vite?.close().catch(() => {})
  process.exit(code)
}
php.on('exit', (c) => {
  if (gestopt) return
  // meestal: poort 8000 is nog bezet door een php die is blijven hangen
  console.error(`[php] gestopt (code ${c}). Poort 8000 bezet? Check of er nog een php draait: taskkill /IM php.exe /F`)
  stop(1)
})
process.on('SIGINT', () => stop(0))
process.on('SIGTERM', () => stop(0))
process.on('SIGHUP', () => stop(0)) // terminal venster dicht
