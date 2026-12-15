<?php
/* Database + key helpers */
require_once __DIR__ . '/config.php';

function db() {
  static $pdo = null;
  if ($pdo) return $pdo;
  $dir = __DIR__ . '/data';
  if (!is_dir($dir)) @mkdir($dir, 0775, true);
  $pdo = new PDO('sqlite:' . $dir . '/wm.sqlite');
  $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
  $pdo->exec("PRAGMA journal_mode=WAL");
  $pdo->exec("CREATE TABLE IF NOT EXISTS keys(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    game TEXT NOT NULL,
    label TEXT,
    max_uses INTEGER DEFAULT 0,      -- 0 = unlimited
    used INTEGER DEFAULT 0,
    expiry TEXT,
    revoked INTEGER DEFAULT 0,
    created TEXT NOT NULL
  )");
  $pdo->exec("CREATE TABLE IF NOT EXISTS usage_log(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT, game TEXT, ip TEXT, ua TEXT, ts TEXT
  )");
  $pdo->exec("CREATE TABLE IF NOT EXISTS leads(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    game TEXT, name TEXT, email TEXT, ip TEXT, ua TEXT, ts TEXT
  )");
  return $pdo;
}

function gen_code() {
  $a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no ambiguous chars
  $s = '';
  for ($i = 0; $i < 8; $i++) { if ($i === 4) $s .= '-'; $s .= $a[random_int(0, strlen($a) - 1)]; }
  return $s;
}

function create_key($game, $o = []) {
  $pdo = db();
  if (!empty($o['code'])) {
    $c = strtoupper(preg_replace('/[^A-Z0-9\-]/', '', $o['code']));
  } else {
    do { $c = gen_code(); $e = $pdo->prepare("SELECT 1 FROM keys WHERE code=?"); $e->execute([$c]); } while ($e->fetch());
  }
  $pdo->prepare("INSERT INTO keys(code,game,label,max_uses,used,expiry,revoked,created)
                 VALUES(?,?,?,?,0,?,0,?)")
      ->execute([$c, $game, $o['label'] ?? '', (int)($o['max'] ?? 0), $o['expiry'] ?? null, date('c')]);
  return $c;
}

/* Log an access event without touching a key (used for the master code). */
function log_event($code, $game) {
  db()->prepare("INSERT INTO usage_log(code,game,ip,ua,ts) VALUES(?,?,?,?,?)")
      ->execute([$code, $game, client_ip(), substr($_SERVER['HTTP_USER_AGENT'] ?? '', 0, 220), date('c')]);
}

function key_status($k) {
  if ($k['revoked']) return 'revoked';
  if (!empty($k['expiry']) && strtotime($k['expiry']) < strtotime('today')) return 'expired';
  if ((int)$k['max_uses'] > 0 && $k['used'] >= $k['max_uses']) return 'exhausted';
  return 'active';
}

function find_key($code) {
  $s = db()->prepare("SELECT * FROM keys WHERE code=?");
  $s->execute([strtoupper(trim($code))]);
  return $s->fetch(PDO::FETCH_ASSOC);
}

function client_ip() {
  foreach (['HTTP_CF_CONNECTING_IP','HTTP_X_FORWARDED_FOR','REMOTE_ADDR'] as $h) {
    if (!empty($_SERVER[$h])) return trim(explode(',', $_SERVER[$h])[0]);
  }
  return '';
}

/* Register one use of a key: increment counter + write a log row (time, IP, device). */
function log_use($k) {
  $pdo = db();
  $pdo->prepare("UPDATE keys SET used = used + 1 WHERE id=?")->execute([$k['id']]);
  $pdo->prepare("INSERT INTO usage_log(code,game,ip,ua,ts) VALUES(?,?,?,?,?)")
      ->execute([$k['code'], $k['game'], client_ip(), substr($_SERVER['HTTP_USER_AGENT'] ?? '', 0, 220), date('c')]);
}
