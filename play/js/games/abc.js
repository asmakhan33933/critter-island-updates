// ABC Balloons: learn letters. Each level is a letter ("A is for Apple!").
// Pop the balloons that show that letter; the voice says the letter on every pop.
const AbcGame = (() => {
  const WORDS = [['A', 'Apple', '🍎'], ['B', 'Bear', '🐻'], ['C', 'Cat', '🐱'], ['D', 'Dog', '🐶'], ['E', 'Egg', '🥚'], ['F', 'Fish', '🐟'],
    ['G', 'Grapes', '🍇'], ['H', 'Hat', '🎩'], ['I', 'Ice cream', '🍦'], ['J', 'Juice', '🧃'], ['K', 'Kite', '🪁'], ['L', 'Lion', '🦁'],
    ['M', 'Moon', '🌙'], ['N', 'Nest', '🪺'], ['O', 'Orange', '🍊'], ['P', 'Pig', '🐷'], ['Q', 'Queen', '👸'], ['R', 'Rainbow', '🌈'],
    ['S', 'Sun', '☀️'], ['T', 'Tree', '🌳'], ['U', 'Umbrella', '☂️'], ['V', 'Van', '🚐'], ['W', 'Whale', '🐳'], ['X', 'Fox', '🦊'],
    ['Y', 'Yo-yo', '🪀'], ['Z', 'Zebra', '🦓']];
  const LEVELS = 30; // A-Z, then 4 mixed review levels
  const COLORS = ['#ff3b4f', '#1f6fff', '#ffc400', '#1fbf4a', '#a03dff', '#ff7a00', '#ff4fa3', '#00b8c4'];
  const line = w => w[0] === 'X' ? 'Fox ends with X!' : `${w[0]} is for ${w[1]}!`;

  function play(root, levelIndex, onDone) {
    const s = Store.get();
    const hero = s.mode === 'hero';
    const review = levelIndex >= 26;
    const need = hero ? 8 : 5;
    let target = WORDS[review ? Math.floor(Math.random() * 26) : levelIndex];
    let got = 0, mistakes = 0, running = true, spawnT = null;

    root.appendChild(UI.el(`
      <div class="screen game-screen abc-bg">
        <div class="topbar">
          <button class="btn round" data-go="back" aria-label="Back">←</button>
          <div class="level-tag">${review ? 'Review' : 'Letter'} ${levelIndex + 1}</div>
          <div class="moves"><b id="got">0</b> / ${need}</div>
        </div>
        <button class="letter-card" id="card"></button>
        <div class="sky-area" id="sky"></div>
      </div>`));
    const sky = root.querySelector('#sky'), card = root.querySelector('#card');
    const stop = () => { running = false; clearTimeout(spawnT); Voice.stop(); };
    UI.bind(root, { back: () => { stop(); onDone(null); } });

    function showCard(announce = true) {
      if (!document.body.contains(card)) return;
      card.innerHTML = `<span class="big-letter">${target[0]}<small>${target[0].toLowerCase()}</small></span><span class="word-pic">${target[2]}</span><span class="word">${target[1]}</span>`;
      card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
      if (announce) Voice.say(line(target));
    }
    card.addEventListener('click', () => { Sound.sfx.boing(); showCard(); });

    function spawn() {
      if (!running) return;
      const isTarget = Math.random() < 0.45;
      let letter = target[0];
      if (!isTarget) { do { letter = WORDS[Math.floor(Math.random() * 26)][0]; } while (letter === target[0]); }
      // Island Hero also mixes in small letters: "a" counts as "A".
      const shown = hero && Math.random() < 0.5 ? letter.toLowerCase() : letter;
      const b = UI.el(`<button class="balloon" style="--c:${COLORS[Math.floor(Math.random() * COLORS.length)]};left:${8 + Math.random() * 74}%;animation-duration:${(hero ? 5 : 7) + Math.random() * 2}s">
        <span>${shown}</span><i class="string"></i></button>`);
      b.dataset.l = letter;
      b.addEventListener('animationend', () => b.remove());
      b.addEventListener('pointerdown', () => tap(b));
      sky.appendChild(b);
      spawnT = setTimeout(spawn, hero ? 650 : 900);
    }

    function spawnBurst() {
      [0, 1].forEach(k => {
        const b = UI.el(`<button class="balloon" style="--c:${COLORS[(k * 3 + 1) % COLORS.length]};left:${20 + k * 45}%;animation-duration:${hero ? 5 : 7}s"><span>${target[0]}</span><i class="string"></i></button>`);
        b.dataset.l = target[0];
        b.addEventListener('animationend', () => b.remove());
        b.addEventListener('pointerdown', () => tap(b));
        sky.appendChild(b);
      });
    }

    function tap(b) {
      if (!running || b.classList.contains('popped')) return;
      if (b.dataset.l === target[0]) {
        b.classList.add('popped');
        Sound.sfx.pop(got);
        UI.buzz(12);
        const r = b.getBoundingClientRect();
        UI.burst(r.left + r.width / 2, r.top + r.height / 3, getComputedStyle(b).getPropertyValue('--c'), 12);
        Voice.say(target[0], { rate: 1 });
        setTimeout(() => b.remove(), 250);
        got++;
        Rewards.add('letters');
        root.querySelector('#got').textContent = got;
        if (got >= need) return finish();
        if (review) { target = WORDS[Math.floor(Math.random() * 26)]; setTimeout(() => running && showCard(), 500); }
      } else {
        mistakes++;
        Sound.sfx.nope();
        b.classList.remove('wobble'); void b.offsetWidth; b.classList.add('wobble');
        if (!hero) Voice.say(`That is ${b.dataset.l}. Find ${target[0]}!`);
      }
    }

    function finish() {
      stop();
      sky.querySelectorAll('.balloon').forEach(x => x.classList.add('fly-away'));
      Voice.say(review ? 'Super! You know your letters!' : `Yay! ${line(target)}`);
      card.classList.add('win');
      UI.confetti(document.body, 40);
      const stars = !hero ? 3 : mistakes === 0 ? 3 : mistakes <= 3 ? 2 : 1;
      setTimeout(() => document.body.contains(card) && onDone({ win: true, stars }), 1800);
    }

    showCard();
    // Start with a few balloons already on their way up so the sky is never empty.
    spawnT = setTimeout(() => { spawn(); setTimeout(() => running && spawnBurst(), 300); }, 900);
    const hint = UI.idleHint(root, () => [...sky.querySelectorAll('.balloon:not(.popped)')].find(x => x.dataset.l === target[0]) || null, 6000, 6000);
    return { cleanup: () => { stop(); hint.stop(); } };
  }

  return { play, LEVELS, title: 'ABC Balloons', icon: '🔤' };
})();
