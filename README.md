# React + TypeScript + Vite

## Escape room platform (leaderboard)

The game reports its progress to the partner's escape-room platform. All the code for this is in
[`src/leaderboard/`](./src/leaderboard/) and [`SessieProvider.tsx`](./src/Pages/Challenges/sessie/SessieProvider.tsx).

- On the platform the game runs at `app/serve.php/osint-social-media/index.html`. It reads the team's access
  code from `window.WM_CODE` and POSTs its state to `app/sync.php` every 10 seconds.
- The platform itself is in [`wolfmind spul/`](./wolfmind%20spul/) (their code, see `wolfmind spul/README.md`).
- The room id is `osint-social-media`. It must be the same in `wolfmind spul/app/config.php` (`$GAMES`) and
  `wolfmind spul/app/leaderboard.html` (`GAMES`).
- First time setup:
  1. Install PHP 8+ with `pdo_sqlite` (Windows: `winget install PHP.PHP.8.4`, then turn on
     `extension=pdo_sqlite` in `php.ini`).
  2. Copy `wolfmind spul/app/config.example.php` to `wolfmind spul/app/config.php` and fill in your own passwords.
     `config.php` is not committed.
  3. Put this in `.env.local` (not committed):

     ```env
     PLATFORM_DIR=./wolfmind spul
     PHP_BIN=C:/path/to/php.exe   # optional if `php` is already on your PATH
     ```

- `npm run dev:platform` starts the game (Vite, http://localhost:5173) and the platform
  (PHP, http://127.0.0.1:8000/app/...) together, with the game reporting to that platform's `sync.php`.
  Ctrl+C stops both. Plain `npm run dev` doesn't talk to any leaderboard.
- `npm run build:platform` builds the game and copies `dist/` into `games/osint-social-media/`, so you can play
  it through `play.php` with an access code just like a real team.

## Instagram conversations

Add a conversation to the `conversations` array in
[`dm-conversations.ts`](./src/Pages/Sandbox/Insta/dm-conversations.ts). Give it
a unique `id`, the contact's `name`, `username` (without `@`), `initials` and
inbox `preview`, plus a `days` array containing dated messages. Use
`sender: 'contact'` for incoming messages and `sender: 'self'` for Sofia's
messages. Set `attachment: true` to display a message's text as a filename.
The first conversation is selected by default; selecting another in the inbox
opens it. The composer and attachments are display-only.
## Admin panel password

Set `VITE_ADMIN_PASSWORD` in a local `.env.local` file before starting or building the app:

```env
VITE_ADMIN_PASSWORD=your-password
```

The admin password check runs in the browser and is only a casual deterrent. Vite embeds `VITE_` variables in the client bundle, so this does not securely protect admin actions from users who can inspect the app. Use server-side authentication for real access control.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
