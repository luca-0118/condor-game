/* ============================================================
   Leaderboard client — drop this into your own game.

   One call to configure, one call whenever the state changes:

     Leaderboard.init({
       url  : '/learning/app/sync.php',
       game : 'demo-room',          // must match the key in config.php
       state: () => ({              // called on every check-in
         team      : 'Team Red',
         code      : window.WM_CODE || '',
         step      : 7,
         total      : 24,
         label     : 'Suspect 1',
         solved    : 6,
         hints     : 1,
         remaining : 5400,          // seconds left on the clock
         running   : true,
         done      : false
       })
     });
     Leaderboard.push();            // optional: report immediately

   Everything below exists because of one problem: browsers throttle
   timers in background tabs and suspend them completely when the device
   sleeps. A team that puts their tablet down stops reporting, and the
   board shows them as offline. So this does not rely on the interval
   alone — it also reports whenever the tab comes back, checks the clock
   instead of trusting the timer, retries failures, and sends a last
   state with sendBeacon when the page goes away.
   ============================================================ */
window.Leaderboard = (function () {
  var cfg = null, last = 0, timer = null, fails = 0, lock = null;

  function body() {
    var s = cfg.state() || {};
    return JSON.stringify({
      game      : cfg.game,
      team      : s.team || '',
      code      : s.code || '',
      step      : s.step | 0,
      total     : s.total | 0,
      label     : s.label || '',
      solved    : s.solved | 0,
      hints     : s.hints | 0,
      remaining : s.remaining | 0,
      running   : !!s.running,
      done      : !!s.done
    });
  }

  function mark(ok) {
    fails = ok ? 0 : fails + 1;
    if (cfg.onStatus) cfg.onStatus(ok, fails);
  }

  function push() {
    if (!cfg) return;
    var s = cfg.state() || {};
    if (!s.team) return;                       // nothing to report yet
    last = Date.now();
    try {
      return fetch(cfg.url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },  // text/plain avoids a CORS preflight
        body: body(),
        keepalive: true,
        cache: 'no-store'
      }).then(function (r) {
        mark(r.ok);
        if (!r.ok) setTimeout(push, 4000);     // one retry, four seconds later
        return r;
      }).catch(function (e) {
        mark(false);
        setTimeout(push, 4000);
        throw e;
      });
    } catch (e) { mark(false); }
  }

  /* The tab is being frozen or closed. fetch() is often cancelled at this
     point; sendBeacon is handed to the browser and survives. */
  function beacon() {
    if (!cfg) return;
    var s = cfg.state() || {};
    if (!s.team) return;
    try {
      if (navigator.sendBeacon)
        navigator.sendBeacon(cfg.url, new Blob([body()], { type: 'text/plain' }));
      else push();
    } catch (e) {}
  }

  /* Do not trust the interval: check the wall clock. A throttled timer
     that fires late still triggers a check-in. */
  function tick() {
    var gap = (cfg.every || 10) * 1000;
    if (Date.now() - last >= gap * 0.9) push();
  }

  /* Ask the device not to sleep while a game is running. Harmless where
     it is unsupported, and silently ignored without a user gesture. */
  function keepAwake() {
    if (!('wakeLock' in navigator) || lock) return;
    navigator.wakeLock.request('screen').then(function (l) {
      lock = l;
      l.addEventListener('release', function () { lock = null; });
    }).catch(function () {});
  }

  function init(options) {
    cfg = options;
    if (timer) clearInterval(timer);
    timer = setInterval(tick, (cfg.every || 10) * 1000);

    var back = function () {
      if (document.visibilityState === 'visible') { push(); keepAwake(); }
    };
    document.addEventListener('visibilitychange', back);
    window.addEventListener('focus', back);
    window.addEventListener('online', push);
    window.addEventListener('pageshow', back);     // back/forward cache
    window.addEventListener('pagehide', beacon);
    keepAwake();
    return api;
  }

  var api = { init: init, push: push, beacon: beacon, body: body };
  return api;
})();
