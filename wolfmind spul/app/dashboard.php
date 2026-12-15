<?php
/* Private dashboard.
   Log in with ADMIN_PASS. Create keys, see how often each was used, and a
   detailed usage log (time, IP, device) so you can invoice per usage. */
require_once __DIR__ . '/db.php';
session_start();

if (isset($_GET['logout'])) { $_SESSION = []; session_destroy(); header('Location: dashboard.php'); exit; }
if (isset($_POST['pass'])) {
  if (hash_equals(ADMIN_PASS, $_POST['pass'])) { $_SESSION['wm_admin'] = true; header('Location: dashboard.php'); exit; }
  $err = 'Incorrect passcode.';
}
$authed = !empty($_SESSION['wm_admin']);

if ($authed && $_SERVER['REQUEST_METHOD'] === 'POST') {
  $pdo = db();
  $do = $_POST['do'] ?? '';
  if ($do === 'generate' && isset($GAMES[$_POST['game'] ?? ''])) {
    $custom = strtoupper(preg_replace('/[^A-Z0-9\-]/', '', trim($_POST['code'] ?? '')));
    if ($custom !== '' && $custom === strtoupper(MASTER_CODE)) {
      $_SESSION['flash'] = 'That is the master code — pick a different one.';
    } elseif ($custom !== '' && find_key($custom)) {
      $_SESSION['flash'] = 'Code already exists: ' . $custom;
    } else {
      $code = create_key($_POST['game'], [
        'label' => trim($_POST['label'] ?? ''),
        'max'   => (int)($_POST['max'] ?? 0),
        'expiry'=> $_POST['expiry'] ?: null,
        'code'  => $custom ?: null,
      ]);
      $_SESSION['flash'] = "Key generated: $code";
    }
  } elseif ($do === 'revoke') {
    $pdo->prepare("UPDATE keys SET revoked = 1 - revoked WHERE id=?")->execute([(int)$_POST['id']]);
  } elseif ($do === 'delete') {
    $pdo->prepare("DELETE FROM keys WHERE id=?")->execute([(int)$_POST['id']]);
  }
  header('Location: dashboard.php' . (isset($_POST['ret']) ? ('?' . $_POST['ret']) : '')); exit;
}
$flash = $_SESSION['flash'] ?? null; unset($_SESSION['flash']);
?><!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Dashboard</title>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;600;700;800&family=Hanken+Grotesk:wght@400;500;600&display=swap" rel="stylesheet">
<style>
 :root{--bg:#0D0D0F;--surface:#161619;--line:rgba(255,255,255,.10);--line2:rgba(255,255,255,.22);--fg:#F5F5F6;--muted:#A0A0A8;--faint:#6A6A74;--red:#E5141B;--green:#46c46b;--amber:#e0a516}
 *{box-sizing:border-box;margin:0;padding:0}
 body{background:var(--bg);color:var(--fg);font-family:'Hanken Grotesk',system-ui;font-size:15px}
 .wrap{max-width:1180px;margin:0 auto;padding:0 26px}
 a{color:var(--red);text-decoration:none}
 header{border-bottom:1px solid var(--line);position:sticky;top:0;background:rgba(13,13,15,.86);backdrop-filter:blur(14px);z-index:5}
 .hd{display:flex;align-items:center;height:66px;gap:14px}
 .nm{font-family:'Archivo';font-weight:800;letter-spacing:.04em}.nm .s{color:var(--red);font-size:.55rem;letter-spacing:.5em;margin-left:16px}
 .badge{margin-left:auto;font-family:'Archivo';font-weight:700;font-size:.6rem;letter-spacing:.18em;text-transform:uppercase;color:var(--faint);border:1px solid var(--line);padding:6px 11px}
 .lo{margin-left:14px;font-family:'Archivo';font-weight:700;font-size:.62rem;letter-spacing:.1em;text-transform:uppercase}
 h1{font-family:'Archivo';font-weight:800;text-transform:uppercase;font-size:1.9rem;margin:30px 0 4px}.r{color:var(--red)}
 .stats{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:24px 0}
 .st{border:1px solid var(--line);background:var(--surface);padding:16px}.st .v{font-family:'Archivo';font-weight:800;font-size:1.7rem}.st .v.r{color:var(--red)}.st .l{font-family:'Archivo';font-size:.58rem;letter-spacing:.14em;text-transform:uppercase;color:var(--faint);margin-top:6px}
 .tabs{display:flex;gap:8px;margin:26px 0 14px}
 .tabs a{font-family:'Archivo';font-weight:700;font-size:.66rem;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);border:1px solid var(--line);padding:9px 14px}
 .tabs a.on{background:var(--red);color:#fff;border-color:var(--red)}
 .grid{display:grid;grid-template-columns:320px 1fr;gap:18px;align-items:start}
 .panel{border:1px solid var(--line);background:var(--surface)}
 .ph{padding:14px 16px;border-bottom:1px solid var(--line);font-family:'Archivo';font-weight:700;font-size:.62rem;letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
 .pb{padding:16px}
 label{display:block;font-family:'Archivo';font-weight:700;font-size:.58rem;letter-spacing:.12em;text-transform:uppercase;color:var(--faint);margin:12px 0 6px}label:first-child{margin-top:0}
 .hint{color:var(--faint);font-size:.72rem;margin-top:5px}
 input,select{width:100%;background:var(--bg);border:1px solid var(--line2);color:var(--fg);font-family:'Hanken Grotesk';padding:10px 11px;outline:none}
 input:focus,select:focus{border-color:var(--red)}
 .row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
 button.btn{font-family:'Archivo';font-weight:700;font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;padding:12px 16px;border:1.5px solid var(--red);background:var(--red);color:#fff;cursor:pointer;width:100%;margin-top:16px}
 .flash{border:1px dashed var(--line2);padding:12px;margin-bottom:16px;font-family:'Archivo';font-weight:700;color:var(--green);letter-spacing:.04em;display:flex;justify-content:space-between;gap:10px;align-items:center}
 .flash button{background:none;border:1px solid var(--line2);color:var(--fg);font-family:'Archivo';font-weight:700;font-size:.6rem;padding:6px 10px;cursor:pointer}
 .scroll{overflow-x:auto}
 table{width:100%;border-collapse:collapse;font-size:.84rem}
 th{font-family:'Archivo';font-weight:700;font-size:.56rem;letter-spacing:.12em;text-transform:uppercase;color:var(--faint);text-align:left;padding:12px 12px;border-bottom:1px solid var(--line);white-space:nowrap}
 td{padding:11px 12px;border-bottom:1px solid var(--line)}
 .kc{font-family:'Archivo';font-weight:800;letter-spacing:.06em;cursor:pointer}
 .game{font-family:'Archivo';font-weight:700;font-size:.6rem;color:var(--red)}
 .muted{color:var(--muted);font-size:.8rem}
 .uses{font-family:'Archivo';font-weight:800;font-size:.95rem}
 .pill{font-family:'Archivo';font-weight:700;font-size:.54rem;letter-spacing:.08em;text-transform:uppercase;padding:3px 7px;border:1px solid var(--line)}
 .pill.active{color:var(--green)}.pill.expired,.pill.exhausted{color:var(--amber)}.pill.revoked{color:var(--red)}
 .ic{background:none;border:1px solid var(--line);color:var(--muted);cursor:pointer;padding:5px 8px;font-family:'Archivo';font-weight:700;font-size:.62rem}
 .ic:hover{color:var(--fg);border-color:var(--line2)}
 .empty{padding:44px;text-align:center;color:var(--faint)}
 /* login */
 .gate{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px}
 .gate .box{width:340px;max-width:100%;border:1px solid var(--line);background:var(--surface);padding:32px 28px;text-align:center}
 .gate h2{font-family:'Archivo';font-weight:800;text-transform:uppercase;margin-bottom:14px}
 .gate input{text-align:center;letter-spacing:.2em;margin-bottom:12px}
 .err{color:var(--red);font-size:.8rem;margin-top:8px}
 @media(max-width:820px){.grid{grid-template-columns:1fr}.stats{grid-template-columns:1fr 1fr}}
</style></head><body>

<?php if (!$authed): ?>
  <div class="gate"><form class="box" method="post">
    <h2>Dashboard</h2>
    <input name="pass" type="password" placeholder="passcode" autofocus>
    <button class="btn">Unlock</button>
    <?php if (!empty($err)): ?><div class="err"><?= $err ?></div><?php endif; ?>
  </form></div>
</body></html><?php exit; endif;

$pdo = db();
$keys = $pdo->query("SELECT * FROM keys ORDER BY id DESC")->fetchAll(PDO::FETCH_ASSOC);
$view = $_GET['view'] ?? 'keys';
$filter = $_GET['code'] ?? '';
$nActive = 0; $nUses = 0; $games = [];
foreach ($keys as $k) { if (key_status($k) === 'active') $nActive++; $nUses += $k['used']; $games[$k['game']] = 1; }
?>
<header><div class="wrap hd">
  <span class="nm">ESCAPE<span class="s">ROOMS</span></span>
  <span class="badge">Dashboard</span>
  <a class="lo" href="?logout">Log out</a>
</div></header>

<main class="wrap" style="padding-bottom:60px">
  <h1>Access <span class="r">keys.</span></h1>
  <div class="stats">
    <div class="st"><div class="v"><?= count($keys) ?></div><div class="l">Keys issued</div></div>
    <div class="st"><div class="v r"><?= $nActive ?></div><div class="l">Active</div></div>
    <div class="st"><div class="v"><?= $nUses ?></div><div class="l">Total uses (billable)</div></div>
    <div class="st"><div class="v"><?= count($games) ?></div><div class="l">Games</div></div>
  </div>

  <div class="tabs">
    <a href="?view=keys" class="<?= $view==='keys'?'on':'' ?>">Keys</a>
    <a href="?view=log" class="<?= $view==='log'?'on':'' ?>">Usage log</a>
    <a href="leads.php">Leads</a>
  </div>

  <?php if ($flash): ?>
    <div class="flash"><span><?= htmlspecialchars($flash) ?></span>
      <button onclick="navigator.clipboard&&navigator.clipboard.writeText('<?= htmlspecialchars(substr($flash,strrpos($flash,' ')+1)) ?>')">Copy code</button>
    </div>
  <?php endif; ?>

  <?php if ($view === 'keys'): ?>
  <div class="grid">
    <div class="panel">
      <div class="ph">New key</div>
      <div class="pb"><form method="post">
        <input type="hidden" name="do" value="generate">
        <label>Game</label>
        <select name="game"><?php foreach ($GAMES as $id => $g) echo '<option value="'.htmlspecialchars($id).'">'.htmlspecialchars($g['label']).'</option>'; ?></select>
        <label>Label / client (optional)</label>
        <input name="label" placeholder="e.g. Acme Corp · March event">
        <label>Custom code (optional)</label>
        <input name="code" placeholder="leave blank = auto" oninput="this.value=this.value.toUpperCase()">
        <div class="hint">Assign your own code, or leave blank for a random one.</div>
        <div class="row2">
          <div><label>Max uses</label><input name="max" type="number" value="0" min="0"><div class="hint">0 = unlimited</div></div>
          <div><label>Expires</label><input name="expiry" type="date"></div>
        </div>
        <button class="btn">Generate key</button>
      </form>
      <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--line);font-size:.8rem;color:var(--muted)">
        <span style="font-family:'Archivo';font-weight:700;font-size:.58rem;letter-spacing:.12em;text-transform:uppercase;color:var(--faint)">Your master code</span><br>
        <b style="font-family:'Archivo';font-weight:800;letter-spacing:.06em;color:var(--red);font-size:1rem"><?= htmlspecialchars(MASTER_CODE) ?></b><br>
        Opens every game, never expires, not billed. Change it in <code>config.php</code>.
      </div></div>
    </div>

    <div class="panel scroll">
      <table><thead><tr><th>Code</th><th>Game</th><th>Client / label</th><th>Uses</th><th>Expires</th><th>Status</th><th></th></tr></thead><tbody>
      <?php if (!$keys): ?><tr><td colspan="7" class="empty">No keys yet — generate one on the left.</td></tr><?php endif; ?>
      <?php foreach ($keys as $k): $st = key_status($k); ?>
        <tr>
          <td class="kc" title="Click to copy" onclick="navigator.clipboard&&navigator.clipboard.writeText('<?= $k['code'] ?>')"><?= $k['code'] ?></td>
          <td class="game"><?= htmlspecialchars($GAMES[$k['game']]['label'] ?? $k['game']) ?></td>
          <td class="muted"><?= htmlspecialchars($k['label'] ?: '—') ?></td>
          <td><a href="?view=log&code=<?= urlencode($k['code']) ?>" style="color:inherit"><span class="uses"><?= $k['used'] ?></span><span class="muted"> / <?= $k['max_uses']>0 ? $k['max_uses'] : '∞' ?></span></a></td>
          <td class="muted"><?= $k['expiry'] ? htmlspecialchars($k['expiry']) : '—' ?></td>
          <td><span class="pill <?= $st ?>"><?= $st ?></span></td>
          <td style="white-space:nowrap;text-align:right">
            <form method="post" style="display:inline"><input type="hidden" name="do" value="revoke"><input type="hidden" name="id" value="<?= $k['id'] ?>"><button class="ic"><?= $k['revoked']?'Restore':'Revoke' ?></button></form>
            <form method="post" style="display:inline" onsubmit="return confirm('Delete this key and keep its log?')"><input type="hidden" name="do" value="delete"><input type="hidden" name="id" value="<?= $k['id'] ?>"><button class="ic">✕</button></form>
          </td>
        </tr>
      <?php endforeach; ?>
      </tbody></table>
    </div>
  </div>

  <?php else: ?>
  <div class="panel scroll">
    <?php if ($filter): ?>
      <div class="ph">Usage for <?= htmlspecialchars($filter) ?> &nbsp;·&nbsp; <a href="?view=log">show all</a></div>
    <?php endif; ?>
    <table><thead><tr><th>When</th><th>Code</th><th>Game</th><th>IP address</th><th>Device / browser</th></tr></thead><tbody>
    <?php
      if ($filter) { $st = $pdo->prepare("SELECT * FROM usage_log WHERE code=? ORDER BY id DESC LIMIT 1000"); $st->execute([$filter]); $log = $st->fetchAll(PDO::FETCH_ASSOC); }
      else { $log = $pdo->query("SELECT * FROM usage_log ORDER BY id DESC LIMIT 1000")->fetchAll(PDO::FETCH_ASSOC); }
      if (!$log) echo '<tr><td colspan="5" class="empty">No usage recorded yet.</td></tr>';
      foreach ($log as $l): ?>
      <tr>
        <td class="muted"><?= htmlspecialchars(date('Y-m-d H:i', strtotime($l['ts']))) ?></td>
        <td class="kc"><?= htmlspecialchars($l['code']) ?></td>
        <td class="game"><?= htmlspecialchars($GAMES[$l['game']]['label'] ?? $l['game']) ?></td>
        <td class="muted"><?= htmlspecialchars($l['ip']) ?></td>
        <td class="muted" style="max-width:360px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><?= htmlspecialchars($l['ua']) ?></td>
      </tr>
    <?php endforeach; ?>
    </tbody></table>
  </div>
  <?php endif; ?>
</main>
</body></html>
