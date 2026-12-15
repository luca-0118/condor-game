<?php
/* ============================================================
   Leaderboard sync endpoint
   public_html/learning/app/sync.php

   POST a team state as JSON          -> stored
   GET                                -> every team of the current session
   GET ?game=<id>                     -> only that room
   GET ?reset=CODE                    -> wipes the board
   GET ?reset=CODE&game=<id>          -> wipes one room

   CHANGED 2026-11 — why teams used to fall off the board:
   1. A team was DELETED from the answer after 15 minutes of silence. A tab
      that is backgrounded, a laptop that sleeps or a phone that locks stops
      checking in, so halfway through a two-hour game the team vanished from
      the board. It now stays on the board for the whole session and is
      simply marked offline, with how long it has been quiet.
   2. The store was read BEFORE the lock was taken. Two teams checking in at
      the same second could read the same state and one would overwrite the
      other — with ten teams on a ten-second beat that happens regularly.
      Reading and writing now happen inside one exclusive lock.
   3. The file was emptied (ftruncate) and only then written. If PHP was cut
      off in between — timeout, memory, a restart — leaderboard.json was left
      empty and the whole board was gone. It is now written to a temporary
      file and renamed into place, which the filesystem does in one step, so
      the old board survives any failure.
   ============================================================ */

const STORE       = __DIR__ . '/leaderboard.json';
const LOCKFILE    = __DIR__ . '/leaderboard.lock';

const OFFLINE_AFTER = 45;      // no check-in for this long -> flagged offline
const SESSION_TTL   = 6 * 3600; // only forgotten after this long (a session + slack)
const DEFAULT_GAME  = 'demo-room';          // used when a game sends no "game" field
const RESET_CODE    = 'TEST';  // must match CODE in leaderboard.html

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Cache-Control: no-store');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

/* ---------- reading is lock-free: the rename below is atomic, so the file
              on disk is always a complete document ---------- */
function load() {
    $raw = @file_get_contents(STORE);
    if ($raw === false || $raw === '') return [];
    $d = json_decode($raw, true);
    return is_array($d) ? $d : [];
}

/* ---------- read, change and write inside ONE exclusive lock ----------
   $mutate gets the data by reference. Nothing is overwritten until the new
   content has been encoded successfully, and it lands via rename(), so a
   half-written file can never replace the board. */
function store_update(callable $mutate) {
    $lock = @fopen(LOCKFILE, 'c');
    if ($lock === false) return false;            // never block a game over a lock
    @flock($lock, LOCK_EX);

    $data = load();
    $mutate($data);

    $json = json_encode($data);
    if ($json !== false) {
        $tmp = STORE . '.' . getmypid() . '.tmp';
        if (@file_put_contents($tmp, $json) !== false) {
            @chmod($tmp, 0664);
            @rename($tmp, STORE);                 // atomic on the same filesystem
        } else {
            @unlink($tmp);
        }
    }

    @flock($lock, LOCK_UN);
    @fclose($lock);
    return true;
}

/* a row is only really forgotten once the session is long over */
function prune(array &$data, $now) {
    foreach ($data as $k => $row) {
        if ($now - (int)($row['seen'] ?? 0) > SESSION_TTL) unset($data[$k]);
    }
}

function game_of($row) { return $row['game'] ?? DEFAULT_GAME; }

/* ---------- reset ---------- */
if (isset($_GET['reset'])) {
    if (!hash_equals(RESET_CODE, (string)$_GET['reset'])) {
        http_response_code(403);
        header('Content-Type: application/json');
        echo '{"error":"nope"}';
        exit;
    }
    $only = isset($_GET['game']) ? strtolower(trim($_GET['game'])) : '';
    store_update(function (&$data) use ($only) {
        if ($only === '') { $data = []; return; }
        foreach ($data as $k => $row) {
            if (game_of($row) === $only) unset($data[$k]);
        }
    });
    header('Content-Type: application/json');
    echo '{"ok":true}';
    exit;
}

/* ---------- a team reports in ---------- */
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $in = json_decode(file_get_contents('php://input'), true);
    if (!is_array($in) || !isset($in['team'])) {
        http_response_code(400); echo '{"error":"bad"}'; exit;
    }

    $team = trim(substr((string)$in['team'], 0, 40));
    if ($team === '') { http_response_code(400); echo '{"error":"no team"}'; exit; }

    /* which room this is. "game" is the field; "room" is accepted as well so a
       build that uses the other name still lands on the right board. */
    $game = strtolower(trim(substr((string)($in['game'] ?? $in['room'] ?? DEFAULT_GAME), 0, 32)));
    if ($game === '') $game = DEFAULT_GAME;

    $now  = time();
    $code = substr((string)($in['code'] ?? ''), 0, 32);

    /* key on the access code when there is one, so a team that renames itself
       mid-game does not appear twice */
    $key = $game . '|' . ($code !== '' ? 'c:' . strtolower(trim($code)) : 't:' . strtolower($team));

    $row = [
        'game'      => $game,
        'team'      => $team,
        'code'      => $code,
        'step'      => (int)($in['step'] ?? 0),
        'total'     => (int)($in['total'] ?? 0),
        'label'     => substr((string)($in['label'] ?? ''), 0, 60),
        'solved'    => (int)($in['solved'] ?? 0),
        'hints'     => (int)($in['hints'] ?? 0),
        'remaining' => (int)($in['remaining'] ?? 0),
        'running'   => !empty($in['running']),
        'done'      => !empty($in['done']),
        'seen'      => $now,
    ];

    store_update(function (&$data) use ($key, $row, $now) {
        /* keep the moment this team first appeared, so the board can show how
           long they have been going even after a long silence */
        $row['first'] = isset($data[$key]['first']) ? (int)$data[$key]['first'] : $now;
        /* a finished team stays finished, even if a stale tab checks in later */
        if (!empty($data[$key]['done'])) $row['done'] = true;
        $data[$key] = $row;
        prune($data, $now);
    });

    header('Content-Type: application/json');
    echo '{"ok":true}';
    exit;
}

/* ---------- the leaderboard asks for everything ---------- */
$data = load();
$now  = time();
$want = isset($_GET['game']) ? strtolower(trim($_GET['game'])) : '';
$out  = [];
foreach ($data as $row) {
    $ago = $now - (int)($row['seen'] ?? 0);
    if ($ago > SESSION_TTL) continue;                       // long over, not this session
    if ($want !== '' && game_of($row) !== $want) continue;
    $row['ago']     = $ago;
    $row['offline'] = $ago > OFFLINE_AFTER;                 // quiet, but still on the board
    $out[] = $row;
}
header('Content-Type: application/json');
echo json_encode([
    'now'           => $now,
    'offline_after' => OFFLINE_AFTER,
    'teams'         => $out,
]);
