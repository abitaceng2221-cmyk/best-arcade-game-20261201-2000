// Starfall Dash — shots.js: screenshot staging.
// ?shot=title|play|nearmiss|gameover builds a real game state and freezes
// the clock, so a screenshot shows a genuine frame of the game. This file
// is part of the shipped game; it changes nothing about how it plays.
(function () {
  function applyShot(name, g) {
    if (!name) return false;
    g.frozen = true;
    if (name === 'title') {
      g.state = 'title';
      return true;
    }
    if (name === 'play') {
      g.state = 'playing';
      g.score = 1250;
      g.lives = 3;
      g.combo = 6;
      g.waves.wave = 2;
      g.waves.banner = 0;
      g.player.x = 640; g.player.y = 470; g.player.vx = 190; g.player.vy = -40;
      g.player.tilt = 0.2; g.player.flame = 0.8;
      g.hazards = [
        SDHazards.makeMeteor(420, 200, 30), SDHazards.makeMeteor(860, 220, 24),
        SDHazards.makeMeteor(1060, 190, 34), SDHazards.makeShard(760, 260),
        SDHazards.makeMine(240, 200)
      ];
      g.hazards[0].y = 210; g.hazards[1].y = 330; g.hazards[2].y = 120;
      g.hazards[3].y = 260; g.hazards[4].y = 180;
      g.orbs = [SDOrbs.makeOrb(520, 300), SDOrbs.makeOrb(760, 150), SDOrbs.makeOrb(940, 420)];
      g.orbs[0].phase = 1; g.orbs[1].phase = 3; g.orbs[2].phase = 5;
      return true;
    }
    if (name === 'nearmiss') {
      g.state = 'playing';
      g.score = 3420;
      g.lives = 2;
      g.combo = 8;
      g.waves.wave = 4;
      g.waves.banner = 1.6;
      g.waves.bannerText = 'WAVE 4 — DENSER!';
      g.player.x = 600; g.player.y = 400; g.player.vx = 260; g.player.vy = 0;
      g.player.tilt = 0.3; g.player.flame = 1;
      var rock = SDHazards.makeMeteor(664, 260, 34);
      rock.y = 392; rock.grazed = true;
      g.hazards = [
        rock,
        SDHazards.makeMeteor(300, 260, 26), SDHazards.makeMeteor(900, 280, 30),
        SDHazards.makeShard(480, 340), SDHazards.makeShard(1020, 320),
        SDHazards.makeMine(180, 240), SDHazards.makeMeteor(760, 240, 22)
      ];
      g.hazards[1].y = 150; g.hazards[2].y = 240; g.hazards[3].y = 300;
      g.hazards[4].y = 120; g.hazards[5].y = 210; g.hazards[6].y = 480;
      g.orbs = [SDOrbs.makeOrb(700, 300), SDOrbs.makeOrb(420, 520)];
      g.floaters = [
        { x: 600, y: 340, text: 'NEAR MISS +25', color: '#ffe066', size: 30, life: 1, maxLife: 1 }
      ];
      return true;
    }
    if (name === 'gameover') {
      g.state = 'over';
      g.score = 4860;
      g.best = 5120;
      g.lives = 0;
      g.combo = 0;
      g.wavesSurvived = 4;
      g.orbsGrabbed = 31;
      g.deathReason = 'HIT BY A METEOR';
      g.waves.wave = 5;
      g.hazards = [SDHazards.makeMeteor(640, 200, 30)];
      g.hazards[0].y = 470;
      g.particles = [];
      for (var i = 0; i < 26; i++) {
        var a = Math.random() * 6.28, sp = 60 + Math.random() * 220;
        g.particles.push({
          x: 640, y: 470, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          life: 0.7, maxLife: 0.7, size: 3 + Math.random() * 5,
          color: ['#ff4d6d', '#ffe066', '#ff7b2f'][i % 3]
        });
      }
      return true;
    }
    return false;
  }

  window.SDShots = { apply: applyShot };
})();
