<?php
/*
  router voor de ingebouwde php server (php -S), die negeert .htaccess
  starten: php -S 0.0.0.0:8000 router.php   (in deze map)

  - / gaat naar play.php
  - games/ blokkeren, anders kan iedereen het spel openen zonder code
  - app/data (database) en leaderboard.json/.lock niet downloadbaar
*/
$pad = rawurldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/');

if ($pad === '/' || $pad === '') {
    header('Location: /app/play.php');
    exit;
}

// echte plek op schijf checken, zodat trucjes als /app/../games ook niet werken
// (backslashes naar / zodat het ook op windows klopt)
$basis = str_replace('\\', '/', __DIR__);
$echt = realpath(__DIR__ . $pad);
$echt = $echt === false ? false : str_replace('\\', '/', $echt);
foreach ([$basis . '/games', $basis . '/app/data'] as $map) {
    if ($echt !== false && ($echt === $map || strpos($echt, $map . '/') === 0)) {
        http_response_code(403);
        exit('Forbidden');
    }
}
if (preg_match('#(^|/)\.|\.(lock|tmp|sqlite)$|leaderboard\.json$|config\.php$#i', $pad)) {
    http_response_code(403);
    exit('Forbidden');
}

return false; // gewoon normaal afhandelen (ook serve.php/<game>/...)
