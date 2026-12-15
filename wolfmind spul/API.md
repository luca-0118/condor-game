# API reference

Everything the platform exposes, in the order you will need it.

There are four endpoints. Two are HTML pages a person uses (`dashboard.php`,
`play.php`), one streams game files (`serve.php`), and one is the actual API your
escape room talks to (`sync.php`). If you only want to connect a game to the
leaderboard, **you need `sync.php` and nothing else** — skip to section 1.

Base path in these examples: `https://example.com/learning/app/`
(set `BASE_URL` in `config.php` to your own).

There is no API key and no OAuth. `sync.php` is deliberately open: it is written
to by game tablets in the field, on networks nobody controls, and it holds
nothing worth protecting — team names and progress for the duration of one game.
The only guarded parameter is `reset`. If you need it closed, see
"Locking sync.php down" at the end.

---

## 1 · `sync.php` — the leaderboard API

This is the whole integration. Your game POSTs its state every ten seconds; the
leaderboard GETs the board.

### POST — report a team's state

```
POST /learning/app/sync.php
Content-Type: text/plain
```

Use `text/plain`, not `application/json`. Both are parsed identically, but
`text/plain` is a CORS-simple content type, so the browser skips the OPTIONS
preflight. One less round trip, and it works from any origin. (`OPTIONS` is
handled anyway and answers `204`.)

Body:

```json
{
  "game":      "demo-room",
  "team":      "Team Red",
  "code":      "DEMO-TEST",
  "step":      7,
  "total":     24,
  "label":     "Suspect 1",
  "solved":    6,
  "hints":     1,
  "remaining": 5400,
  "running":   true,
  "done":      false
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `game` | string ≤32 | no | The room id. Must match a key in `config.php`'s `$GAMES` for the leaderboard to label it. Lower-cased server-side. `room` is accepted as an alias for this field. Omitted → `DEFAULT_GAME` in `sync.php`. |
| `team` | string ≤40 | **yes** | Rejected with `400` if missing or empty. Trimmed, truncated at 40. |
| `code` | string ≤32 | no | The access code the team is playing on. Also the identity key — see below. |
| `step` | int | no | Which step they are on. Display only. |
| `total` | int | no | How many steps the room has. **Used for ranking** — see below. |
| `label` | string ≤60 | no | Human-readable name of the current step, shown on the board. |
| `solved` | int | no | How many steps are done. **Used for ranking.** |
| `hints` | int | no | Hints taken. Display only. |
| `remaining` | int | no | Seconds left on the clock. **Used as the ranking tiebreak.** |
| `running` | bool | no | Clock running. Drives the pulsing dot on the board. |
| `done` | bool | no | Case closed. Sticky — see below. |

Responses:

```
200  {"ok":true}
400  {"error":"bad"}       body was not a JSON object, or had no "team"
400  {"error":"no team"}   "team" was present but empty after trimming
```

**Identity.** A row is keyed on `game` + `code` if a code was sent, otherwise on
`game` + lower-cased `team`:

```
demo-room|c:demo-test        code was sent
demo-room|t:team red         no code
```

So a team that renames itself mid-game keeps one row on the board, as long as it
reports a code. Without a code, a rename creates a second row. Send the code.

**Two fields are sticky.** `done` can go false→true but never back: a stale tab
checking in after the case is closed cannot un-finish the team. And `first` (the
moment this row first appeared) is set once and kept, so the board can show how
long a team has been going even after a long silence. You do not send `first`.

### GET — read the board

```
GET /learning/app/sync.php              every team of the current session
GET /learning/app/sync.php?game=demo-room   one room only
```

```json
{
  "now": 1762358400,
  "offline_after": 45,
  "teams": [
    {
      "game": "demo-room", "team": "Team Red", "code": "DEMO-TEST",
      "step": 7, "total": 24, "label": "Suspect 1",
      "solved": 6, "hints": 1, "remaining": 5400,
      "running": true, "done": false,
      "seen": 1762358396, "first": 1762355000,
      "ago": 4, "offline": false
    }
  ]
}
```

`now`, `ago` and `offline` are computed per request and are not stored. `ago` is
seconds since the last check-in; `offline` is `ago > offline_after`. Everything
else is what was POSTed, plus `seen` and `first`.

**A team is never removed for going quiet.** This matters, and it is the one
behaviour to understand before you build against this. A tablet that is
backgrounded, locked or asleep stops reporting. The row stays on the board for
`SESSION_TTL` (6 hours, set in `sync.php`) and is flagged `offline` with an `ago`
count, so the facilitator sees "quiet for 4 minutes" rather than the team
disappearing halfway through a two-hour game. Only after six hours is the row
forgotten, on the next write.

**Ranking** is not done here — `teams` comes back unordered and the leaderboard
sorts it. The order it uses, highest first:

1. `done`
2. `solved / total` — a *fraction*, so rooms with different step counts compare
   fairly. This is why `total` matters: send it, or the room ranks as 0.
3. `remaining` — furthest along *and* most time left wins
4. team name, alphabetically, purely so rows do not jitter on the 4-second refresh

### GET — reset the board

```
GET /learning/app/sync.php?reset=<RESET_CODE>                 wipe everything
GET /learning/app/sync.php?reset=<RESET_CODE>&game=demo-room  wipe one room
```

```
200  {"ok":true}
403  {"error":"nope"}     wrong code
```

`RESET_CODE` is a constant at the top of `sync.php`, compared with
`hash_equals`. It must match `CODE` in `leaderboard.html`, which is what the
board's own reset button sends. Change it in both files or the button breaks.

### Storage

Flat JSON at `app/leaderboard.json`, with `app/leaderboard.lock` next to it.
No database. Both are created on the first POST; `app/` must be writable.

Writes are read-modify-write inside one exclusive `flock`, then encoded to a
temp file and `rename()`d into place. The rename is atomic on the same
filesystem, so a POST cut off mid-write — timeout, memory limit, a restart —
leaves the previous board intact rather than an empty file. Reads are
lock-free, because the file on disk is always a complete document.

That means concurrent check-ins are safe. Twenty teams on a ten-second beat is
roughly two writes a second, which is nothing; a hundred would also be fine.
If you ever outgrow a JSON file, `store_update()` is the only function that
writes, so swapping in a database is a change to one place.

---

## 2 · The client

`games/demo-room/leaderboard-client.js` is the same code the live rooms run.
Copy it into your game and call:

```js
Leaderboard.init({
  url  : '/learning/app/sync.php',
  game : 'your-room-id',
  every: 10,
  state: () => ({                  // called on every check-in
    team: S.team, code: window.WM_CODE || '', step: S.step, total: 24,
    label: S.label, solved: S.solved, hints: S.hints,
    remaining: S.remaining, running: S.running, done: S.done
  }),
  onStatus: (ok, fails) => { /* optional: show a dot */ }
});

