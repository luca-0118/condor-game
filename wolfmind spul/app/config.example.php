<?php
// kopieer dit bestand naar config.php en vul je eigen wachtwoorden in (config.php gaat niet naar github)
/* =====================================================================
   Access system config.
   EVERY secret in this platform lives in this file or in sync.php.
   The three values marked CHANGE-ME below are placeholders, not working
   credentials — pick your own before you start. Nothing will let you in
   until you do.
   Keep this file out of any public repository.
   ===================================================================== */

// Passcode for the dashboard (dashboard.php). Pick a long one.
define('ADMIN_PASS', 'CHANGE-ME-dashboard-password');

// Public base URL where this is installed, no trailing slash.
// Used for the "back to site" links. Point it at your own domain.
define('BASE_URL', 'http://127.0.0.1:8000');

// MASTER code — opens EVERY game, never expires, is not counted as a use.
// Make it a DIFFERENT string from ADMIN_PASS above: the dashboard prints this
// code on screen in plain text, so if they are the same, anyone who glances at
// that screen also has your dashboard password.
define('MASTER_CODE', 'CHANGE-ME-MASTER-CODE');

/* The games you gate with a key.
   key  = game id. Used in codes, URLs and on the leaderboard.
          Letters, numbers and hyphens only, no spaces.
   dir  = folder name inside /games/ holding that game's index.html
   label= what you see in the dashboard                                 */
$GAMES = [
  'demo-room' => ['label' => 'Demo Room', 'dir' => 'demo-room'],
  'osint-social-media' => ['label' => 'Social media OSINT', 'dir' => 'osint-social-media'],
];

date_default_timezone_set('Europe/Amsterdam');
