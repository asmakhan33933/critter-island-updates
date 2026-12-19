// Star Catcher: slide your critter left and right to catch falling stars.
// Island Hero: dodge grumpy clouds (3 hearts). Little Explorer: no clouds, slower stars.
const CatcherGame = (() => {
  const LEVELS = 30;

  function config(n, mode) {
    if (mode === 'little') return { target: 10 + n, speed: 1 + n * 0.02, spawn: 900, clouds: 0, time: 45 };
    return { target: 15 + n * 2, speed: 1.3 + n * 0.05, spawn: Math.max(420, 800 - n * 12), clouds: Math.min(0.12 + n * 0.012, 0.35), time: 40 };
  }

  function play(root, levelIndex, onDone) {
    const s = Store.get();
    const cfg = config(levelIndex, s.mode);
    // Your newest critter friend plays; Bubble Bunny if you have none yet.
    const ownedIds = Object.keys(s.critters);
    const hero = ownedIds.length ? ownedIds[ownedIds.length - 1] : 'bunbun';

    root.appendChild(UI.el(`
      <div class="screen game-screen catcher-bg">
        <div class="topbar">
          <button class="btn round" data-go="back" aria-label="Back">←</button>
          <div class="level-tag">⭐ <b id="caught">0</b> / ${cfg.target}</div>
          <div class="moves">${cfg.clouds ? '<span id="lives">❤️❤️❤️</span> · ' : ''}⏱ <b id="time">${cfg.time}</b></div>
        </div>
        <div class="progress"><div id="prog" class="progress-fill"></div></div>
        <canvas id="sky" class="sky-canvas"></canvas>
        <div class="legend">Slide your finger to move! ${cfg.clouds ? 'Catch ⭐, dodge ☁️' : 'Catch the ⭐!'}</div>
      </div>`));

    const canvas = root.querySelector('#sky');
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0, H = 0;
    function size() {
      const r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();

    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(Critters.svg(hero).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));

    const player = { x: W / 2, w: 74 };
    let targetX = W / 2;
    let items = [];
    let caught = 0, lives = 3, timeLeft = cfg.time;
    let last = performance.now(), spawnT = 0, secT = 0;
    let running = true, raf = 0, hitFlash = 0, happy = 0;

    function move(e) {
      const r = canvas.getBoundingClientRect();
      targetX = Math.max(player.w / 2, Math.min(W - player.w / 2, e.clientX - r.left));
    }
    canvas.addEventListener('pointerdown', move);
    canvas.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') move(e); });

    function spawn() {
      const cloud = Math.random() < cfg.clouds;
      const big = !cloud && Math.random() < 0.12;
      items.push({
        x: 20 + Math.random() * (W - 40), y: -30,
        vy: (1.6 + Math.random() * 0.8) * cfg.speed * (cloud ? 0.85 : 1),
        kind: cloud ? 'cloud' : big ? 'big' : 'star',
        rot: Math.random() * 6,
      });
    }

    function hud() {
      root.querySelector('#caught').textContent = caught;
      root.querySelector('#time').textContent = Math.ceil(timeLeft);
      root.querySelector('#prog').style.width = Math.min(100, caught / cfg.target * 100) + '%';
      const l = root.querySelector('#lives');
      if (l) l.textContent = '❤️'.repeat(lives) + '🤍'.repeat(3 - lives);
    }

    function end(win) {
      if (!running) return;
      running = false;
      cancelAnimationFrame(raf);
      Rewards.add('caught', caught);
      const stars = !win ? 0 : s.mode === 'little' ? 2 : lives === 3 && timeLeft > cfg.time * 0.25 ? 3 : lives >= 2 ? 2 : 1;
      setTimeout(() => onDone({ win, stars }), 500);
    }

    function frame(now) {
      if (!running) return;
      const dt = Math.min(50, now - last) / 16.7;
      last = now;
      spawnT += dt * 16.7; secT += dt * 16.7;
      if (spawnT > cfg.spawn) { spawnT = 0; spawn(); }
      if (secT >= 1000) { secT -= 1000; timeLeft--; hud(); if (timeLeft <= 0) return end(caught >= cfg.target); }
      player.x += (targetX - player.x) * 0.25 * dt;

      ctx.clearRect(0, 0, W, H);
      // ground
      ctx.fillStyle = '#8fd694';
      ctx.beginPath(); ctx.ellipse(W / 2, H + 30, W * 0.8, 60, 0, 0, Math.PI * 2); ctx.fill();

      const py = H - 60;
      items.forEach(it => {
        it.y += it.vy * dt * 2.2;
        it.rot += 0.05 * dt;
        const close = Math.abs(it.x - player.x) < player.w / 2 + 6 && it.y > py - 30 && it.y < py + 20;
        if (close && !it.done) {
          it.done = true;
          if (it.kind === 'cloud') {
            lives--; hitFlash = 12;
            Sound.sfx.nope(); UI.buzz(80);
            hud();
            if (lives <= 0) return end(false);
          } else {
            const add = it.kind === 'big' ? 3 : 1;
            caught += add; happy = 15;
            Sound.sfx.pop(caught % 8);
            UI.buzz(12);
            const r = canvas.getBoundingClientRect();
            UI.burst(r.left + it.x, r.top + it.y, it.kind === 'big' ? '#ff9f1c' : '#ffd93d', add > 1 ? 12 : 6);
            hud();
            if (caught >= cfg.target) return end(true);
          }
        }
        if (it.done) return;
        ctx.save();
        ctx.translate(it.x, it.y);
        if (it.kind !== 'cloud') ctx.rotate(Math.sin(it.rot) * 0.3);
        ctx.font = (it.kind === 'big' ? 44 : 32) + 'px serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(it.kind === 'cloud' ? '🌧️' : it.kind === 'big' ? '🌟' : '⭐', 0, 0);
        ctx.restore();
      });
      items = items.filter(it => !it.done && it.y < H + 40);

      // player
      const bounce = happy > 0 ? Math.sin(happy / 15 * Math.PI) * 10 : 0;
      if (happy > 0) happy -= dt;
      if (hitFlash > 0) { hitFlash -= dt; ctx.globalAlpha = Math.floor(hitFlash) % 2 ? 0.4 : 1; }
      if (img.complete) ctx.drawImage(img, player.x - player.w / 2, py - player.w / 2 - bounce, player.w, player.w);
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }

    UI.bind(root, { back: () => { running = false; cancelAnimationFrame(raf); onDone(null); } });
    hud();
    raf = requestAnimationFrame(t => { last = t; frame(t); });
    window.addEventListener('resize', size);

    return { cleanup: () => { running = false; cancelAnimationFrame(raf); window.removeEventListener('resize', size); } };
  }

  return { play, LEVELS, title: 'Star Catcher', icon: '⭐' };
})();
