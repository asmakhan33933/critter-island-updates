// Memory Shells: flip two shells, find the critter pairs.
const MemoryGame = (() => {
  const LEVELS = 30;

  function config(n, mode) {
    if (mode === 'little') return { pairs: Math.min(2 + Math.floor(n / 4), 8), peek: true };
    return { pairs: Math.min(3 + Math.floor(n / 3), 10), peek: n < 6 };
  }

  function play(root, levelIndex, onDone) {
    const s = Store.get();
    const cfg = config(levelIndex, s.mode);
    const ids = Critters.LIST.map(c => c.id).sort(() => Math.random() - 0.5).slice(0, cfg.pairs);
    const deck = [...ids, ...ids].sort(() => Math.random() - 0.5);
    const cols = deck.length <= 6 ? 3 : 4;
    let open = [];
    let found = 0;
    let flips = 0;
    let busy = false;

    root.appendChild(UI.el(`
      <div class="screen game-screen memory-bg">
        <div class="topbar">
          <button class="btn round" data-go="back" aria-label="Back">←</button>
          <div class="level-tag">Level ${levelIndex + 1}</div>
          <div class="moves">Tries <b id="flips">0</b></div>
        </div>
        <div class="goal">Find all ${cfg.pairs} pairs!</div>
        <div id="board" class="shell-board" style="grid-template-columns:repeat(${cols},1fr)">
          ${deck.map((id, i) => `<button class="shell" data-i="${i}" aria-label="Shell">
              <div class="shell-inner"><div class="shell-back"></div><div class="shell-front">${Critters.svg(id)}</div></div>
            </button>`).join('')}
        </div>
      </div>`));
    UI.bind(root, { back: () => onDone(null) });
    const cards = [...root.querySelectorAll('.shell')];

    // Show all cards for a moment at the start so younger players get a fair chance.
    if (cfg.peek) {
      busy = true;
      setTimeout(() => cards.forEach(c => c.classList.add('flip')), 200);
      setTimeout(() => { cards.forEach(c => c.classList.remove('flip')); busy = false; }, 200 + 1200 + cfg.pairs * 150);
    }

    // Hint: if one shell is open, point at its match; otherwise at any closed shell.
    const hint = UI.idleHint(root, () => {
      if (busy) return null;
      const closed = cards.filter(c => !c.classList.contains('flip'));
      if (open.length === 1) return closed.find(c => deck[c.dataset.i] === deck[open[0].dataset.i]) || null;
      return closed[0] || null;
    }, 7000, levelIndex === 0 ? 4000 : 7000);

    root.querySelector('#board').addEventListener('click', e => {
      const card = e.target.closest('.shell');
      if (!card || busy || card.classList.contains('flip')) return;
      Sound.sfx.tap();
      card.classList.add('flip');
      open.push(card);
      if (open.length < 2) return;

      flips++;
      root.querySelector('#flips').textContent = flips;
      const [a, b] = open;
      open = [];
      if (deck[a.dataset.i] === deck[b.dataset.i]) {
        found++;
        Rewards.add('pairs');
        Voice.say(`${Critters.byId[deck[a.dataset.i]].name}!`);
        setTimeout(() => { Sound.sfx.sparkle(); a.classList.add('matched'); b.classList.add('matched'); UI.burstOn(a, '#ff8fab', 10); UI.burstOn(b, '#ffd93d', 10); }, 250);
        if (found === cfg.pairs) {
          hint.stop();
          const extra = flips - cfg.pairs;
          const stars = s.mode === 'little' ? 2 : extra <= cfg.pairs * 0.6 ? 3 : extra <= cfg.pairs * 1.3 ? 2 : 1;
          setTimeout(() => onDone({ win: true, stars }), 900);
        }
      } else {
        busy = true;
        setTimeout(() => { a.classList.remove('flip'); b.classList.remove('flip'); busy = false; }, 800);
      }
    });
    return { cleanup: () => hint.stop() };
  }

  return { play, LEVELS, title: 'Memory Shells', icon: '🐚' };
})();
