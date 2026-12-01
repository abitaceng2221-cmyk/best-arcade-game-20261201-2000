// Starfall Dash — game.js: the state machine and the main loop.
// States: title -> playing -> paused -> playing, playing -> over -> playing.
// Scoring pays for risk: orbs are worth more the longer the combo runs,
// and grazing a hazard without touching it banks +25 and grows the combo.
(function () {
  var W = 1280, H = 720;
  var canvas = document.getElementById('game');
  var statusEl = document.getElementById('status');
  var BEST_KEY = 'starfall-dash-best';

  function loadBest() {
    try {
      var v = window.localStorage.getItem(BEST_KEY);
      return v ? parseInt(v, 10) || 0 : 0;
    } catch (e) { return 0; }
  }
  function saveBest(v) {
    try { window.localStorage.setItem(BEST_KEY, String(v)); } catch (e) {}
  }

  var g = {
    state: 'title',
    score: 0, best: loadBest(), lives: 3, combo: 0,
    orbsGrabbed: 0, wavesSurvived: 0, deathReason: '',
    player: SDPlayer.make(),
    hazards: [], orbs: [], particles: [], floaters: [],
    waves: SDWaves.make(),
    clock: 0, shakeT: 0, shakeMag: 0,
    frozen: false, buttons: {}
  };

  function resetRun() {
    g.score = 0;
    g.lives = 3;
    g.combo = 0;
    g.orbsGrabbed = 0;
    g.wavesSurvived = 0;
    g.deathReason = '';
    g.player = SDPlayer.make();
    g.hazards = [];
    g.orbs = [];
    g.particles = [];
    g.floaters = [];
    g.waves = SDWaves.make();
    g.shakeT = 0;
    SDWaves.startBanner(g.waves);
    g.state = 'playing';
    if (window.SDAudio) window.SDAudio.start();
  }

  function burst(x, y, colors, n, speed) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.28, sp = (0.3 + Math.random() * 0.7) * speed;
      g.particles.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 0.5 + Math.random() * 0.4, maxLife: 0.9,
        size: 3 + Math.random() * 5, color: colors[i % colors.length]
      });
    }
  }

  function floater(x, y, text, color, size) {
    g.floaters.push({ x: x, y: y, text: text, color: color, size: size || 22, life: 1.1, maxLife: 1.1 });
  }

  function hitHazard(h) {
    g.lives -= 1;
    g.combo = 0;
    g.shakeT = 0.45;
    g.shakeMag = 14;
    burst(g.player.x, g.player.y, ['#ff4d6d', '#ffe066', '#ff7b2f', '#ffffff'], 34, 380);
    if (window.SDAudio) window.SDAudio.hit();
    if (g.lives <= 0) {
      g.deathReason = SDHazards.label(h.kind);
      g.wavesSurvived = g.waves.wave - 1;
      g.state = 'over';
      if (g.score > g.best) { g.best = g.score; saveBest(g.best); }
      if (window.SDAudio) window.SDAudio.over();
      statusEl.textContent = 'Game over. Final score ' + g.score + '. ' + g.deathReason + '.';
    } else {
      g.player.invulnerable = 2;
      g.player.x = W / 2;
      g.player.y = H - 130;
      g.player.vx = 0;
      g.player.vy = 0;
      floater(g.player.x, g.player.y - 60, 'HIT!  ' + g.lives + (g.lives === 1 ? ' LIFE' : ' LIVES') + ' LEFT', '#ff4d6d', 26);
    }
  }

  function updatePlaying(dt) {
    var steer = SDInput.steering();
    var wantDash = SDInput.pressed('space');
    SDPlayer.update(g.player, steer, dt, wantDash);
    SDWaves.update(g.waves, dt);
    SDHazards.spawn(g.hazards, g.waves.wave, dt, g.clock);
    SDHazards.update(g.hazards, dt, g.clock);
    SDOrbs.spawn(g.orbs, g.hazards, g.clock);
    SDOrbs.update(g.orbs, dt, g.clock);

    // Orbs: grab, grow the combo, bank the points.
    for (var i = g.orbs.length - 1; i >= 0; i--) {
      var o = g.orbs[i];
      if (SDOrbs.hitsPlayer(o, g.player)) {
        g.combo += 1;
        g.orbsGrabbed += 1;
        var pts = Math.round(100 * SDHud.comboMultiplier(g.combo));
        g.score += pts;
        burst(o.x, o.y, ['#ffe066', '#fff3b0', '#ffbe3c'], 12, 160);
        floater(o.x, o.y - 18, '+' + pts, '#ffe066', 22);
        if (window.SDAudio) window.SDAudio.orb(g.combo);
        g.orbs.splice(i, 1);
      }
    }

    // Hazards: a graze pays, a touch costs a life.
    for (var j = g.hazards.length - 1; j >= 0; j--) {
      var h = g.hazards[j];
      if (g.player.invulnerable <= 0 && SDHazards.hitsPlayer(h, g.player)) {
        hitHazard(h);
        g.hazards.splice(j, 1);
        if (g.state !== 'playing') return;
        continue;
      }
      if (SDHazards.grazesPlayer(h, g.player)) {
        g.combo += 1;
        g.score += 25;
        floater(g.player.x, g.player.y - 46, 'NEAR MISS +25', '#ffe066', 26);
        if (window.SDAudio) window.SDAudio.nearMiss();
      }
    }

    if (SDInput.pressed('p')) g.state = 'paused';
  }

  function updateFx(dt) {
    for (var i = g.particles.length - 1; i >= 0; i--) {
      var p = g.particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= Math.pow(0.1, dt); p.vy *= Math.pow(0.1, dt);
      p.life -= dt;
      if (p.life <= 0) g.particles.splice(i, 1);
    }
    for (var j = g.floaters.length - 1; j >= 0; j--) {
      var f = g.floaters[j];
      f.y -= 34 * dt;
      f.life -= dt;
      if (f.life <= 0) g.floaters.splice(j, 1);
    }
    if (g.shakeT > 0) g.shakeT -= dt;
  }

  function inside(btn, c) {
    return btn && c && c.x >= btn.x && c.x <= btn.x + btn.w && c.y >= btn.y && c.y <= btn.y + btn.h;
  }

  function update(dt) {
    g.clock += dt;
    if (g.frozen) return;
    updateFx(dt);
    var click = SDInput.takeClick();
    if (g.state === 'title') {
      if (SDInput.pressed('enter') || SDInput.pressed('space') || inside(g.buttons.start, click)) resetRun();
    } else if (g.state === 'playing') {
      updatePlaying(dt);
    } else if (g.state === 'paused') {
      if (SDInput.pressed('p') || SDInput.pressed('escape')) g.state = 'playing';
    } else if (g.state === 'over') {
      if (SDInput.pressed('r') || inside(g.buttons.restart, click)) resetRun();
    }
    if (SDInput.pressed('m')) {
      var muted = window.SDAudio ? window.SDAudio.toggleMute() : false;
      statusEl.textContent = muted ? 'Sound off.' : 'Sound on.';
    }
    SDInput.clearPressed();
  }

  function draw() {
    var ctx = SDRenderCtx();
    SDRender.clear(g.clock);
    ctx.save();
    SDRender.applyShake(g.shakeT, g.shakeMag);
    SDRender.drawHazards(g.hazards, g.clock);
    SDRender.drawOrbs(g.orbs, g.clock);
    if (g.state !== 'title') SDRender.drawRocket(g.player, g.clock);
    SDRender.drawParticles(g.particles);
    SDRender.drawFloaters(g.floaters);
    ctx.restore();
    if (g.state === 'playing' || g.state === 'paused') {
      SDHud.drawTopBar(ctx, g);
      SDHud.drawBanner(ctx, g);
    }
    if (g.state === 'title') g.buttons = SDHud.drawTitle(ctx, g, g.clock);
    else if (g.state === 'over') g.buttons = SDHud.drawGameOver(ctx, g);
    else if (g.state === 'paused') SDHud.drawPaused(ctx);
  }

  // The 2d context, fetched once render.js has set the canvas up.
  var ctxCache = null;
  function SDRenderCtx() {
    if (!ctxCache) ctxCache = canvas.getContext('2d');
    return ctxCache;
  }

  var last = 0;
  function loop(t) {
    requestAnimationFrame(loop);
    var dt = Math.min(0.033, (t - last) / 1000 || 0.016);
    last = t;
    update(dt);
    draw();
  }

  // A small read-only handle for automated smoke tests and the curious:
  // it reports the run's state but cannot change it.
  window.__starfall = {
    state: function () {
      return {
        state: g.state, score: g.score, best: g.best, lives: g.lives,
        combo: g.combo, wave: g.waves.wave, orbs: g.orbsGrabbed,
        x: Math.round(g.player.x), y: Math.round(g.player.y),
        hazards: g.hazards.length, orbsOnScreen: g.orbs.length,
        reason: g.deathReason
      };
    }
  };

  // Boot.
  SDRender.setup(canvas);
  SDInput.attach(canvas, SDRender.toLogical);
  var params = new URLSearchParams(window.location.search);
  SDShots.apply(params.get('shot'), g);
  requestAnimationFrame(loop);
})();
