<?php
/* Key entry + fullscreen launcher.
   POST code=ABCD-EFGH  →  validates, records a use, then launches the game. */
require_once __DIR__ . '/db.php';
session_start();

$code = strtoupper(trim($_POST['code'] ?? $_GET['code'] ?? ''));
$chosen = $_POST['game'] ?? $_GET['game'] ?? '';
$err = ''; $launch = null; $label = ''; $pick = false;

if ($code !== '') {
 try {
  if (hash_equals(strtoupper(MASTER_CODE), $code)) {
    // Master/admin code — opens any game.
    if (isset($GAMES[$chosen])) {
      log_event('MASTER', $chosen);
      $_SESSION['ga'][$chosen] = true;
      $_SESSION['gc'][$chosen] = 'MASTER';   // what serve.php hands to the game
      $launch = $chosen; $label = $GAMES[$chosen]['label'];
    } else {
      $pick = true;                        // ask which game to open
    }
  } else {
    $k = find_key($code);
    if (!$k)                              $err = 'Unknown code.';
    elseif (($st = key_status($k)) !== 'active') $err = 'This code is ' . $st . '.';
    elseif (!isset($GAMES[$k['game']]))   $err = 'This code has no game assigned.';
    else {
      log_use($k);                         // count + log (time, IP, device)
      $_SESSION['ga'][$k['game']] = true;  // grant access for this browser session
      $_SESSION['gc'][$k['game']] = $k['code'];  // so the leaderboard can show the key
      $launch = $k['game'];
      $label  = $GAMES[$k['game']]['label'];
    }
  }
 } catch (Throwable $e) {
   $err = 'Server error: ' . $e->getMessage() . ' — check that app/data is writable and pdo_sqlite is enabled.';
   $launch = null; $pick = false;
 }
}
?><!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Escape rooms<?= $launch ? ' — ' . htmlspecialchars($label) : ' — Enter code' ?></title>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;700;800&family=Hanken+Grotesk:wght@400;500&display=swap" rel="stylesheet">
<style>
 *{box-sizing:border-box;margin:0;padding:0}
 html,body{height:100%}
 body{background:#0D0D0F;color:#F5F5F6;font-family:'Hanken Grotesk',system-ui;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:24px}
 .box{width:420px;max-width:100%;text-align:center}
 .eyebrow{font-family:'Archivo';font-weight:700;letter-spacing:.24em;text-transform:uppercase;color:#E5141B;font-size:.68rem;display:inline-flex;align-items:center;gap:10px}
 .eyebrow::before{content:"";width:22px;height:2px;background:#E5141B}
 h1{font-family:'Archivo';font-weight:800;text-transform:uppercase;font-size:2.1rem;line-height:.95;margin:16px 0 8px}
 .r{color:#E5141B}
 p{color:#A0A0A8;font-size:.92rem;margin-bottom:22px}
 form,.launch{margin-top:8px}
 input{width:100%;background:#000;border:1px solid #2a2a30;color:#fff;font-family:'Archivo';font-weight:700;font-size:1.15rem;letter-spacing:.3em;text-align:center;text-transform:uppercase;padding:15px;outline:none}
 input:focus{border-color:#E5141B}
 button{font-family:'Archivo';font-weight:700;font-size:.8rem;letter-spacing:.12em;text-transform:uppercase;background:#E5141B;color:#fff;border:none;padding:15px 22px;cursor:pointer;width:100%;margin-top:12px;transition:background .2s}
 button:hover{background:#FF2A30}
 .err{color:#E5141B;font-family:'Archivo';font-weight:700;font-size:.8rem;margin-top:14px;min-height:1em}
 .back{display:inline-block;margin-top:18px;color:#6A6A74;font-family:'Archivo';font-weight:600;font-size:.66rem;letter-spacing:.1em;text-transform:uppercase;text-decoration:none}
 .back:hover{color:#F5F5F6}
 /* fullscreen stage */
 #stage{position:fixed;inset:0;width:100%;height:100%;border:0;display:none;background:#000;z-index:50}
</style></head><body>

<?php if ($launch): ?>
  <div class="box" id="gate">
    <div class="eyebrow">Access granted</div>
    <h1><?= htmlspecialchars($label) ?><br><span class="r">is ready.</span></h1>
    <p>Click below to launch in fullscreen. Press <b>Esc</b> to exit fullscreen at any time.</p>
    <button id="start">▶ &nbsp;Launch <?= htmlspecialchars($label) ?></button>
    <a class="back" href="<?= BASE_URL ?>">← Back to site</a>
  </div>
  <iframe id="stage" allow="fullscreen; autoplay; microphone; camera" allowfullscreen></iframe>
  <script>
    var game = <?= json_encode($launch) ?>;
    document.getElementById('start').addEventListener('click', function(){
      var f = document.getElementById('stage');
      f.src = 'serve.php/' + game + '/index.html';
      f.style.display = 'block';
      document.getElementById('gate').style.display = 'none';
      var req = f.requestFullscreen || f.webkitRequestFullscreen || f.msRequestFullscreen;
      if (req) { try { req.call(f); } catch(e){} }
    });
  </script>
<?php elseif ($pick): ?>
  <div class="box">
    <div class="eyebrow">Master access</div>
    <h1>Choose a <span class="r">game.</span></h1>
    <p>Master code accepted. Pick which experience to launch.</p>
    <?php foreach ($GAMES as $id => $g): ?>
      <form method="post" action="play.php" style="margin-top:10px">
        <input type="hidden" name="code" value="<?= htmlspecialchars($code) ?>">
        <input type="hidden" name="game" value="<?= htmlspecialchars($id) ?>">
        <button type="submit">▶ &nbsp;<?= htmlspecialchars($g['label']) ?></button>
      </form>
    <?php endforeach; ?>
    <a class="back" href="<?= BASE_URL ?>">← Back to site</a>
  </div>
<?php else: ?>
  <div class="box">
    <div class="eyebrow">Authenticated entry</div>
    <h1>Enter your <span class="r">access code.</span></h1>
    <p>Your code unlocks one experience and launches it in fullscreen.</p>
    <form method="post" action="play.php">
      <input name="code" maxlength="24" placeholder="XXXX-XXXX" autocomplete="off" autofocus
             oninput="this.value=this.value.toUpperCase()" required>
      <button type="submit">Unlock</button>
    </form>
    <div class="err"><?= htmlspecialchars($err) ?></div>
    <a class="back" href="<?= BASE_URL ?>">← Back to site</a>
  </div>
<?php endif; ?>
</body></html>
