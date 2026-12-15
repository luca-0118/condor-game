# Escape room platform — handover package

Everything needed to run the leaderboard, generate access codes and launch a
game, plus a working demo room that shows how to connect your own.

This is the running code, not a cut-down sample. What has been taken out:
the credentials (now `CHANGE-ME-…` placeholders you fill in yourself), the base
URL, the branding, and the room catalogue — `$GAMES` holds only the demo room.
Nothing else has been changed, so what you test here is what the rooms run on.

```
app/
  config.php              credentials, base URL, the list of rooms   ← edit this
  db.php                  SQLite schema + key helpers
  dashboard.php           generate / revoke / delete codes, usage log
  play.php                code entry → launches the game fullscreen
  serve.php               streams game files, only with a valid session
  sync.php                the leaderboard API (POST state, GET board)
  leaderboard.html        the facilitator board
games/
  .htaccess               Require all denied — games are only reachable via serve.php
  demo-room/
    index.html            a stand-in game: reports progress, nothing else
    leaderboard-client.js the reusable sync client — this is what you copy
API.md                    endpoint reference
README.md                 this file
```

## Requirements

PHP 8.0 or newer with `pdo_sqlite` (standard on any shared host). No composer,
no build step, no external services. Apache with `.htaccess` honoured, or the
equivalent `location` block on nginx — see "If you are on nginx" below.

`app/` and `app/data/` must be writable by PHP. `app/data/` is created
automatically; the leaderboard's JSON file and lock are created on the first
check-in.

## Install

1. Copy `app/` and `games/` into a folder on your web host, e.g.
   `public_html/learning/`.
2. Open `app/config.php` and set `BASE_URL` to where you put it, with no
   trailing slash.
3. Add your own room to `$GAMES` — the array key is the room id, `dir` is the
   folder name under `games/`, `label` is what you see in the dashboard.
   Keep or delete `demo-room` as you like.
4. Make sure `app/` is writable (`755` on the folder is usually enough; some
   hosts need `775`).
5. Set your three credentials — see the next section.
6. Visit `app/dashboard.php` and log in with the `ADMIN_PASS` you chose.

## Set your own credentials

There are no working passwords in this package. Three values ship as
`CHANGE-ME-…` placeholders and you pick all three yourself — nothing will let
you in until you do:

| Where | Constant | What it is |
|---|---|---|
| `app/config.php` | `ADMIN_PASS` | the dashboard passcode |
| `app/config.php` | `MASTER_CODE` | skeleton key that opens every room |
| `app/sync.php` | `RESET_CODE` | authorises wiping the leaderboard |

Two things to know while you do:

- **`RESET_CODE` lives in two files.** `sync.php` has the constant;
  `leaderboard.html` has `const CODE` near the top of its script, which is what
  the board's reset button sends. Change one and the button silently stops
  working. Change both.
- **Keep `ADMIN_PASS` and `MASTER_CODE` different.** The dashboard prints the
  master code on screen in plain text, so if they are the same string, anyone
  who glances at that screen has your dashboard password. They are deliberately
  different here.

`MASTER_CODE` opens every room, never expires and is never counted against a
key. It is a skeleton key for the facilitator; do not hand it to a team.

## Running a game

1. **Dashboard** (`app/dashboard.php`) → pick a room, optionally set a label
   ("Team Red", "schoolgroep 14 nov"), a use limit and an expiry date →
   generate. You get a code like `HJKM-7P2R`, or you can type your own.
2. **Team** opens `app/play.php`, enters the code, lands on a launch button.
   The game opens fullscreen in an iframe. `app/play.php?code=ABCD-EFGH` also
   works, which is what you put behind a QR code.
3. **Facilitator** opens `app/leaderboard.html` on a second screen. Teams appear
   within ten seconds of starting.

The leaderboard has a room filter, light and dark themes, a "Wall" view for a
projector, a collapse toggle that hides the controls down to just the board, and
a per-team remove (for a test run, a no-show or a disqualified team) that is
local to that browser and does not touch the server. The reset button wipes the
stored board, for everything or for one room.

## Connecting your own room

The whole integration is one file: `games/demo-room/leaderboard-client.js`.
Copy it next to your game, include it, and call `Leaderboard.init()` with a
function that returns your state. `games/demo-room/index.html` is a working 
example with the call in it, around line 114 — about fifteen lines in total.

Two details worth copying rather than reinventing:

