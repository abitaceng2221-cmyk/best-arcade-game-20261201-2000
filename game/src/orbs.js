// Starfall Dash — orbs.js: the glowing star orbs.
// They drift down slowly and twinkle, and they like to appear near
// meteors — the points are out there, but so is the danger.
(function () {
  var W = 1280, H = 720;

  function makeOrb(x, y) {
    return {
      x: x, y: (y === undefined ? -24 : y), r: 13,
      vy: 70 + Math.random() * 40,
      phase: Math.random() * 6.28, taken: false
    };
  }

  function spawn(list, hazards, clock) {
    if (clock - (spawn.last || 0) < 1.1) return;
    spawn.last = clock;
    // Two in five orbs drop close beside a live meteor: risk pays.
    var near = null;
    if (hazards.length && Math.random() < 0.4) {
      near = hazards[Math.floor(Math.random() * hazards.length)];
    }
    var x = near
      ? Math.max(40, Math.min(W - 40, near.x + (Math.random() < 0.5 ? -70 : 70)))
      : 50 + Math.random() * (W - 100);
    list.push(makeOrb(x));
  }

  function update(list, dt, clock) {
    for (var i = list.length - 1; i >= 0; i--) {
      var o = list[i];
      o.y += o.vy * dt;
      o.phase += dt * 4;
      if (o.y - o.r > H + 20 || o.taken) list.splice(i, 1);
    }
  }

  function hitsPlayer(o, p) {
    var dx = o.x - p.x, dy = o.y - p.y;
    var rr = o.r + p.r + 4;
    return dx * dx + dy * dy < rr * rr;
  }

  window.SDOrbs = {
    spawn: spawn, update: update, hitsPlayer: hitsPlayer, makeOrb: makeOrb
  };
})();
