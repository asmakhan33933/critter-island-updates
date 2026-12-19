// All the screens of the game.
const GAMES = { abc: AbcGame, count: CountGame, bubble: BubbleGame, memory: MemoryGame, sort: SortGame, coloring: ColoringGame, catcher: CatcherGame };
const MAX_DECOR = 40;
const EGG_COST = 5;

const Screens = {

  title(root) {
    const ids = ['sparky', 'bunbun', 'nova', 'mossy'];
    root.appendChild(UI.el(`
      <div class="screen title-screen">
        ${Scene.island(1, 'day')}
        <div style="flex:1"></div>
        <h1 class="logo3d"><span class="l1">Critter</span><span class="l2">Island</span></h1>
        <div class="title-row">${ids.map(id => `<div class="tc" data-id="${id}">${Critters.svg(id)}</div>`).join('')}</div>
        <button class="btn big pulse" data-go="start" style="margin-top:14px">▶ PLAY</button>
        <div style="flex:1.2"></div>
      </div>`));
    UI.bind(root, {
      start() {
        Sound.unlock();
        Sound.startMusic();
        UI.show(Store.get().mode ? Screens.island : Screens.mode);
      },
    });
    const stop = Screens.joyLoop(root, '.tc', 'joy', 900);
    return { cleanup: stop };
  },

  // Every so often a random critter jumps and laughs.
  joyLoop(root, selector, cls, every) {
    const t = setInterval(() => {
      const all = [...root.querySelectorAll(selector)];
      if (!all.length) return;
      Screens.joyOnce(all[Math.floor(Math.random() * all.length)], cls);
    }, every);
    return () => clearInterval(t);
  },

  // One happy jump with a big laugh, then back to normal.
  joyOnce(el, cls = 'joy') {
    const id = el.dataset.id;
    if (!id || el.classList.contains(cls)) return;
    const swap = mood => {
      const svgEl = el.querySelector('svg');
      const fresh = UI.el(Critters.svg(id, { mood }));
      if (svgEl) svgEl.replaceWith(fresh); else el.prepend(fresh);
    };
    swap('laugh');
    el.classList.add(cls);
    setTimeout(() => { el.classList.remove(cls); swap('happy'); }, 900);
  },

  // Food flies to the critter's mouth, gets eaten in three crunchy bites while the critter
  // chews with puffed cheeks, then the critter jumps for joy with hearts.
  feedAnim(wrap, crit, btn, id, fav, extra, done) {
    const wr = wrap.getBoundingClientRect(), br = btn.getBoundingClientRect(), cr = crit.getBoundingClientRect();
    const z = 1; // popups live on <body>, outside the tablet zoom
    const sx = (br.left + br.width / 2 - wr.left) / z, sy = (br.top + br.height / 2 - wr.top) / z;
    const mx = (cr.left + cr.width * 0.5 - wr.left) / z, my = (cr.top + cr.height * 0.72 - wr.top) / z;
    const food = UI.el(`<div class="bite-food">${btn.dataset.f}</div>`);
    food.style.left = sx + 'px'; food.style.top = sy + 'px';
    wrap.appendChild(food);
    Sound.sfx.whoosh();
    food.animate([
      { left: sx + 'px', top: sy + 'px', transform: 'translate(-50%,-50%) scale(1) rotate(0)' },
      { left: (sx + mx) / 2 + 'px', top: Math.min(sy, my) - 60 + 'px', transform: 'translate(-50%,-50%) scale(1.25) rotate(-20deg)', offset: .5 },
      { left: mx + 'px', top: my + 'px', transform: 'translate(-50%,-50%) scale(.9) rotate(0)' },
    ], { duration: 480, easing: 'ease-in-out', fill: 'forwards' });
    const setMood = mood => { crit.innerHTML = Critters.svg(id, { mood }) + extra(); };
    setTimeout(() => { setMood('wow'); }, 250);
    setTimeout(() => {
      setMood('chew');
      crit.classList.add('eating');
      [0, 1, 2].forEach(i => setTimeout(() => {
        Sound.sfx.chomp();
        UI.buzz && UI.buzz(15);
        food.className = 'bite-food b' + (i + 1);
        Screens.crumbs(wrap, mx, my);
      }, i * 380));
    }, 480);
    setTimeout(() => {
      food.remove();
      crit.classList.remove('eating');
      setMood(fav ? 'love' : 'laugh');
      crit.classList.remove('wiggle', 'yay'); void crit.offsetWidth; crit.classList.add('yay');
      Sound.sfx.yum();
      if (fav) setTimeout(() => Sound.sfx.cheer(), 250);
      const say = UI.el(`<div class="yum-bubble">${fav ? 'My favorite! 😍' : ['Yum yum!', 'Mmm, tasty!', 'Num num num!'][Math.floor(Math.random() * 3)]}</div>`);
      say.style.left = mx + 'px'; say.style.top = Math.max(10, (cr.top - wr.top) / z) + 'px';
      wrap.appendChild(say);
      for (let i = 0; i < (fav ? 7 : 4); i++) {
        const h = UI.el(`<div class="float-heart" style="left:${mx + (Math.random() * 120 - 60)}px;top:${my - 20}px;animation-delay:${i * 0.12}s">${fav && i % 2 ? '⭐' : '💖'}</div>`);
        wrap.appendChild(h);
        setTimeout(() => h.remove(), 1700);
      }
      UI.burstOn(crit, fav ? '#ffd93d' : '#ff8fab', fav ? 16 : 10);
      setTimeout(() => { say.remove(); crit.classList.remove('yay'); done(); }, 1700);
    }, 480 + 3 * 380 + 100);
  },

  crumbs(parent, x, y) {
    for (let i = 0; i < 6; i++) {
      const c = UI.el('<i class="crumb"></i>');
      const a = Math.random() * Math.PI, d = 25 + Math.random() * 35;
      c.style.left = x + 'px'; c.style.top = y + 'px';
      c.style.background = ['#f7b267', '#ffd166', '#e07a5f', '#fff3b0'][i % 4];
      parent.appendChild(c);
      c.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * d - 3}px, ${Math.sin(a) * d * 0.6 + 20}px) rotate(200deg)`, opacity: 0 }],
        { duration: 550, easing: 'cubic-bezier(.2,.6,.4,1)' }).onfinish = () => c.remove();
    }
  },

  // Island life: every moment some friend does something fun on its own:
  // a laughing jump, a dance with music notes, a wave, a snack of its favorite food, or a love burst.
  lifeLoop(root) {
    const acts = ['joy', 'dance', 'snack', 'wave', 'dance', 'snack', 'love'];
    const t = setInterval(() => {
      if (document.querySelector('.modal-bg')) return;
      const free = [...root.querySelectorAll('.island-screen:not(.decorate-screen) .island-critter')].filter(e => !e.dataset.busy && !e.classList.contains('joy'));
      if (!free.length) return;
      const el = free[Math.floor(Math.random() * free.length)];
      Screens.lifeOnce(el, acts[Math.floor(Math.random() * acts.length)]);
    }, 1300);
    return () => clearInterval(t);
  },

  lifeOnce(el, act) {
    const id = el.dataset.id;
    if (!id) return;
    if (act === 'joy') return Screens.joyOnce(el);
    el.dataset.busy = '1';
    const swap = mood => {
      const svgEl = el.querySelector('svg');
      const fresh = UI.el(Critters.svg(id, { mood }));
      if (svgEl) svgEl.replaceWith(fresh); else el.prepend(fresh);
    };
    const pop = (html, cls, ms) => {
      const n = UI.el(`<span class="${cls}">${html}</span>`);
      el.appendChild(n);
      setTimeout(() => n.remove(), ms);
    };
    let ms = 1600;
    if (act === 'dance') {
      swap('laugh');
      el.classList.add('dance');
      ['♪', '♫', '♪'].forEach((n, i) => setTimeout(() => pop(n, 'note-float', 1200), i * 350));
    } else if (act === 'snack') {
      ms = 2000;
      swap('chew');
      el.classList.add('snacking');
      const f = UI.el(`<span class="mini-snack">${Critters.FAV[id] || '🍓'}</span>`);
      el.appendChild(f);
      [1, 2, 3].forEach(i => setTimeout(() => { f.className = 'mini-snack b' + i; }, i * 400));
      setTimeout(() => { f.remove(); swap('laugh'); pop('😋', 'note-float', 900); }, 1500);
    } else if (act === 'wave') {
      swap('happy');
      el.classList.add('waving');
      pop('👋', 'note-float wave-hi', 1300);
    } else if (act === 'love') {
      swap('love');
      el.classList.add('lovey');
      for (let i = 0; i < 3; i++) setTimeout(() => pop('💕', 'note-float', 1200), i * 250);
    }
    setTimeout(() => {
      el.classList.remove('dance', 'snacking', 'waving', 'lovey');
      if (document.body.contains(el)) swap('happy');
      delete el.dataset.busy;
    }, ms);
  },

  mode(root) {
    root.appendChild(UI.el(`
      <div class="screen mode-screen">
        <h2>Who is playing?</h2>
        <button class="mode-card" data-go="little">
          <div class="mode-pic">${Critters.svg('bunbun')}</div>
          <div><b>Little Explorer</b><small>Ages 3–6 · No timers, no losing</small></div>
        </button>
        <button class="mode-card" data-go="hero">
          <div class="mode-pic">${Critters.svg('sparky')}</div>
          <div><b>Island Hero</b><small>Ages 7+ · Harder levels, 3-star challenge</small></div>
        </button>
        <p class="note">You can change this later in Settings.</p>
      </div>`));
    const pick = m => { Store.get().mode = m; Store.save(); UI.show(Screens.island); };
    UI.bind(root, { little: () => pick('little'), hero: () => pick('hero') });
  },

  // The island picture, shared by the island screen and decorate mode.
  islandView() {
    const s = Store.get();
    const owned = Critters.LIST.filter(c => s.critters[c.id]);
    const area = Decor.areaLevel();
    // Fixed spots on the island so critters don't overlap.
    // Spots on the grass, front to back; with many friends everyone gets a bit smaller so all 24 fit.
    const SPOTS = [[32, 63], [52, 58], [72, 64], [40, 75], [62, 76], [22, 73], [80, 73], [51, 84],
                   [30, 54], [68, 53], [45, 66], [58, 67], [17, 62], [86, 62], [40, 56], [60, 51],
                   [28, 82], [73, 82], [50, 71], [35, 69], [66, 70], [20, 82], [82, 82], [50, 52]];
    const shown = owned.slice(-SPOTS.length);
    const scale = shown.length > 16 ? 0.72 : shown.length > 12 ? 0.85 : 1;
    const crittersHtml = shown.map((c, i) => `
      <button class="island-critter" data-go="pet" data-id="${c.id}" style="left:${SPOTS[i][0]}%;top:${SPOTS[i][1]}%;z-index:${SPOTS[i][1]};width:${21 * scale}%;animation-delay:${i * 0.3}s">
        ${Critters.svg(c.id)}${s.critters[c.id].hat && Rewards.hatById[s.critters[c.id].hat] ? `<span class="hat">${Rewards.hatById[s.critters[c.id].hat].icon}</span>` : ''}${(s.critters[c.id].love || 0) >= 10 ? '<span class="bff">💖</span>' : ''}
      </button>`).join('');
    const decorHtml = (s.decor || []).map((d, i) => Decor.byId[d.id]
      ? `<div class="decor" data-i="${i}" style="left:${d.x}%;top:${d.y}%;z-index:${Math.round(d.y)}">${Decor.byId[d.id].icon}</div>` : '').join('');
    // Sky follows the phone's clock: day, sunset (5-7 pm) and night (7 pm - 6 am).
    const hr = new Date().getHours();
    const sky = hr >= 19 || hr < 6 ? 'night' : hr >= 17 ? 'sunset' : 'day';
    return `
      <div class="island-view area-${area} ${sky}">
        ${Scene.island(area, sky)}
        ${sky === 'night' ? [[20, 55], [70, 50], [45, 75], [85, 68]].map(([x, y], i) => `<div class="firefly" style="left:${x}%;top:${y}%;animation-delay:${-i * 1.7}s"></div>`).join('') : '<div class="butterfly">🦋</div><div class="butterfly b2">🦋</div>'}
        ${decorHtml}
        ${crittersHtml}
        ${owned.length === 0 ? '<div class="empty-island">Your island is empty!<br>Play games to earn ★ and hatch a friend.</div>' : ''}
      </div>`;
  },

  island(root) {
    const s = Store.get();
    root.appendChild(UI.el(`
      <div class="screen island-screen">
        <div class="topbar">
          ${UI.starBar()}
          <button class="btn round" data-go="settings" aria-label="Settings">⚙</button>
        </div>
        ${Screens.islandView()}
        <div class="bottombar dock">
          <button class="dock-btn" data-go="eggs"><span class="dock-ic egg-ic">🥚</span><small>Eggs</small></button>
          <button class="dock-btn" data-go="decorate"><span class="dock-ic paint-ic">🎨</span><small>Decorate</small></button>
          <button class="btn big play-big" data-go="play">▶<br><span>PLAY</span></button>
          <button class="dock-btn" data-go="album"><span class="dock-ic book-ic">📖</span><small>Album</small></button>
          <button class="dock-btn" data-go="stickers"><span class="dock-ic medal-ic">🏅</span><small>Stickers</small></button>
        </div>
      </div>`));

    UI.bind(root, {
      stickers: () => UI.show(Screens.stickers),
      play: () => UI.show(Screens.gameMenu),
      eggs: () => UI.show(Screens.eggs),
      album: () => UI.show(Screens.album),
      decorate: () => UI.show(Screens.decorate),
      settings: () => UI.parentGate(() => UI.show(Screens.settings)),
      pet(e, btn) {
        Sound.sfx.giggle();
        Sound.sfx.boing();
        Screens.joyOnce(btn);
        UI.burstOn(btn, '#ff8fab', 8);
        setTimeout(() => Screens.critterCard(btn.dataset.id), 700);
      },
    });

    const stopJoy = Screens.lifeLoop(root);
    // Daily gift calendar, based on the phone's own clock (no internet needed).
    if (Rewards.calendarDue()) {
      setTimeout(() => root.querySelector('.island-screen:not(.decorate-screen)') && !document.querySelector('.modal-bg')
        && Rewards.showCalendar(golden => UI.show(Screens.hatch, golden)), 500);
    }
    return { cleanup: stopJoy };
  },

  decorate(root) {
    const s = Store.get();
    const area = Decor.areaLevel();
    const shop = Decor.ITEMS.map(it => {
      const locked = it.area > area;
      return `<button class="shop-item ${locked ? 'locked' : ''}" data-go="buy" data-id="${it.id}">
        <span class="shop-icon">${locked ? '🔒' : it.icon}</span><span class="cost">${it.cost} ★</span></button>`;
    }).join('');
    const nextArea = Decor.AREAS.find(a => a.id === area + 1);
    root.appendChild(UI.el(`
      <div class="screen island-screen decorate-screen">
        <div class="topbar">
          <button class="btn round" data-go="back" aria-label="Done">✓</button>
          <h3>Decorate</h3>
          ${UI.starBar()}
        </div>
        ${Screens.islandView()}
        <p class="note">Drag things to move them. Drag into the sea to put them away.</p>
        ${nextArea ? `<p class="note">${nextArea.name} opens when you have ${nextArea.need} critter friends (you have ${Decor.friends()}).</p>` : ''}
        <div class="shop">${shop}</div>
      </div>`));

    const view = root.querySelector('.island-view');
    UI.bind(root, {
      back: () => UI.show(Screens.island),
      buy(e, b) {
        const it = Decor.byId[b.dataset.id];
        const need = Decor.AREAS.find(a => a.id === it.area);
        if (it.area > area) return UI.toast(`Needs ${need.need} critter friends!`);
        if (s.decor.length >= MAX_DECOR) return UI.toast('Your island is full!');
        if (s.stars < it.cost) return UI.toast(`You need ${it.cost} ★`);
        s.stars -= it.cost;
        s.decor.push({ id: it.id, x: 30 + Math.random() * 40, y: 55 + Math.random() * 20 });
        Store.save();
        Sound.sfx.coin();
        UI.show(Screens.decorate);
      },
    });

    // Drag and drop for placed decorations.
    let drag = null;
    view.addEventListener('pointerdown', e => {
      const d = e.target.closest('.decor');
      if (!d) return;
      drag = d;
      d.classList.add('dragging');
      d.setPointerCapture(e.pointerId);
    });
    view.addEventListener('pointermove', e => {
      if (!drag) return;
      const r = view.getBoundingClientRect();
      const x = Math.max(2, Math.min(98, (e.clientX - r.left) / r.width * 100));
      const y = Math.max(2, Math.min(98, (e.clientY - r.top) / r.height * 100));
      drag.style.left = x + '%';
      drag.style.top = y + '%';
      drag.dataset.x = x; drag.dataset.y = y;
    });
    const drop = () => {
      if (!drag) return;
      const i = +drag.dataset.i;
      const x = drag.dataset.x !== undefined ? +drag.dataset.x : s.decor[i].x;
      const y = drag.dataset.y !== undefined ? +drag.dataset.y : s.decor[i].y;
      drag = null;
      // Dropped in the sea (top part or edges): put it away and give the stars back.
      if (y < 34 || y > 94 || x < 4 || x > 96) {
        const it = Decor.byId[s.decor[i].id];
        s.stars += it.cost;
        s.decor.splice(i, 1);
        Sound.sfx.coin();
        UI.toast(`Put away (+${it.cost} ★)`);
      } else {
        s.decor[i].x = x; s.decor[i].y = y;
        Sound.sfx.tap();
      }
      Store.save();
      UI.show(Screens.decorate);
    };
    view.addEventListener('pointerup', drop);
    view.addEventListener('pointercancel', drop);
  },

  // Card that opens when a critter is tapped: feed it and tickle it to grow your friendship.
  critterCard(id) {
    const s = Store.get();
    const c = Critters.byId[id];
    const me = s.critters[id];
    const today = new Date().toDateString();
    if (me.fedDay !== today) { me.fedDay = today; me.fedToday = 0; }
    const FEEDS_PER_DAY = 3;
    const FAV = Critters.FAV[id] || '🍓';
    const FOODS = [FAV, ...['🍓', '🍎', '🥕', '🍪', '🍌', '🫐'].filter(f => f !== FAV)].slice(0, 6);

    const hearts = () => {
      const h = Math.floor((me.love || 0) / 2);
      return '❤️'.repeat(h) + '🤍'.repeat(5 - h);
    };
    const hatHtml = () => me.hat && Rewards.hatById[me.hat] ? `<span class="hat big">${Rewards.hatById[me.hat].icon}</span>` : '';
    const owned = Store.get().hats || [];
    const dress = () => owned.length ? `<div class="dress-row"><button class="hat-pick ${!me.hat ? 'on' : ''}" data-go="hat" data-h="">🚫</button>${owned.map(h => `<button class="hat-pick ${me.hat === h ? 'on' : ''}" data-go="hat" data-h="${h}">${Rewards.hatById[h].icon}</button>`).join('')}</div>` : '';
    const html = () => `
      <div class="card-critter bob" id="cc">${Critters.svg(id, { mood: 'happy' })}${hatHtml()}</div>
      <h2>${c.name}</h2>
      <div class="hearts">${hearts()}</div>
      <p class="note">${(me.love || 0) >= 10 ? 'Best friends forever! 💖' : `Feed and tickle to fill the hearts! I love ${FAV}`}</p>
      <div class="food-row">${me.fedToday < FEEDS_PER_DAY
        ? FOODS.map(f => `<button class="food ${f === FAV ? 'fav' : ''}" data-go="feed" data-f="${f}">${f}</button>`).join('')
        : '<p>Yum! I am full for today. 😊</p>'}</div>
      ${dress()}
      <div class="row">
        <button class="btn" data-go="tickle">🤭 Tickle</button>
        <button class="btn ghost" data-go="close">Bye!</button>
      </div>`;

    const close = UI.modal(`<div id="ccwrap">${html()}</div>`);
    const wrap = document.getElementById('ccwrap');
    let tickles = 0;
    let busy = false;

    function addLove(n) {
      const before = Math.floor((me.love || 0) / 2);
      me.love = Math.min(10, (me.love || 0) + n);
      Store.save();
      if (Math.floor(me.love / 2) > before) {
        Sound.sfx.star();
        if (me.love >= 10) { UI.toast('Best friends! 💖'); UI.confetti(document.body, 40); }
      }
    }

    wrap.addEventListener('click', e => {
      const b = e.target.closest('[data-go]');
      if (!b) return;
      const crit = wrap.querySelector('#cc');
      if (busy) return;
      if (b.dataset.go === 'hat') {
        me.hat = b.dataset.h || null;
        Store.save();
        Sound.sfx.sparkle();
        wrap.innerHTML = html();
        return;
      }
      if (b.dataset.go === 'feed') {
        if (busy) return;
        busy = true;
        me.fedToday++;
        Rewards.add('fed');
        const fav = b.dataset.f === Critters.FAV[id];
        Screens.feedAnim(wrap, crit, b, id, fav, hatHtml, () => {
          addLove(fav ? 2 : 1);
          wrap.innerHTML = html();
          busy = false;
        });
      } else if (b.dataset.go === 'tickle') {
        Sound.sfx.giggle();
        crit.classList.remove('wiggle'); void crit.offsetWidth; crit.classList.add('wiggle');
        UI.burstOn(crit, '#ff8fab', 8);
        // Tickling also grows friendship, a little, a few times a day.
        if (++tickles === 3 && me.fedToday <= FEEDS_PER_DAY && me.tickledDay !== today) {
          me.tickledDay = today;
          addLove(1);
          setTimeout(() => { wrap.innerHTML = html(); }, 400);
        }
      } else if (b.dataset.go === 'close') {
        close();
        UI.show(Screens.island);
      }
    });
  },

  // First-time "how to play" card for each game.
  tip(key, onGo) {
    const s = Store.get();
    if (s.seenTips[key]) return onGo();
    const TIPS = {
      bubble: { pic: '<span class="tip-bubbles"><i style="--c:#ff6b6b"></i><i style="--c:#ff6b6b"></i><i style="--c:#ff6b6b"></i></span>👆', text: 'Tap bubbles of the same color that touch each other. Pop them all!' },
      memory: { pic: '🐚 ➜ 🐰 + 🐰', text: 'Tap two shells. If the friends match, they stay open. Find every pair!' },
      sort:   { pic: '🫙 ➜ 🔴🔴🔴', text: 'Tap a jar to pick up the top ball, then tap another jar to drop it. One color in each jar!' },
      coloring: { pic: '🎨 ➜ 👆 ➜ 🖼️', text: 'Pick a color, then tap the picture to paint it. Tap ✓ when you are done!' },
      catcher:  { pic: '👈 🐰 👉 ⭐', text: 'Slide your finger to move your friend and catch the falling stars!' },
      abc:      { pic: '🅰️ ➜ 🎈🎈', text: 'Look at the letter, then pop every balloon with that letter. Tap the card to hear it again!' },
      count:    { pic: '🐰 ➜ 🥕🥕🥕', text: 'Count out loud with your friend! Give it the right number of snacks, or pick how many you see.' },
    };
    const t = TIPS[key];
    UI.modal(`<h2>How to play</h2><div class="tip-pic">${t.pic}</div><p>${t.text}</p>
      <button class="btn big" data-go="go">Let's go!</button>`, {
      go(close) { close(); s.seenTips[key] = true; Store.save(); onGo(); },
    });
  },

  gameMenu(root) {
    const s = Store.get();
    const cards = Object.entries(GAMES).map(([key, g]) => `
      <button class="game-card" data-go="open" data-key="${key}">
        <span class="game-icon">${g.icon}</span>
        <b>${g.title}</b>
        <small>${s.levels[key] || 0} / ${g.LEVELS}</small>
      </button>`).join('');
    root.appendChild(UI.el(`
      <div class="screen menu-screen">
        <div class="topbar"><button class="btn round" data-go="back" aria-label="Back">←</button>${UI.starBar()}</div>
        <h2>Pick a game</h2>
        <div class="game-grid">${cards}</div>
      </div>`));
    UI.bind(root, {
      back: () => UI.show(Screens.island),
      open: (e, b) => Screens.tip(b.dataset.key, () => UI.show(Screens.levelMap, b.dataset.key)),
    });
  },

  levelMap(root, key) {
    const s = Store.get();
    const g = GAMES[key];
    const cleared = s.levels[key] || 0;
    let html = '';
    for (let i = 0; i < g.LEVELS; i++) {
      const locked = i > cleared;
      const best = s.levelStars[key + '-' + i] || 0;
      const starRow = s.mode === 'hero' && i < cleared ? `<span class="mini-stars">${'★'.repeat(best)}${'☆'.repeat(3 - best)}</span>` : '';
      html += `<button class="level-btn ${locked ? 'locked' : ''} ${i === cleared ? 'next' : ''}" data-go="lvl" data-i="${i}" ${locked ? 'disabled' : ''}>
        ${locked ? '🔒' : i + 1}${starRow}</button>`;
    }
    root.appendChild(UI.el(`
      <div class="screen menu-screen">
        <div class="topbar"><button class="btn round" data-go="back" aria-label="Back">←</button><h3>${g.icon} ${g.title}</h3>${UI.starBar()}</div>
        <div class="level-grid">${html}</div>
      </div>`));
    UI.bind(root, {
      back: () => UI.show(Screens.gameMenu),
      lvl: (e, b) => Screens.startLevel(key, +b.dataset.i),
    });
    const next = root.querySelector('.level-btn.next');
    if (next) next.scrollIntoView({ block: 'center' });
  },

  startLevel(key, i) {
    UI.show(root => GAMES[key].play(root, i, result => {
      if (!result) return UI.show(Screens.levelMap, key);
      UI.show(Screens.reward, key, i, result);
    }));
  },

  reward(root, key, i, result) {
    const s = Store.get();
    const g = GAMES[key];
    if (result.win) {
      // First win (or a better score) pays the full stars; replaying an old level pays 1 star.
      const k = key + '-' + i;
      const firstTime = i >= (s.levels[key] || 0);
      const best = s.levelStars[k] || 0;
      const earned = firstTime ? result.stars : Math.max(1, result.stars - best);
      result.earned = earned;
      s.stars += earned;
      s.levels[key] = Math.max(s.levels[key] || 0, i + 1);
      s.levelStars[k] = Math.max(best, result.stars);
      Store.save();
      Rewards.add('wins');
      Sound.sfx.win();
    }
    const starsHtml = [0, 1, 2].map(n => `<span class="big-star ${n < result.stars ? 'on' : ''}" style="animation-delay:${0.3 + n * 0.3}s">★</span>`).join('');
    const canEgg = s.stars >= EGG_COST;
    const hasNext = i + 1 < g.LEVELS;
    root.appendChild(UI.el(`
      <div class="screen reward-screen">
        ${result.win ? `
          <h2>Well done!</h2>
          <div class="stars-row">${starsHtml}</div>
          <p class="earned">+${result.earned} ★</p>
          <div class="bob">${Critters.svg(Object.keys(s.critters).slice(-1)[0] || 'bunbun', { mood: 'laugh' })}</div>
          ${canEgg ? '<p class="note">You have enough ★ for an egg!</p>' : ''}
          <div class="col">
            ${hasNext ? '<button class="btn big pulse" data-go="next">Next level ▶</button>' : ''}
            ${canEgg ? '<button class="btn" data-go="eggs">🥚 Hatch an egg</button>' : ''}
            <button class="btn ghost" data-go="home">🏝 Island</button>
          </div>` : `
          <h2>So close!</h2>
          <div class="bob">${Critters.svg('mossy', { mood: 'happy' })}</div>
          <p>Let's try again. You can do it!</p>
          <div class="col">
            <button class="btn big pulse" data-go="retry">↻ Try again</button>
            <button class="btn ghost" data-go="home">🏝 Island</button>
          </div>`}
      </div>`));
    if (result.win) {
      setTimeout(() => Sound.sfx.star(), 400);
      setTimeout(() => Sound.sfx.clap(), 900);
      UI.confetti(root);
    }
    UI.bind(root, {
      next: () => Screens.startLevel(key, i + 1),
      retry: () => Screens.startLevel(key, i),
      eggs: () => UI.show(Screens.eggs),
      home: () => UI.show(Screens.island),
    });
  },

  eggs(root) {
    const s = Store.get();
    const can = s.stars >= EGG_COST;
    root.appendChild(UI.el(`
      <div class="screen egg-screen">
        <div class="topbar"><button class="btn round" data-go="back" aria-label="Back">←</button>${UI.starBar()}</div>
        <h2>Magic Egg</h2>
        <div class="egg-wrap"><div class="egg ${can ? 'wobble' : 'dim'}" id="egg"><div class="egg-spots"></div></div></div>
        <p>${can ? 'Get an egg for ' + EGG_COST + ' ★' : `You need ${EGG_COST} ★. Play games to earn more!`}</p>
        ${can ? `<button class="btn big pulse" data-go="buy">Get egg (${EGG_COST} ★)</button>`
              : '<button class="btn big" data-go="play">▶ Play a game</button>'}
      </div>`));
    UI.bind(root, {
      back: () => UI.show(Screens.island),
      play: () => UI.show(Screens.gameMenu),
      buy() {
        s.stars -= EGG_COST;
        Store.save();
        Sound.sfx.coin();
        UI.show(Screens.hatch);
      },
    });
  },

  hatch(root, golden = false) {
    const s = Store.get();
    const critter = Critters.rollHatch(s.critters, golden ? 3 : 0);
    let taps = 0;
    root.appendChild(UI.el(`
      <div class="screen egg-screen">
        <h2>Tap the egg!</h2>
        <div class="egg-wrap"><button class="egg wobble ${golden ? 'golden' : ''}" id="egg" aria-label="Egg"><div class="egg-spots"></div><div class="cracks" id="cracks"></div></button></div>
        <p id="tapmsg">Tap, tap, tap!</p>
      </div>`));
    const egg = root.querySelector('#egg');
    egg.addEventListener('click', () => {
      taps++;
      Sound.sfx.crack();
      egg.classList.remove('shake'); void egg.offsetWidth; egg.classList.add('shake');
      root.querySelector('#cracks').className = 'cracks c' + Math.min(taps, 3);
      if (taps >= 3) {
        egg.disabled = true;
        setTimeout(reveal, 350);
      }
    });

    function reveal() {
      const isNew = !s.critters[critter.id];
      if (isNew) s.critters[critter.id] = { count: 1 };
      else { s.critters[critter.id].count++; s.stars += 2; }
      s.eggsHatched++;
      Store.save();
      Rewards.add('eggs');
      Sound.sfx.whistle(true);
      setTimeout(() => { Sound.sfx.hatch(); Sound.sfx.cheer(); }, 300);
      root.innerHTML = '';
      root.appendChild(UI.el(`
        <div class="screen egg-screen reveal rarity-${critter.rarity}">
          <div class="rays"></div>
          <h2>${isNew ? 'A new friend!' : 'Hello again!'}</h2>
          <div class="hatched">${Critters.svg(critter.id, { mood: 'wow' })}</div>
          <h3>${critter.name}</h3>
          <p class="rarity-tag r${critter.rarity}">${Critters.RARITY_NAME[critter.rarity]}</p>
          ${isNew ? '' : '<p class="note">You already have this friend, so here are +2 ★ back!</p>'}
          <div class="col">
            <button class="btn big" data-go="home">🏝 Go to island</button>
            <button class="btn ghost" data-go="album">📖 Album</button>
          </div>
        </div>`));
      UI.confetti(root, 60);
      UI.bind(root, { home: () => UI.show(Screens.island), album: () => UI.show(Screens.album) });
    }
  },

  album(root) {
    const s = Store.get();
    const have = Critters.LIST.filter(c => s.critters[c.id]).length;
    const cards = Critters.LIST.map(c => {
      const got = !!s.critters[c.id];
      return `<button class="album-card ${got ? '' : 'locked'} r${c.rarity}" data-go="${got ? 'view' : 'locked'}" data-id="${c.id}">
        ${Critters.svg(c.id, { locked: !got })}
        <span>${got ? c.name : '???'}</span></button>`;
    }).join('');
    root.appendChild(UI.el(`
      <div class="screen menu-screen">
        <div class="topbar"><button class="btn round" data-go="back" aria-label="Back">←</button><h3>📖 Album ${have}/${Critters.LIST.length}</h3><span></span></div>
        <div class="album-grid">${cards}</div>
      </div>`));
    UI.bind(root, {
      back: () => UI.show(Screens.island),
      locked: () => UI.toast('Hatch eggs to find this friend!'),
      view(e, b) {
        const c = Critters.byId[b.dataset.id];
        Sound.sfx.squeak();
        UI.modal(`<div class="hatched small">${Critters.svg(c.id, { mood: 'wow' })}</div><h3>${c.name}</h3>
          <p class="rarity-tag r${c.rarity}">${Critters.RARITY_NAME[c.rarity]}</p>
          <button class="btn" data-go="close">OK</button>`);
      },
    });
  },

  stickers(root) {
    const s = Store.get();
    const stats = s.stats || {};
    const got = Rewards.STICKERS.filter(k => (s.stickers || {})[k.id]).length;
    const cards = Rewards.STICKERS.map(k => {
      const have = (s.stickers || {})[k.id];
      const now = Math.min(stats[k.stat] || 0, k.need);
      const prize = k.prize.hat ? Rewards.hatById[k.prize.hat].icon : `${k.prize.stars} ★`;
      return `<div class="sticker ${have ? 'got' : ''}">
        <div class="sticker-icon">${k.icon}</div><b>${k.name}</b>
        ${have ? '<small>✅</small>' : `<div class="mini-bar"><i style="width:${now / k.need * 100}%"></i></div><small>${now}/${k.need} · ${prize}</small>`}
      </div>`;
    }).join('');
    const hats = Rewards.HATS.map(h => `<span class="hat-chip ${(s.hats || []).includes(h.id) ? '' : 'locked'}">${(s.hats || []).includes(h.id) ? h.icon : '?'}</span>`).join('');
    root.appendChild(UI.el(`
      <div class="screen menu-screen sticker-screen">
        <div class="topbar"><button class="btn round" data-go="back" aria-label="Back">←</button><h3>🏅 Stickers ${got}/${Rewards.STICKERS.length}</h3><span></span></div>
        <div class="sticker-grid">${cards}</div>
        <h3>My hats</h3>
        <div class="hat-row">${hats}</div>
        <p class="note">Tap a critter on your island to dress it up!</p>
      </div>`));
    UI.bind(root, { back: () => UI.show(Screens.island) });
  },

  grownups(root) {
    const s = Store.get();
    const st = s.stats || {};
    const mins = ms => Math.round((ms || 0) / 60000);
    const levels = Object.values(s.levels).reduce((a, b) => a + b, 0);
    root.appendChild(UI.el(`
      <div class="screen menu-screen">
        <div class="topbar"><button class="btn round" data-go="back" aria-label="Back">←</button><h3>For grown-ups</h3><span></span></div>
        <div class="settings-list">
          <div class="setting">⏱ Played today <b>${mins(st.todayMs)} min</b></div>
          <div class="setting">📅 Days played <b>${st.days || 0}</b></div>
          <div class="setting">⏳ Total play time <b>${mins(st.totalMs)} min</b></div>
          <div class="setting">🎯 Levels finished <b>${levels} / ${Object.values(GAMES).reduce((a, g) => a + g.LEVELS, 0)}</b></div>
          <div class="setting">🐾 Critters found <b>${Object.keys(s.critters).length} / ${Critters.LIST.length}</b></div>
        </div>
        <div class="info-box">
          <b>About Critter Island</b>
          <p>Seven mini-games: ABC Balloons (letters and first words), Count &amp; Feed (counting, adding and taking away), Bubble Pop (planning), Memory Shells (memory), Color Sort (logic), Coloring (colors and creativity) and Star Catcher (hand-eye coordination). A friendly voice reads letters, numbers and colors aloud using the phone's offline voice.</p>
          <p>No ads. No in-app purchases. No accounts. Nothing about your child is collected or shared: progress is stored only on this device.</p>
          <p>The game works fully offline. When the device is online it only checks for a free game update (a plain file download, nothing is sent). You can turn this off in Settings.</p>
          <p>A friendly break reminder appears after 25 minutes of play (you can turn it off in Settings).</p>
          <p class="note">Game version ${Updater.WEB_VERSION} · ${(navigator.userAgent.match(/Chrome\/[0-9]+/) || [""])[0]}${Updater.lastLog().length ? '<br>Updates: ' + Updater.lastLog().slice(0, 2).join(' / ').replace(/[<>&]/g, '') : ''}${Oops.list().length ? `<br>Last problems:<br>${Oops.list().slice(0, 3).map(x => x.replace(/[<>&]/g, '')).join('<br>')}` : ''}</p>
        </div>
      </div>`));
    UI.bind(root, { back: () => UI.show(Screens.settings) });
  },

  settings(root) {
    const s = Store.get();
    const toggle = (k, label) => `<button class="setting" data-go="toggle" data-k="${k}">${label}<span class="switch ${s.settings[k] ? 'on' : ''}"></span></button>`;
    root.appendChild(UI.el(`
      <div class="screen menu-screen">
        <div class="topbar"><button class="btn round" data-go="back" aria-label="Back">←</button><h3>Settings</h3><span></span></div>
        <div class="settings-list">
          ${toggle('sound', '🔊 Sounds')}
          ${toggle('music', '🎵 Music')}
          ${toggle('voice', '🗣️ Talking voice (words, numbers, letters)')}
          ${toggle('vibrate', '📳 Vibration')}
          ${toggle('breakReminder', '⏰ Break reminder (25 min)')}
          ${toggle('updates', '🔄 Free game updates (when online)')}
          <button class="setting" data-go="grownups">👪 For grown-ups</button>
          <button class="setting" data-go="mode">👶 Player: <b>${s.mode === 'little' ? 'Little Explorer' : 'Island Hero'}</b></button>
          <button class="setting danger" data-go="reset">🗑 Start over</button>
        </div>
        <p class="note">Critter Island has no ads and no in-app purchases. It plays fully offline and only uses the internet
        to download free game updates. Progress is saved only on this device. No personal data is collected.</p>
      </div>`));
    UI.bind(root, {
      back: () => UI.show(Screens.island),
      toggle(e, b) {
        const k = b.dataset.k;
        s.settings[k] = !s.settings[k];
        Store.save();
        if (k === 'music') s.settings.music ? Sound.startMusic() : Sound.stopMusic();
        UI.show(Screens.settings);
      },
      mode: () => UI.show(Screens.mode),
      grownups: () => UI.show(Screens.grownups),
      reset() {
        UI.modal('<h2>Start over?</h2><p>All critters and stars will be removed.</p><div class="row"><button class="btn danger" data-go="yes">Yes, start over</button><button class="btn ghost" data-go="close">No</button></div>', {
          yes(close) { close(); Store.reset(); UI.show(Screens.title); },
        });
      },
    });
  },
};
