<?php
/* Gated game file server.
   Streams files from /games/<dir>/ ONLY when the browser session was granted
   access by play.php. URL form:  app/serve.php/<game>/<path-inside-game>
   Relative asset URLs inside the game resolve through here automatically, so
   multi-file games work without changes.
   Supports HTTP Range requests (206) so <video>/<audio> play and seek. */
require_once __DIR__ . '/config.php';
session_start();

$pi = $_SERVER['PATH_INFO'] ?? '';
$pi = ltrim(rawurldecode($pi), '/');            // e.g. "demo-room/videos/Scene1.mp4"
$parts = explode('/', $pi, 2);
$game = $parts[0] ?? '';
$rel  = $parts[1] ?? '';
if ($rel === '' || substr($rel, -1) === '/') $rel .= 'index.html';

if (!isset($GAMES[$game]) || empty($_SESSION['ga'][$game])) { http_response_code(403); exit('Forbidden'); }

$base = realpath(__DIR__ . '/../games/' . $GAMES[$game]['dir']);
$target = realpath($base . '/' . $rel);
if ($base === false || $target === false || strpos($target, $base) !== 0 || !is_file($target)) {
  http_response_code(404); exit('Not found');
}

$mimes = [
  'html'=>'text/html','htm'=>'text/html','js'=>'text/javascript','mjs'=>'text/javascript',
  'css'=>'text/css','json'=>'application/json','map'=>'application/json','txt'=>'text/plain',
  'png'=>'image/png','jpg'=>'image/jpeg','jpeg'=>'image/jpeg','gif'=>'image/gif','webp'=>'image/webp',
  'svg'=>'image/svg+xml','ico'=>'image/x-icon','bmp'=>'image/bmp',
  'mp3'=>'audio/mpeg','wav'=>'audio/wav','ogg'=>'audio/ogg','m4a'=>'audio/mp4',
  'mp4'=>'video/mp4','webm'=>'video/webm','mov'=>'video/quicktime','m4v'=>'video/mp4',
  'woff'=>'font/woff','woff2'=>'font/woff2','ttf'=>'font/ttf','otf'=>'font/otf','eot'=>'application/vnd.ms-fontobject',
  'pdf'=>'application/pdf','wasm'=>'application/wasm','xml'=>'application/xml','csv'=>'text/csv',
];
$ext  = strtolower(pathinfo($target, PATHINFO_EXTENSION));
$type = $mimes[$ext] ?? 'application/octet-stream';

/* ---------- the entry page gets the access code handed to it ----------
   The game puts that code on the leaderboard, so a facilitator can see which
   key each team is playing on. Only index.html is touched, and only when it
   has a <head> to inject into; every other file streams untouched, Range
   requests and all. */
if ($ext === 'html' && basename($target) === 'index.html') {
    $html = file_get_contents($target);
    if ($html !== false) {
        $code = (string)($_SESSION['gc'][$game] ?? '');
        $tag  = '<script>window.WM_CODE=' . json_encode($code) . ';</script>';
        $pos  = stripos($html, '<head>');
        if ($pos !== false) {
            $html = substr($html, 0, $pos + 6) . $tag . substr($html, $pos + 6);
        } else {
            $html = $tag . $html;      // no <head>: put it in front of everything
        }
        while (ob_get_level()) { ob_end_clean(); }
        header('Content-Type: text/html');
        header('Cache-Control: private, no-store');   // the code is per session
        header('Content-Length: ' . strlen($html));
        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'HEAD') exit;
        echo $html;
        exit;
    }
}

$size = filesize($target);

while (ob_get_level()) { ob_end_clean(); }   // stream, don't buffer whole file

header('Content-Type: ' . $type);
header('Accept-Ranges: bytes');
header('Cache-Control: private, max-age=600');

$start = 0;
$end   = $size - 1;

if (isset($_SERVER['HTTP_RANGE']) && preg_match('/bytes=\s*(\d*)\s*-\s*(\d*)/', $_SERVER['HTTP_RANGE'], $m)) {
  if ($m[1] !== '') $start = (int)$m[1];
  if ($m[2] !== '') $end   = (int)$m[2];
  if ($end >= $size) $end = $size - 1;
  if ($start > $end || $start >= $size) {
    http_response_code(416);
    header('Content-Range: bytes */' . $size);
    exit;
  }
  http_response_code(206);
  header('Content-Range: bytes ' . $start . '-' . $end . '/' . $size);
}

$length = $end - $start + 1;
header('Content-Length: ' . $length);

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'HEAD') { exit; }

$fp = fopen($target, 'rb');
if ($fp === false) { http_response_code(500); exit; }
fseek($fp, $start);
$remaining = $length;
$chunk = 1024 * 64;
while ($remaining > 0 && !feof($fp)) {
  $read = ($remaining > $chunk) ? $chunk : $remaining;
  $buf  = fread($fp, $read);
  if ($buf === false) break;
  echo $buf;
  $remaining -= strlen($buf);
  @flush();
}
fclose($fp);
