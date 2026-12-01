// Starfall Dash — input.js: keyboard and mouse, nothing else.
// Keys are read as a held set so steering answers in the same frame;
// clicks are delivered as canvas coordinates for the buttons.
(function () {
  var held = {};
  var pressed = {}; // edge-triggered: true for one frame after keydown
  var click = null; // {x, y} in logical canvas coordinates, consumed by game.js
  var canvas = null;

  function keyName(e) {
    var k = e.key;
    if (k === ' ') return 'space';
    return k.toLowerCase();
  }

  window.addEventListener('keydown', function (e) {
    var k = keyName(e);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].indexOf(e.key) >= 0) e.preventDefault();
    if (!held[k]) pressed[k] = true;
    held[k] = true;
  });
  window.addEventListener('keyup', function (e) { held[keyName(e)] = false; });
  window.addEventListener('blur', function () { held = {}; });

  function attach(c, toLogical) {
    canvas = c;
    c.addEventListener('pointerdown', function (e) {
      var r = c.getBoundingClientRect();
      click = toLogical(e.clientX - r.left, e.clientY - r.top);
      if (window.SDAudio) window.SDAudio.unlock();
    });
  }

  window.SDInput = {
    attach: attach,
    held: function (k) { return !!held[k]; },
    // True only on the frame the key went down; game.js clears it each tick.
    pressed: function (k) { return !!pressed[k]; },
    clearPressed: function () { pressed = {}; },
    takeClick: function () { var c = click; click = null; return c; },
    steering: function () {
      var x = 0, y = 0;
      if (held['arrowleft'] || held['a']) x -= 1;
      if (held['arrowright'] || held['d']) x += 1;
      if (held['arrowup'] || held['w']) y -= 1;
      if (held['arrowdown'] || held['s']) y += 1;
      if (x !== 0 && y !== 0) { x *= 0.7071; y *= 0.7071; }
      return { x: x, y: y };
    }
  };
})();