- **Send `total`.** The board ranks on `solved / total`, so rooms with different
  step counts compare fairly. A room that does not send `total` ranks as zero.
- **Send `code`.** The access code is injected by `serve.php` as
  `window.WM_CODE`. It is what identifies a team across a rename, and it is how
  the facilitator sees which key each team is on. Without it, a team that
  renames itself appears twice.

Everything else — field names, responses, ranking, what the client does about
sleeping tablets — is in `API.md`. If you only want to test against the
leaderboard without touching your game yet, the demo room's buttons (solve a
step, take a hint, finish) are enough to see rows move on the board.

## Test it locally first

No web host needed:

```bash
cd <this folder>
php -S 127.0.0.1:8000
```

Then, in order:

| Open | Expect |
|---|---|
| `http://127.0.0.1:8000/app/dashboard.php` | login form; your `ADMIN_PASS` gets you in |
| generate a key for Demo Room with code `DEMO-TEST` | "Key generated: DEMO-TEST" |
| `http://127.0.0.1:8000/app/play.php`, enter `DEMO-TEST` | "Demo Room is ready", launch button |
| launch it, type a team name, Start the clock | the payload panel fills in, the dot goes green, status reads "reporting" |
| `http://127.0.0.1:8000/app/leaderboard.html` in a second tab | the team appears within ten seconds; "Connected" with a green dot |
| solve a few steps | the board follows on its 4-second refresh |
| `http://127.0.0.1:8000/app/serve.php/demo-room/index.html` in a private window | `403 Forbidden` — no session, no game |

The built-in PHP server ignores `.htaccess`, so `/games/` will be readable
locally. On Apache it is not. Worth re-checking on the real host: open
`https://yourdomain/learning/games/demo-room/index.html` directly and confirm
you get a 403.

## If you are on nginx

`.htaccess` does nothing there, so add the deny yourself:

```nginx
location ^~ /learning/games/ { deny all; }
```

Without it, every game file is downloadable and the access codes stop meaning
anything.

## Notes on the code

Things that are deliberate, so you do not "fix" them and lose the reason:

- **`sync.php` writes via temp file + `rename()`, inside one exclusive lock.**
  Earlier it read before locking and truncated before writing. Two consequences,
  both measured: concurrent check-ins overwrote each other (with twenty teams on
  a ten-second beat, one or two survived a round), and a POST cut off mid-write
  left an empty file and took the whole board with it. The current version
  survives both.
- **A quiet team is never deleted, only flagged offline.** It stays on the board
  for six hours (`SESSION_TTL`). Tablets sleep; teams should not vanish at the
  halfway mark.
- **`done` is sticky.** A stale tab checking in cannot un-finish a team.
- **`serve.php` only ever rewrites `index.html`.** Everything else streams
  byte-for-byte, Range requests included, so video seeking works.
- **The client does not rely on its interval.** Background tabs are throttled and
  sleeping devices suspend timers entirely; it checks the wall clock, reports on
  every way a tab can come back, and beacons a last state on `pagehide`.

And the security shape, stated plainly so you can decide whether it fits your
setup:

- `sync.php` takes POSTs from anyone, by design — game tablets on networks
  nobody controls. It holds team names and progress for one session. `API.md`
  has four ways to close it, from dropping the CORS header to requiring the
  session grant.
- `dashboard.php` is a passcode and a session, with no CSRF tokens on its POST
  actions. Treat the URL as private; if more than a couple of people need it,
  put HTTP auth in front of it too.
- Codes are checked with `hash_equals`, and game paths with `realpath`
  containment. Game files are reachable only through `serve.php` with a session.
- There is no rate limiting anywhere.

## If something does not work

| Symptom | Cause |
|---|---|
| "Server error … check that app/data is writable" | exactly that — `app/data/` not writable by PHP, or `pdo_sqlite` missing |
| Teams never appear on the board | the game's sync URL is wrong. The demo room prints the URL it is using under "What goes over the wire"; open it in a browser and you should get JSON |
| Board says "0 failed check-ins" but stays empty | a `game` id the board does not know. It must match a key in `$GAMES`, and `GAMES` in `leaderboard.html` |
| Reset button does nothing | `RESET_CODE` in `sync.php` and `CODE` in `leaderboard.html` have drifted apart |
| `403 Forbidden` launching a game | no session — the game was opened directly instead of through `play.php` |
| A team appears twice | it is not sending `code`, and someone renamed it mid-game |
