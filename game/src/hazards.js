// Starfall Dash — hazards.js: everything that can end a run.
// Three kinds, each with its own readable shape and motion:
// meteors tumble straight down, shards are small and fast, mines drift
// sideways and blink before they drift into your path.
(function () {
  var W = 1280, H = 720;

  function makeMeteor(x, speed, r) {
    return {
      kind: 'meteor', x: x, y: -40, r: r || (16 + Math.random() * 20),
      vx: (Math.random() - 0.5) * 40, vy: speed * (0.85 + Math.random() * 0.3),
      rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 2.2,
      grazed: false, seed: Math.random() * 100
    };
  }
  function makeShard(x, speed) {
    return {
      kind: 'shard', x: x, y: -30, r: 9,
      vx: (Math.random() - 0.5) * 120, vy: speed * 1.7,
      rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 9,
      grazed: false, seed: Math.random() * 100
    };
  }
  function makeMine(x, speed) {
    return {
      kind: 'mine', x: x, y: -30, r: 15,
      vx: 0, vy: speed * 0.55,
      rot: 0, vr: 0.8, drift: 60 + Math.random() * 60,
      grazed: false, seed: Math.random() * 100
    };
  }

  function spawn(list, wave, dt, clock) {
    // Spawn pacing: faster and denser as waves climb.
    var interval = Math.max(0.32, 0.85 - wave * 0.07);
    var speed = 150 + wave * 28;
    if (clock - (spawn.last || 0) < interval) return;
    spawn.last = clock;
    var x = 40 + Math.random() * (W - 80);
    var roll = Math.random();
    if (wave >= 3 && roll < 0.18) list.push(makeMine(x, speed));
    else if (wave >= 2 && roll < 0.42) list.push(makeShard(x, speed));
    else list.push(makeMeteor(x, speed));
    // A wave's opening seconds throw a little extra at the player.
    if (Math.random() < 0.12) list.push(makeMeteor(40 + Math.random() * (W - 80), speed));
  }

  function update(list, dt, clock) {
    for (var i = list.length - 1; i >= 0; i--) {
      var h = list[i];
      if (h.kind === 'mine') {
        h.x += Math.sin(clock * 1.6 + h.seed) * h.drift * dt;
        h.x = Math.max(24, Math.min(W - 24, h.x));
      } else {
        h.x += h.vx * dt;
      }
      h.y += h.vy * dt;
      h.rot += h.vr * dt;
      if (h.y - h.r > H + 30) list.splice(i, 1);
    }
  }

  // Circle collision, with a small forgiveness margin so a graze feels fair.
  function hitsPlayer(h, p) {
    var dx = h.x - p.x, dy = h.y - p.y;
    var rr = h.r + p.r - 6;
    return dx * dx + dy * dy < rr * rr;
  }

  // A graze: close enough to feel, far enough to live. Counted once per rock.
  function grazesPlayer(h, p) {
    if (h.grazed) return false;
    var dx = h.x - p.x, dy = h.y - p.y;
    var d = Math.sqrt(dx * dx + dy * dy);
    var rr = h.r + p.r;
    if (d < rr + 30 && d >= rr - 6) { h.grazed = true; return true; }
    return false;
  }

  window.SDHazards = {
    spawn: spawn, update: update,
    hitsPlayer: hitsPlayer, grazesPlayer: grazesPlayer,
    makeMeteor: makeMeteor, makeShard: makeShard, makeMine: makeMine,
    label: function (kind) {
      if (kind === 'shard') return 'HIT BY A FAST SHARD';
      if (kind === 'mine') return 'HIT A DRIFTING MINE';
      return 'HIT BY A METEOR';
    }
  };
})();
