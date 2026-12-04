/*
  ook gemaakt met AI, want zelfde rede in devWithPlatform. maar dit is voor builden.
  npm run build:platform
  bouwt het spel en zet dist in games/osint-social-media van het platform (dus niet meer in condor game dist)
*/
import { execSync } from 'node:child_process'
import { cpSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { platformDir } from './platformEnv.mjs'

const GAME_DIR = 'osint-social-media'
const games = resolve(platformDir(process.argv[2]), 'games')

execSync('npm run build', { stdio: 'inherit' })

const doel = resolve(games, GAME_DIR)
rmSync(doel, { recursive: true, force: true }) // oude build eerst weg
cpSync(resolve('dist'), doel, { recursive: true })
console.log(`\nKlaar: dist/ staat nu in ${doel}`)
