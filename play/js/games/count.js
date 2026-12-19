// Count & Feed: learn numbers by feeding a hungry friend.
// Little Explorer: "Give me 3 carrots!" (tap food, every bite is counted out loud) and "How many?".
// Island Hero: bigger numbers, adding and taking away with pictures.
const CountGame = (() => {
  const LEVELS = 30;
  const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  const FOOD_NAMES = { '🥕': 'carrots', '🥬': 'leaves', '🦴': 'bones', '🌽': 'corns', '🫐': 'berries', '🐟': 'fish', '🍯': 'honey pots',
    '🧀': 'cheeses', '🍇': 'grapes', '🍬': 'sweets', '🍒': 'cherries', '🍏': 'apples', '🍃': 'leaves', '🌼': 'flowers', '🍉': 'melons',
    '🧁': 'cupcakes', '🌶️': 'peppers', '🍦': 'ice creams', '🍪': 'cookies', '🦐': 'shrimps', '🎋': 'bamboos', '💎': 'gems', '🌸': 'flowers', '🍓': 'strawberries' };
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  // Each level is 3 rounds. Round kinds: give (feed N), howmany (count and pick), add, sub.
  function rounds(n, mode) {
    const out = [];
    for (let r = 0; r < 3; r++) {
      if (mode === 'little') {
        const max = n < 8 ? 5 : n < 18 ? 8 : 10;
        out.push({ kind: (n + r) % 3 === 2 && n >= 3 ? 'howmany' : 'give', target: rnd(n < 3 ? 1 : 2, max) });
      } else {
        const kinds = n < 6 ? ['give', 'howmany', 'howmany'] : n < 16 ? ['howmany', 'add', 'add'] : ['add', 'sub', 'howmany'];
        const max = n < 6 ? 10 : n < 16 ? 10 : 20;
        const kind = kinds[r];
        if (kind === 'add') { const a = rnd(1, Math.min(9, max / 2)), b = rnd(1, Math.min(9, max / 2)); out.push({ kind, a, b, target: a + b }); }
        else if (kind === 'sub') { const a = rnd(4, 12), b = rnd(1, a - 1); out.push({ kind, a, b, target: a - b }); }
        else out.push({ kind, target: rnd(kind === 'give' ? 3 : 4, max) });
      }
    }
    return out;
  }

  function play(root, levelIndex, onDone) {
    const s = Store.get();
    const owned = Object.keys(s.critters);
    const pool = owned.length ? owned : ['bunbun', 'kitkit', 'beany'];
    const plan = rounds(levelIndex, s.mode);
    let round = 0, mistakes = 0, busy = false;

    root.appendChild(UI.el(`
      <div class="screen game-screen count-bg">
        <div class="topbar">
          <button class="btn round" data-go="back" aria-label="Back">←</button>
          <div class="level-tag">Level ${levelIndex + 1}</div>
          <div class="moves"><span id="rdots"></span></div>
        </div>
        <div class="count-stage">
          <div class="say-bubble" id="ask"></div>
          <div class="card-critter count-critter" id="cc"></div>
          <div class="count-tally" id="tally"></div>
        </div>
        <div class="count-area" id="area"></div>
      </div>`));
    UI.bind(root, { back: () => { Voice.stop(); onDone(null); } });
    const ask = root.querySelector('#ask'), crit = root.querySelector('#cc'), area = root.querySelector('#area'), tally = root.querySelector('#tally');
    let hint = { stop() {}, poke() {} };

    const alive = () => document.body.contains(area);
    const dots = () => { if (!alive()) return; root.querySelector('#rdots').innerHTML = plan.map((_, i) => `<i class="rdot ${i < round ? 'on' : ''}"></i>`).join(''); };

    function startRound() {
      if (!alive()) return;
      busy = false;
      dots();
      const r = plan[round];
      const id = pool[Math.floor(Math.random() * pool.length)];
      const food = Critters.FAV[id] || '🍓';
      const name = FOOD_NAMES[food] || 'snacks';
      crit.dataset.id = id;
      crit.innerHTML = Critters.svg(id, { mood: 'happy' });
      tally.innerHTML = '';
      area.innerHTML = '';
      if (r.kind === 'give') {
        ask.innerHTML = `Give me <b class="big-num">${r.target}</b> ${food}`;
        Voice.say(`Give me ${WORDS[r.target]} ${r.target === 1 ? name.replace(/e?s$/, '') : name}!`);
        const plate = Math.max(r.target + 3, 6);
        area.innerHTML = `<div class="plate">${Array.from({ length: Math.min(plate, 12) }, () => `<button class="count-food">${food}</button>`).join('')}</div>`;
        let given = 0;
        area.querySelectorAll('.count-food').forEach(b => b.addEventListener('click', () => {
          if (busy || b.classList.contains('gone')) return;
          given++;
          b.classList.add('gone');
          Sound.sfx.chomp();
          Voice.say(WORDS[given], { rate: 1 });
          crit.innerHTML = Critters.svg(id, { mood: 'chew' });
          crit.classList.remove('nom'); void crit.offsetWidth; crit.classList.add('nom');
          tally.innerHTML += `<span class="tally-item">${food}<small>${given}</small></span>`;
          if (given === r.target) { busy = true; setTimeout(() => alive() && success(id, `Yum! ${WORDS[r.target]}!`), 650); }
        }));
      } else {
        let shown = r.target, q = 'How many?', sayQ = `How many ${name}?`;
        if (r.kind === 'add') { q = `<b>${r.a}</b> + <b>${r.b}</b> = ?`; sayQ = `${WORDS[r.a]} plus ${WORDS[r.b]}?`; }
        if (r.kind === 'sub') { q = `<b>${r.a}</b> − <b>${r.b}</b> = ?`; sayQ = `${WORDS[r.a]} take away ${WORDS[r.b]}?`; }
        ask.innerHTML = q;
        Voice.say(sayQ);
        let pics;
        if (r.kind === 'add') pics = `<div class="group">${food.repeat(r.a)}</div><span class="op">+</span><div class="group">${food.repeat(r.b)}</div>`;
        else if (r.kind === 'sub') pics = `<div class="group">${Array.from({ length: r.a }, (_, i) => `<span class="${i >= r.a - r.b ? 'crossed' : ''}">${food}</span>`).join('')}</div>`;
        else pics = `<div class="group">${food.repeat(shown)}</div>`;
        const opts = new Set([r.target]);
        while (opts.size < 3) { const o = r.target + rnd(-3, 3); if (o >= 0 && o <= 20) opts.add(o); }
        area.innerHTML = `<div class="count-pics">${pics}</div><div class="answers">${[...opts].sort(() => Math.random() - .5)
          .map(o => `<button class="btn answer" data-n="${o}">${o}</button>`).join('')}</div>`;
        // Tapping a picture counts it out loud, a little helper for counting.
        let tapCount = 0;
        area.querySelector('.count-pics').addEventListener('click', e => {
          const g = e.target.closest('.group'); if (!g) return;
          tapCount = tapCount % 20 + 1; Sound.sfx.tap(); Voice.say(WORDS[tapCount], { rate: 1.05 });
        });
        area.querySelectorAll('.answer').forEach(b => b.addEventListener('click', () => {
          if (busy) return;
          const n = Number(b.dataset.n);
          if (n === r.target) { busy = true; b.classList.add('right'); success(id, `Yes! ${WORDS[r.target]}!`); }
          else {
            mistakes++;
            Sound.sfx.nope(); UI.buzz(30);
            b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
            Voice.say('Try again!');
          }
        }));
      }
      hint.stop();
      hint = UI.idleHint(root, () => busy ? null : area.querySelector('.count-food:not(.gone)') || area.querySelector(`.answer[data-n="${plan[round].target}"]`), 8000, 8000);
    }

    function success(id, line) {
      Voice.say(line);
      crit.innerHTML = Critters.svg(id, { mood: 'love' });
      crit.classList.remove('yay'); void crit.offsetWidth; crit.classList.add('yay');
      Sound.sfx.sparkle();
      UI.burstOn(crit, '#ffd93d', 14);
      Rewards.add('counted');
      round++;
      dots();
      setTimeout(() => {
        if (!alive()) return;
        crit.classList.remove('yay');
        if (round < plan.length) startRound();
        else {
          hint.stop();
          const stars = s.mode === 'little' ? 3 : mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
          onDone({ win: true, stars });
        }
      }, 1500);
    }

    startRound();
    return { cleanup: () => { hint.stop(); Voice.stop(); } };
  }

  return { play, LEVELS, title: 'Count & Feed', icon: '🔢' };
})();
