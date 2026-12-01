// Starfall Dash — render.js: everything the eye sees on the playfield.
// A deep-space backdrop with drifting stars, a hand-drawn rocket with a
// live flame, craggy meteors, glinting shards, blinking mines and glowing
// orbs — all canvas paths, no images. Also owns screen shake and sparks.
(function () {
  var W = 1280, H = 720;
  var canvas = null, ctx = null, scale = 1, ox = 0, oy = 0;
  var stars = [];
  for (var i = 0; i < 110; i++) {
    stars.push({
      x: Math.random() * W, y: Math.random() * H,
      s: 0.6 + Math.random() * 1.8, tw: Math.random() * 6.28,
      sp: 12 + Math.random() * 30
    });
  }

  function setup(c) {
    canvas = c;
    ctx = c.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
  }

  function resize() {
    var vw = window.innerWidth, vh = window.innerHeight;
    canvas.width = vw; canvas.height = vh;
    scale = Math.min(vw / W, vh / H);
    ox = (vw - W * scale) / 2;
    oy = (vh - H * scale) / 2;
  }

  function toLogical(px, py) {
    return { x: (px - ox) / scale, y: (py - oy) / scale };
  }

  function clear(clock) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    var g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, '#0a0c28');
    g.addColorStop(0.6, '#101238');
    g.addColorStop(1, '#1a0f2e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
    // Starfield drifts slowly downward, twinkling.
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var y = (s.y + clock * s.sp) % H;
      var a = 0.35 + 0.4 * Math.abs(Math.sin(clock * 1.5 + s.tw));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#cfe4ff';
      ctx.fillRect(s.x, y, s.s, s.s);
    }
    ctx.globalAlpha = 1;
    // A soft nebula wash low on the screen.
    var neb = ctx.createRadialGradient(980, 640, 20, 980, 640, 420);
    neb.addColorStop(0, 'rgba(120, 60, 180, 0.20)');
    neb.addColorStop(1, 'rgba(120, 60, 180, 0)');
    ctx.fillStyle = neb;
    ctx.fillRect(0, 0, W, H);
  }

  function drawRocket(p, clock) {
    if (p.invulnerable > 0 && Math.floor(clock * 12) % 2 === 0) return; // blink
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.tilt);
    // Engine flame: longer when the rocket is working hard.
    var fl = 16 + p.flame * 22 + Math.sin(clock * 40) * 4;
    var fg = ctx.createLinearGradient(0, 14, 0, 14 + fl);
    fg.addColorStop(0, '#ffe066');
    fg.addColorStop(0.6, '#ff7b2f');
    fg.addColorStop(1, 'rgba(255, 80, 40, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-7, 14);
    ctx.lineTo(0, 14 + fl);
    ctx.lineTo(7, 14);
    ctx.closePath();
    ctx.fill();
    // Body.
    ctx.fillStyle = '#f2f5ff';
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.quadraticCurveTo(13, -8, 11, 8);
    ctx.lineTo(11, 16);
    ctx.lineTo(-11, 16);
    ctx.lineTo(-11, 8);
    ctx.quadraticCurveTo(-13, -8, 0, -26);
    ctx.closePath();
    ctx.fill();
    // Nose stripe and window.
    ctx.fillStyle = '#ff4d6d';
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.quadraticCurveTo(6, -14, 5, -6);
    ctx.lineTo(-5, -6);
    ctx.quadraticCurveTo(-6, -14, 0, -26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7ee7ff';
    ctx.beginPath();
    ctx.arc(0, 2, 5.5, 0, 6.29);
    ctx.fill();
    ctx.strokeStyle = '#233';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Fins.
    ctx.fillStyle = '#ff4d6d';
    ctx.beginPath(); ctx.moveTo(-11, 8); ctx.lineTo(-20, 20); ctx.lineTo(-11, 18); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(11, 8); ctx.lineTo(20, 20); ctx.lineTo(11, 18); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function craggy(x, y, r, rot, seed) {
    ctx.beginPath();
    var n = 9;
    for (var i = 0; i <= n; i++) {
      var a = rot + (i / n) * 6.283;
      var rr = r * (0.82 + 0.18 * Math.abs(Math.sin(seed + i * 2.7)));
      var px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawHazards(list, clock) {
    for (var i = 0; i < list.length; i++) {
      var h = list[i];
      if (h.kind === 'meteor') {
        var mg = ctx.createRadialGradient(h.x - h.r * 0.3, h.y - h.r * 0.3, 2, h.x, h.y, h.r);
        mg.addColorStop(0, '#b08968');
        mg.addColorStop(1, '#5d4030');
        ctx.fillStyle = mg;
        craggy(h.x, h.y, h.r, h.rot, h.seed);
        ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath(); ctx.arc(h.x - h.r * 0.25, h.y + h.r * 0.15, h.r * 0.22, 0, 6.29); ctx.fill();
        ctx.beginPath(); ctx.arc(h.x + h.r * 0.3, h.y - h.r * 0.2, h.r * 0.16, 0, 6.29); ctx.fill();
      } else if (h.kind === 'shard') {
        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.rotate(h.rot);
        ctx.fillStyle = '#c9d6ff';
        ctx.strokeStyle = '#7ee7ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -16); ctx.lineTo(7, 0); ctx.lineTo(0, 16); ctx.lineTo(-7, 0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      } else {
        // Mine: dark spiked ball with a blinking red core.
        var blink = 0.5 + 0.5 * Math.sin(clock * 6 + h.seed);
        ctx.fillStyle = '#2b2f45';
        ctx.strokeStyle = '#8b93b8';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, 6.29); ctx.fill(); ctx.stroke();
        for (var s = 0; s < 8; s++) {
          var a = (s / 8) * 6.283 + h.rot;
          ctx.beginPath();
          ctx.moveTo(h.x + Math.cos(a) * h.r * 0.8, h.y + Math.sin(a) * h.r * 0.8);
          ctx.lineTo(h.x + Math.cos(a) * (h.r + 8), h.y + Math.sin(a) * (h.r + 8));
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255, 60, 60, ' + (0.4 + 0.6 * blink) + ')';
        ctx.beginPath(); ctx.arc(h.x, h.y, 5, 0, 6.29); ctx.fill();
      }
    }
  }

  function drawOrbs(list, clock) {
    for (var i = 0; i < list.length; i++) {
      var o = list[i];
      var pulse = 1 + 0.18 * Math.sin(o.phase);
      var og = ctx.createRadialGradient(o.x, o.y, 1, o.x, o.y, o.r * 2.4 * pulse);
      og.addColorStop(0, 'rgba(255, 224, 102, 0.9)');
      og.addColorStop(0.4, 'rgba(255, 190, 60, 0.35)');
      og.addColorStop(1, 'rgba(255, 190, 60, 0)');
      ctx.fillStyle = og;
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r * 2.4 * pulse, 0, 6.29); ctx.fill();
      // Four-point star.
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      ctx.moveTo(o.x, o.y - o.r);
      ctx.quadraticCurveTo(o.x + 3, o.y - 3, o.x + o.r, o.y);
      ctx.quadraticCurveTo(o.x + 3, o.y + 3, o.x, o.y + o.r);
      ctx.quadraticCurveTo(o.x - 3, o.y + 3, o.x - o.r, o.y);
      ctx.quadraticCurveTo(o.x - 3, o.y - 3, o.x, o.y - o.r);
      ctx.fill();
    }
  }

  function drawParticles(list) {
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawFloaters(list) {
    ctx.textAlign = 'center';
    for (var i = 0; i < list.length; i++) {
      var f = list[i];
      ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.font = 'bold ' + f.size + 'px system-ui, sans-serif';
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  // Shake: game.js sets shakeT (seconds left) and shakeMag; render applies it.
  function applyShake(shakeT, shakeMag) {
    if (shakeT > 0) {
      var m = shakeMag * shakeT;
      ctx.translate((Math.random() - 0.5) * m * 2, (Math.random() - 0.5) * m * 2);
    }
  }

  window.SDRender = {
    setup: setup, toLogical: toLogical, clear: clear,
    drawRocket: drawRocket, drawHazards: drawHazards,
    drawOrbs: drawOrbs, drawParticles: drawParticles,
    drawFloaters: drawFloaters, applyShake: applyShake,
    W: W, H: H
  };
})();
