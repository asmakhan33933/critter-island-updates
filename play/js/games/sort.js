// Color Sort Jars: move the top ball onto the same color (or into an empty jar)
// until every jar holds one color.
const SortGame = (() => {
  const COLORS = ['#ff3b4f', '#1f6fff', '#ffc400', '#1fbf4a', '#a03dff', '#ff7a00', '#ff4fa8'];
  const SYMBOLS = ['♥', '★', '●', '▲', '◆', '✿', '✚'];
  const LEVELS = 30;

  function config(n, mode) {
    if (mode === 'little') return { colors: Math.min(2 + Math.floor(n / 8), 5), cap: 3, empty: 2 };
    return { colors: Math.min(3 + Math.floor(n / 5), 7), cap: 4, empty: 2 };
  }

  const canMove = (jars, from, to, cap) => {
    const a = jars[from], b = jars[to];
    if (from === to || !a.length || b.length >= cap) return false;
    return !b.length || b[b.length - 1] === a[a.length - 1];
  };
  const solved = (jars, cap) => jars.every(j => !j.length || (j.length === cap && j.every(x => x === j[0])));

  // Depth-first search with a node limit. Returns the list of moves that solves the
  // puzzle, or null. Used to make sure every puzzle can be solved, and for the Hint button.
  function solve(start, cap) {
    const seen = new Set();
    let nodes = 0;
    const key = js => js.map(j => j.join(',')).sort().join('|');
    const path = [];
    function dfs(jars) {
      if (solved(jars, cap)) return true;
      if (++nodes > 30000) return false;
      const k = key(jars);
      if (seen.has(k)) return false;
      seen.add(k);
      // Try moves onto a matching ball first, then into empty jars: gives short, sensible plans.
      const moves = [];
      for (let f = 0; f < jars.length; f++) for (let t = 0; t < jars.length; t++) {
        if (!canMove(jars, f, t, cap)) continue;
        // Skip pointless moves: moving a single-color stack into an empty jar.
        if (!jars[t].length && jars[f].every(x => x === jars[f][0])) continue;
        moves.push([f, t, jars[t].length ? 0 : 1]);
      }
      moves.sort((a, b) => a[2] - b[2]);
      for (const [f, t] of moves) {
        const next = jars.map(j => j.slice());
        next[t].push(next[f].pop());
        path.push([f, t]);
        if (dfs(next)) return true;
        path.pop();
      }
      return false;
    }
    return dfs(start) ? path : null;
  }
  const solvable = (jars, cap) => solve(jars, cap) !== null;

  function deal(cfg) {
    for (let attempt = 0; attempt < 60; attempt++) {
      const balls = [];
      for (let c = 0; c < cfg.colors; c++) for (let i = 0; i < cfg.cap; i++) balls.push(c);
      balls.sort(() => Math.random() - 0.5);
      const jars = [];
      for (let c = 0; c < cfg.colors; c++) jars.push(balls.slice(c * cfg.cap, (c + 1) * cfg.cap));
      for (let e = 0; e < cfg.empty; e++) jars.push([]);
      if (!solved(jars, cfg.cap) && solvable(jars, cfg.cap)) return jars;
    }
    // Fallback that is always solvable: each jar has its colors mostly in place.
    const jars = [];
    for (let c = 0; c < cfg.colors; c++) jars.push(Array(cfg.cap).fill(c));
    for (let c = 0; c + 1 < cfg.colors; c += 2) { const t = jars[c][cfg.cap - 1]; jars[c][cfg.cap - 1] = jars[c + 1][cfg.cap - 1]; jars[c + 1][cfg.cap - 1] = t; }
    for (let e = 0; e < cfg.empty; e++) jars.push([]);
    return jars;
  }

  function play(root, levelIndex, onDone) {
    const s = Store.get();
    const cfg = config(levelIndex, s.mode);
    let jars = deal(cfg);
    const startJars = jars.map(j => j.slice());
    const history = [];
    let picked = null;
    let moves = 0;
    let done = false;
    let landed = -1;
    let plan = null;   // cached solution for the Hint, so hints follow one clear path

    root.appendChild(UI.el(`
      <div class="screen game-screen sort-bg">
        <div class="topbar">
          <button class="btn round" data-go="back" aria-label="Back">←</button>
          <div class="level-tag">Level ${levelIndex + 1}</div>
          <div class="moves">Moves <b id="mv">0</b></div>
        </div>
        <div class="goal">Put each color in its own jar!</div>
        <div id="jars" class="jars"></div>
        <div class="row">
          <button class="btn" data-go="hint">💡 Hint</button>
          <button class="btn ghost" data-go="undo">↶ Undo</button>
          <button class="btn ghost" data-go="restart">↻ Restart</button>
        </div>
      </div>`));
    const wrap = root.querySelector('#jars');

    function render() {
      wrap.innerHTML = jars.map((j, i) => `
        <button class="jar ${picked === i ? 'picked' : ''} ${j.length === cfg.cap && j.every(x => x === j[0]) ? 'full' : ''}" data-i="${i}" style="--cap:${cfg.cap}" aria-label="Jar">
          ${j.map((c, k) => `<span class="ball ${picked === i && k === j.length - 1 ? 'lift' : ''} ${landed === i && k === j.length - 1 ? 'landed' : ''}" style="--c:${COLORS[c]}"><i>${SYMBOLS[c]}</i></span>`).join('')}
        </button>`).join('');
      root.querySelector('#mv').textContent = moves;
      landed = -1;
    }

    // Point at the next good move: first the jar to pick from, then the jar to drop into.
    function nextHintTarget() {
      if (done) return null;
      if (!plan || !plan.length || !canMove(jars, plan[0][0], plan[0][1], cfg.cap)) plan = solve(jars, cfg.cap);
      if (!plan || !plan.length) return root.querySelector('[data-go=restart]');
      const [f, t] = plan[0];
      if (picked !== null && picked !== f) { picked = null; render(); }
      return wrap.children[picked === f ? t : f];
    }

    wrap.addEventListener('click', e => {
      const jar = e.target.closest('.jar');
      if (!jar || done) return;
      const i = +jar.dataset.i;
      if (picked === null) {
        if (!jars[i].length) return;
        picked = i;
        Sound.sfx.tap();
      } else if (picked === i) {
        picked = null;
      } else if (canMove(jars, picked, i, cfg.cap)) {
        history.push(jars.map(j => j.slice()));
        if (plan && plan.length && plan[0][0] === picked && plan[0][1] === i) plan.shift(); else plan = null;
        jars[i].push(jars[picked].pop());
        moves++;
        landed = i;
        UI.buzz(10);
        picked = null;
        const j = jars[i];
        if (j.length === cfg.cap && j.every(x => x === j[0])) { Sound.sfx.star(); Rewards.add('jars'); Voice.say(`All ${Voice.COLOR_NAMES[j[0]] || ''}!`); } else Sound.sfx.pop(2);
      } else {
        Sound.sfx.nope();
        picked = jars[i].length ? i : null;
      }
      render();
      const full = wrap.children[i];
      if (full && full.classList.contains('full') && jars[i].length === cfg.cap && picked === null) UI.burstOn(full, COLORS[jars[i][0]], 12);
      if (solved(jars, cfg.cap)) {
        done = true;
        hint.stop();
        const balls = cfg.colors * cfg.cap;
        const stars = s.mode === 'little' ? 2 : moves <= balls * 1.1 ? 3 : moves <= balls * 1.7 ? 2 : 1;
        setTimeout(() => onDone({ win: true, stars }), 700);
      }
    });

    UI.bind(root, {
      hint() { hint.poke(); setTimeout(() => hint.showNow(), 50); },
      back: () => onDone(null),
      undo() { if (history.length && !done) { plan = null; jars = history.pop(); moves++; picked = null; render(); } },
      restart() { if (!done) { plan = null; jars = startJars.map(j => j.slice()); history.length = 0; moves = 0; picked = null; render(); } },
    });
    render();
    const hint = UI.idleHint(root, nextHintTarget, 8000, levelIndex === 0 ? 1500 : 8000);
    return { cleanup: () => hint.stop() };
  }

  return { play, LEVELS, title: 'Color Sort', icon: '🫙' };
})();
