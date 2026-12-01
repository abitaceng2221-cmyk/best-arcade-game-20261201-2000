// Starfall Dash — waves.js: the escalation.
// A wave lasts 25 seconds, then the next one starts with a banner and a
// fanfare: faster falls, denser spawns, and new hazards join in.
(function () {
  var WAVE_SECONDS = 25;

  function makeWaves() {
    return { wave: 1, waveTime: 0, banner: 0, bannerText: '' };
  }

  // Returns the banner text when a new wave begins, else null.
  function update(w, dt) {
    w.waveTime += dt;
    if (w.banner > 0) w.banner -= dt;
    if (w.waveTime >= WAVE_SECONDS) {
      w.waveTime = 0;
      w.wave += 1;
      w.banner = 2.2;
      w.bannerText = 'WAVE ' + w.wave + waveTag(w.wave);
      if (window.SDAudio) window.SDAudio.wave();
      return w.bannerText;
    }
    return null;
  }

  function waveTag(wave) {
    if (wave === 2) return ' — FAST SHARDS!';
    if (wave === 3) return ' — DRIFTING MINES!';
    if (wave === 4) return ' — DENSER!';
    if (wave >= 6) return ' — RELENTLESS!';
    return ' — FASTER!';
  }

  function startBanner(w) {
    w.banner = 2.2;
    w.bannerText = 'WAVE 1 — DODGE AND GRAB!';
  }

  window.SDWaves = {
    make: makeWaves, update: update, startBanner: startBanner,
    WAVE_SECONDS: WAVE_SECONDS
  };
})();
