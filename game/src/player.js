// Starfall Dash — player.js: the little rocket.
// Steers with a snappy acceleration, banks into turns, and dashes:
// Space gives a short burst of speed, then a cooldown the HUD shows.
(function () {
  var W = 1280, H = 720;
  var BASE_SPEED = 430;
  var DASH_MULT = 2.3;
  var DASH_TIME = 0.18;
  var DASH_COOLDOWN = 2.0;

  function makePlayer() {
    return {
      x: W / 2, y: H - 130, vx: 0, vy: 0, r: 20,
      tilt: 0, flame: 0,
      dashTime: 0, dashCooldown: 0,
      invulnerable: 0, // seconds of blinking after a hit
      dead: false
    };
  }

  function update(p, steer, dt, wantDash) {
    var speed = BASE_SPEED * (p.dashTime > 0 ? DASH_MULT : 1);
    var ax = steer.x * 2600, ay = steer.y * 2600;
    p.vx += ax * dt;
    p.vy += ay * dt;
    // Drag keeps the rocket from sliding forever.
    p.vx *= Math.pow(0.0015, dt);
    p.vy *= Math.pow(0.0015, dt);
    var sp = Math.hypot(p.vx, p.vy);
    if (sp > speed) { p.vx *= speed / sp; p.vy *= speed / sp; }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.x = Math.max(26, Math.min(W - 26, p.x));
    p.y = Math.max(90, Math.min(H - 26, p.y));
    p.tilt += ((p.vx / BASE_SPEED) * 0.45 - p.tilt) * Math.min(1, dt * 10);
    p.flame = Math.min(1, Math.hypot(p.vx, p.vy) / BASE_SPEED);
    if (p.dashCooldown > 0) p.dashCooldown -= dt;
    if (p.dashTime > 0) p.dashTime -= dt;
    if (wantDash && p.dashCooldown <= 0 && p.dashTime <= 0) {
      p.dashTime = DASH_TIME;
      p.dashCooldown = DASH_COOLDOWN;
      if (window.SDAudio) window.SDAudio.dash();
      return true;
    }
    if (p.invulnerable > 0) p.invulnerable -= dt;
    return false;
  }

  window.SDPlayer = {
    make: makePlayer,
    update: update,
    BASE_SPEED: BASE_SPEED,
    DASH_COOLDOWN: DASH_COOLDOWN
  };
})();