Leaderboard.push();                // report immediately, e.g. after a solve
```

`state()` is a function, not an object, so you never have to keep a copy of
your game state in sync with the client — it reads yours when it needs it.

It is about 100 lines and nearly all of it exists for one reason: **browsers
throttle timers in background tabs and suspend them entirely when the device
sleeps.** A `setInterval` alone loses teams. So on top of the interval it:

- checks `Date.now()` rather than trusting the timer, so a throttled tick that
  fires late still produces a check-in;
- reports on `visibilitychange`, `focus`, `pageshow` (back/forward cache) and
  `online`, so a tablet picked up again reports at once instead of at the next tick;
- sends a final state with `navigator.sendBeacon` on `pagehide`, which survives
  the page going away where `fetch` is cancelled;
- retries a failed POST once after 4 seconds;
- requests a screen wake lock where the browser has one, so the device does not
  sleep mid-game. Silently ignored where unsupported or without a user gesture.

If you write your own client instead, those are the behaviours worth keeping.

---

## 3 · `play.php` — the launch page

Where a team enters their code. A page, not an API: it returns HTML, and the
grant it issues is a PHP session cookie, so it cannot be driven
programmatically from another origin.

```
GET  /learning/app/play.php              the code entry form
POST /learning/app/play.php  code=ABCD-EFGH
GET  /learning/app/play.php?code=ABCD-EFGH    same, for a QR code or a link
```

On a valid code it registers one use, writes a log row (time, IP, user agent),
sets the session grant, and renders a launch button that opens the game
fullscreen in an iframe pointed at `serve.php`.

On the master code it instead lists every game and asks which to open, unless
`game=<id>` was sent too. The master code is never counted against a key and
never expires.

Failures re-render the form with one of: `Unknown code.`,
`This code is revoked.` / `expired.` / `exhausted.`,
`This code has no game assigned.`

Two session values are set, both consumed by `serve.php`:

```php
$_SESSION['ga'][$game] = true;      // access granted
$_SESSION['gc'][$game] = $code;     // or 'MASTER' — handed to the game
```

## 4 · `serve.php` — gated game files

```
GET /learning/app/serve.php/<game>/<path-inside-the-game>
GET /learning/app/serve.php/<game>/index.html
```

Streams files out of `games/<dir>/`, but only when
`$_SESSION['ga'][<game>]` is set. No session → `403 Forbidden`. Path escapes are
rejected by `realpath` containment → `404`.

Relative URLs inside a game resolve back through `serve.php`, so multi-file
games work unchanged. `Range` requests are honoured (`206`, `416` out of range)
so `<video>` and `<audio>` seek properly. ~40 MIME types are mapped; anything
else serves as `application/octet-stream`.

**It injects one thing.** On `index.html` only, and only when there is a
`<head>` to inject into:

```html
<script>window.WM_CODE="ABCD-EFGH";</script>
```

That is how your game learns which code the team is playing on, with no
coupling to PHP: read `window.WM_CODE`, send it as `code` on every check-in,
and the facilitator can see on the board which key each team is on. Every other
file streams untouched. An `index.html` opened directly during development
simply has no `WM_CODE`, and the demo room shows how to handle that.

The games directory ships with `games/.htaccess` containing
`Require all denied`, so nothing under `/games/` is reachable except through
`serve.php`. **Do not put publicly-needed assets in there** — a card image for
your website belongs outside that folder. (Learned the hard way.)

## 5 · `dashboard.php` — key management

Passcode-protected with `ADMIN_PASS`, session-based. A page, again, not an API,
and the POST actions have no CSRF token — so treat the URL as private, do not
embed it anywhere, and if you expose it to more than a couple of people, put
HTTP auth in front of it as well.

```
GET  dashboard.php                    login form, or the key list
GET  dashboard.php?view=keys          keys (default)
GET  dashboard.php?view=log           usage log
GET  dashboard.php?code=ABCD-EFGH     filter the log to one code
GET  dashboard.php?logout=1
POST dashboard.php  pass=<ADMIN_PASS>
```

Actions, all `POST`, all redirecting back:

| `do` | fields | effect |
|---|---|---|
| `generate` | `game`, `label`, `max`, `expiry`, `code` | create a key. `code` optional — blank generates one. `max=0` is unlimited, `expiry` blank never expires. |
| `revoke` | `id` | toggles revoked on/off |
| `delete` | `id` | removes the key (log rows survive) |

Generated codes are 8 characters as `XXXX-XXXX`, from an alphabet with the
ambiguous glyphs (`0`/`O`, `1`/`I`/`L`) removed, because people read these off
paper. A custom code equal to the master code is refused, as is a duplicate.

The master code is printed on this screen in plain text. Anyone who can see the
dashboard has it — which is why `MASTER_CODE` and `ADMIN_PASS` are two
different strings in the shipped `config.php`. Keep them different.

### SQLite schema

`app/data/wm.sqlite`, created on first use, WAL mode. `app/data/` must be
writable; `db.php` creates it if missing.

```sql
keys(id, code UNIQUE, game, label, max_uses, used, expiry, revoked, created)
usage_log(id, code, game, ip, ua, ts)
leads(id, game, name, email, ip, ua, ts)     -- unused by this code
```

A key's effective state is computed, not stored —
`revoked` → `expired` (expiry before today) → `exhausted`
(`max_uses > 0 && used >= max_uses`) → `active`.

---

## Locking sync.php down

If an open POST endpoint is not acceptable in your setup, in rough order of
effort:

1. **Drop the wildcard CORS header** if your game is served from the same origin
   as `sync.php` (it is, if you launch through `play.php`). Remove the
   `Access-Control-Allow-Origin: *` line and cross-origin writes stop.
2. **Require a shared secret** — a header or a body field checked against a
   constant. Stops casual writes; the secret is in client-side JS, so treat it
   as a speed bump, not a lock.
3. **Require the session grant.** Add `session_start()` and reject a POST whose
   `game` has no `$_SESSION['ga'][$game]`. Now only a browser that redeemed a
   code can write, which is the real fix. It couples your game to being launched
   through `play.php`, and it means `sync.php` can no longer be written to from
   another origin or another device.
4. **Rate-limit per IP** if you are exposed to the open internet. There is no
   limiting of any kind in here; a loop can fill the JSON file.

Whichever you pick, the GET side is worth a thought too: it currently returns
every team of the session to anyone who asks.
