// Starfall Dash — hud.js: the interface layer.
// The top bar carries SCORE dead centre, lives and the wave number in
// the corners, plus the combo meter and the dash cooldown. It also draws
// the title screen, the wave banners and the game-over screen.
(function () {
  var W = 1280, H = 720;

  function drawTopBar(ctx, g) {
    // A dark strip so the numbers stay readable over the starfield.
    ctx.fillStyle = 'rgba(5, 6, 24, 0.72)';
    ctx.fillRect(0, 0, W, 64);
    ctx.fillStyle = 'rgba(126, 231, 255, 0.35)';
    ctx.fillRect(0, 64, W, 2);

    // Left: lives as little rockets + wave number.
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#8b93b8';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('LIVES', 24, 20);
    for (var i = 0; i < 3; i++) {
      drawMiniRocket(ctx, 34 + i * 30, 44, i < g.lives);
    }
    ctx.fillStyle = '#ffe066';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('WAVE ' + g.waves.wave, 150, 42);

    // Centre: the score, big.
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8b93b8';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('SCORE', W / 2, 18);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText(String(g.score), W / 2, 44);

    // Right: best score, combo meter, dash cooldown.
    ctx.textAlign = 'right';
    ctx.fillStyle = '#8b93b8';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('BEST  ' + g.best, W - 24, 20);
    var mult = comboMultiplier(g.combo);
    ctx.fillStyle = mult > 1 ? '#ffe066' : '#5a6285';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('COMBO x' + mult.toFixed(1), W - 24, 44);
    // Dash bar under the combo.
    ctx.fillStyle = '#2b2f45';
    ctx.fillRect(W - 154, 56, 130, 5);
    var dashReady = 1 - Math.max(0, g.player.dashCooldown) / 2;
    ctx.fillStyle = dashReady >= 1 ? '#7ee7ff' : '#4a6a8a';
    ctx.fillRect(W - 154, 56, 130 * dashReady, 5);
  }

  function comboMultiplier(combo) {
    return Math.min(4, 1 + combo * 0.25);
  }

  function drawMiniRocket(ctx, x, y, alive) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alive ? 1 : 0.22;
    ctx.fillStyle = alive ? '#f2f5ff' : '#5a6285';
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.quadraticCurveTo(6, -2, 5, 5);
    ctx.lineTo(-5, 5);
    ctx.quadraticCurveTo(-6, -2, 0, -9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = alive ? '#ff4d6d' : '#5a6285';
    ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, 6.29); ctx.fill();
    ctx.restore();
  }

  function drawBanner(ctx, g) {
    if (g.waves.banner <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, g.waves.banner);
    ctx.textAlign = 'center';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillStyle = '#ffe066';
    ctx.shadowColor = '#ff7b2f';
    ctx.shadowBlur = 24;
    ctx.fillText(g.waves.bannerText, W / 2, 150);
    ctx.restore();
  }

  function button(ctx, x, y, w, h, label, hot) {
    ctx.fillStyle = hot ? '#ff8a3d' : '#ff7b2f';
    roundRect(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.fillStyle = '#1a0f2e';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2 + 1);
    return { x: x, y: y, w: w, h: h };
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawTitle(ctx, g, clock) {
    ctx.fillStyle = 'rgba(5, 6, 24, 0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Floating rocket above the title.
    var bob = Math.sin(clock * 2) * 8;
    ctx.save();
    ctx.translate(W / 2, 150 + bob);
    ctx.scale(2.2, 2.2);
    ctx.rotate(0);
    ctx.fillStyle = '#f2f5ff';
    ctx.beginPath();
    ctx.moveTo(0, -26); ctx.quadraticCurveTo(13, -8, 11, 8);
    ctx.lineTo(11, 16); ctx.lineTo(-11, 16); ctx.lineTo(-11, 8);
    ctx.quadraticCurveTo(-13, -8, 0, -26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff4d6d';
    ctx.beginPath(); ctx.arc(0, 2, 5.5, 0, 6.29); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#ffe066';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.shadowColor = '#ff7b2f';
    ctx.shadowBlur = 30;
    ctx.fillText('STARFALL DASH', W / 2, 260);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#cfe4ff';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('Dodge the meteors. Grab the star orbs. Graze a rock for +25.', W / 2, 312);
    ctx.fillStyle = '#8b93b8';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('Arrows / WASD — steer      Space — dash      P — pause      M — mute', W / 2, 356);
    ctx.fillText('Orbs pay more the longer your combo runs. One hit costs a life — you have 3.', W / 2, 388);
    var btn = button(ctx, W / 2 - 150, 430, 300, 64, '▶  START', true);
    ctx.fillStyle = '#5a6285';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Best score: ' + g.best, W / 2, 530);
    return { start: btn };
  }

  function drawGameOver(ctx, g) {
    ctx.fillStyle = 'rgba(5, 6, 24, 0.62)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ff4d6d';
    ctx.font = 'bold 56px system-ui, sans-serif';
    ctx.fillText('GAME OVER', W / 2, 190);
    ctx.fillStyle = '#ffe066';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText(g.deathReason, W / 2, 244);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('FINAL SCORE   ' + g.score, W / 2, 310);
    ctx.fillStyle = '#cfe4ff';
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText('Best score  ' + g.best + '      Waves survived  ' + g.wavesSurvived +
      '      Orbs grabbed  ' + g.orbsGrabbed, W / 2, 356);
    if (g.score >= g.best && g.score > 0) {
      ctx.fillStyle = '#7ee7ff';
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.fillText('★ NEW BEST SCORE! ★', W / 2, 396);
    }
    var btn = button(ctx, W / 2 - 170, 440, 340, 64, '↻  PLAY AGAIN  [R]', true);
    ctx.fillStyle = '#8b93b8';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('Press R or click to restart instantly', W / 2, 540);
    return { restart: btn };
  }

  function drawPaused(ctx) {
    ctx.fillStyle = 'rgba(5, 6, 24, 0.6)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px system-ui, sans-serif';
    ctx.fillText('PAUSED', W / 2, H / 2 - 20);
    ctx.fillStyle = '#8b93b8';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('Press P to resume', W / 2, H / 2 + 30);
  }

  window.SDHud = {
    drawTopBar: drawTopBar, drawBanner: drawBanner,
    drawTitle: drawTitle, drawGameOver: drawGameOver, drawPaused: drawPaused,
    comboMultiplier: comboMultiplier,
    W: W, H: H
  };
})();
