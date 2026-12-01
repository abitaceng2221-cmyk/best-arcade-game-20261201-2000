// Starfall Dash — audio.js: every sound is synthesized with WebAudio.
// No audio files, no network. A tiny beeper that plays short blips,
// sweeps and thuds, with a mute toggle the player controls with M.
(function () {
  var ctx = null;
  var muted = false;

  function ensureCtx() {
    if (!ctx) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // One short tone: frequency slides from f0 to f1 over `dur` seconds.
  function blip(f0, f1, dur, type, vol, when) {
    if (muted) return;
    var ac = ensureCtx();
    if (!ac) return;
    var t = ac.currentTime + (when || 0);
    var osc = ac.createOscillator();
    var gain = ac.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(Math.max(30, f0), t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    gain.gain.setValueAtTime(vol || 0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  // A burst of filtered noise, for impacts and explosions.
  function thud(dur, vol) {
    if (muted) return;
    var ac = ensureCtx();
    if (!ac) return;
    var t = ac.currentTime;
    var len = Math.floor(ac.sampleRate * dur);
    var buf = ac.createBuffer(1, len, ac.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ac.createBufferSource();
    src.buffer = buf;
    var gain = ac.createGain();
    gain.gain.setValueAtTime(vol || 0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    var filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(t);
  }

  window.SDAudio = {
    // A rising two-note chirp whose pitch climbs with the combo.
    orb: function (combo) {
      var base = 520 + Math.min(combo, 12) * 28;
      blip(base, base * 1.5, 0.09, 'sine', 0.14);
      blip(base * 1.5, base * 2, 0.12, 'sine', 0.10, 0.07);
    },
    // A quick airy sweep for a graze: risk rewarded.
    nearMiss: function () { blip(1400, 500, 0.16, 'sawtooth', 0.05); },
    // A heavy crunch when a hazard connects.
    hit: function () { thud(0.35, 0.3); blip(160, 40, 0.3, 'sawtooth', 0.16); },
    dash: function () { blip(300, 900, 0.12, 'triangle', 0.08); },
    // A bright little fanfare when a new wave begins.
    wave: function () {
      blip(440, 440, 0.09, 'square', 0.09);
      blip(554, 554, 0.09, 'square', 0.09, 0.09);
      blip(659, 659, 0.14, 'square', 0.09, 0.18);
    },
    over: function () {
      blip(392, 392, 0.16, 'triangle', 0.12);
      blip(330, 330, 0.16, 'triangle', 0.12, 0.16);
      blip(262, 196, 0.4, 'triangle', 0.12, 0.32);
    },
    start: function () { blip(262, 784, 0.18, 'triangle', 0.1); },
    toggleMute: function () { muted = !muted; return muted; },
    isMuted: function () { return muted; },
    unlock: ensureCtx
  };
})();
