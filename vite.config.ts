import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import adminSqlApi from './scripts/adminSqlApi.js'
import reverseImageSearchFingerprints from './scripts/reverseImageSearchFingerprints.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), adminSqlApi(), reverseImageSearchFingerprints()],
  // relatieve paden, anders vindt hij de bestanden niet via serve.php
  base: './',
  // wolfmind spul map niet watchen, php schrijft daar elke 10 sec het leaderboard
  server: { watch: { ignored: ['**/wolfmind spul/**'] } },
})
