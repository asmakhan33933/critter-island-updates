// Bubble Pop Match: tap a group of 2+ touching bubbles of the same color to pop them.
// Pop 7 or more at once to make a Rainbow Bubble, which pops every bubble of one color.
// In later Island Hero levels some bubbles are frozen: pop bubbles next to them to melt the ice.
const BubbleGame = (() => {
  const COLORS = ['#ff3b4f', '#1f6fff', '#ffc400', '#1fbf4a', '#a03dff', '#ff7a00'];
  const COLOR_NAMES = ['red', 'blue', 'yellow', 'green', 'purple', 'orange'];
  // A shape on each color, so children who can't tell some colors apart can still play.
  const SYMBOLS = ['♥', '★', '●', '▲', '◆', '✿'];
  const COLS = 6, ROWS = 8;
  const LEVELS = 30;
  const RAINBOW = -1;
  const RAINBOW_AT = 7;

  function config(n, mode) {
    if (mode === 'little') {
      return { colors: Math.min(3 + Math.floor(n / 10), 4), target: 20 + n * 2, moves: null, colorGoal: null, ice: 0 };
    }
    const goalLevel = n >= 9 && n % 2 === 1;
    // "Pop this color" levels use one color fewer, so the goal color shows up more often.
    const colors = Math.min(3 + Math.floor(n / 6), goalLevel ? 5 : 6);
    const colorGoal = goalLevel ? n % colors : null;
    const target = colorGoal !== null ? 8 + Math.floor(n * 0.45) : 24 + n;
    const moves = 15 + Math.floor(n / 3);
    const ice = n >= 14 ? Math.min(3 + Math.floor((n - 14) / 3), 6) : 0;
    return { colors, target, moves, colorGoal, ice };
  }

  function play(root, levelIndex, onDone) {
    const s = Store.get();
    const cfg = config(levelIndex, s.mode);
    const grid = [];
    let popped = 0;
    let movesLeft = cfg.moves;
    let busy = false;
    let finished = false;

    const newCell = () => ({ c: Math.floor(Math.random() * cfg.colors), ice: false, fall: 0 });
    for (let r = 0; r < ROWS; r++) { grid.push([]); for (let c = 0; c < COLS; c++) grid[r].push(newCell()); }
    for (let i = 0; i < cfg.ice; i++) grid[2 + Math.floor(Math.random() * (ROWS - 2))][Math.floor(Math.random() * COLS)].ice = true;

    const goalText = cfg.colorGoal !== null
      ? `Pop ${cfg.target} <span class="dot" style="background:${COLORS[cfg.colorGoal]}">${SYMBOLS[cfg.colorGoal]}</span>`
      : `Pop ${cfg.target} bubbles`;

    root.appendChild(UI.el(`
      <div class="screen game-screen bubble-bg">
        <div class="topbar">
          <button class="btn round" data-go="back" aria-label="Back">←</button>
          <div class="level-tag">Level ${levelIndex + 1}</div>
          ${cfg.moves ? `<div class="moves">Moves <b id="moves">${movesLeft}</b></div>` : '<div class="moves">😊</div>'}
        </div>
        <div class="goal">${goalText}</div>
        <div class="progress"><div id="prog" class="progress-fill"></div></div>
        <div id="board" class="board" style="grid-template-columns:repeat(${COLS},1fr)"></div>
        <div class="legend">${cfg.ice ? '🧊 Pop next to ice to melt it · ' : ''}🌈 Pop ${RAINBOW_AT}+ for a rainbow!</div>
      </div>`));

    const board = root.querySelector('#board');
    UI.bind(root, { back: () => onDone(null) });

    function render() {
      board.innerHTML = '';
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const cell = grid[r][c];
          const b = document.createElement('button');
          const rainbow = cell.c === RAINBOW;
          b.className = 'bubble' + (rainbow ? ' rainbow' : '') + (cell.ice ? ' ice' : '') + (cell.fall ? ' fall' : '');
          if (!rainbow) b.style.setProperty('--c', COLORS[cell.c]);
          b.style.setProperty('--fall', cell.fall);
          b.dataset.r = r; b.dataset.c = c;
          b.innerHTML = rainbow ? '<span class="sym">🌈</span>' : `<span class="sym">${SYMBOLS[cell.c]}</span>`;
          b.setAttribute('aria-label', rainbow ? 'rainbow bubble' : COLOR_NAMES[cell.c] + ' bubble');
          board.appendChild(b);
          cell.fall = 0;
        }
      }
    }

    function groupAt(r, c) {
      const color = grid[r][c].c;
      const seen = new Set([r + ',' + c]);
      const stack = [[r, c]];
      while (stack.length) {
        const [y, x] = stack.pop();
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dy, dx]) => {
          const ny = y + dy, nx = x + dx, k = ny + ',' + nx;
          if (ny >= 0 && ny < ROWS && nx >= 0 && nx < COLS && !seen.has(k) && !grid[ny][nx].ice && grid[ny][nx].c === color) {
            seen.add(k); stack.push([ny, nx]);
          }
        });
      }
      return [...seen].map(k => k.split(',').map(Number));
    }

    // Largest group on the board, used for the hint hand.
    function bestGroup() {
      let best = null;
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const cell = grid[r][c];
        if (cell.ice) continue;
        if (cell.c === RAINBOW) return [[r, c]];
        const g = groupAt(r, c);
        if (g.length >= 2 && (!best || g.length > best.length)) best = g;
      }
      return best;
    }

    function updateHud() {
      document.getElementById('prog').style.width = Math.min(100, popped / cfg.target * 100) + '%';
      const m = document.getElementById('moves');
      if (m) m.textContent = movesLeft;
    }

    function mostCommonColor() {
      const count = {};
      grid.forEach(row => row.forEach(cell => { if (cell.c !== RAINBOW && !cell.ice) count[cell.c] = (count[cell.c] || 0) + 1; }));
      if (cfg.colorGoal !== null && count[cfg.colorGoal]) return cfg.colorGoal;
      return +Object.keys(count).sort((a, b) => count[b] - count[a])[0];
    }

    function anyMove() {
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const a = grid[r][c];
        if (a.ice) continue;
        if (a.c === RAINBOW) return true;
        const right = c + 1 < COLS && grid[r][c + 1], down = r + 1 < ROWS && grid[r + 1][c];
        if ((right && !right.ice && right.c === a.c) || (down && !down.ice && down.c === a.c)) return true;
      }
      return false;
    }

    board.addEventListener('click', e => {
      const b = e.target.closest('.bubble');
      if (!b || busy || finished) return;
      const r = +b.dataset.r, c = +b.dataset.c;
      const tapped = grid[r][c];
      if (tapped.ice) {
        Sound.sfx.nope();
        b.classList.add('wiggle');
        setTimeout(() => b.classList.remove('wiggle'), 400);
        return;
      }

      let group;
      let makeRainbow = false;
      if (tapped.c === RAINBOW) {
        const color = mostCommonColor();
        group = [[r, c]];
        for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
          if (grid[y][x].c === color && !grid[y][x].ice) group.push([y, x]);
        }
        Sound.sfx.hatch();
        UI.toast('🌈 RAINBOW! 🌈');
        UI.buzz(60);
      } else {
        group = groupAt(r, c);
        if (group.length < 2) {
          Sound.sfx.nope();
          b.classList.add('wiggle');
          setTimeout(() => b.classList.remove('wiggle'), 400);
          return;
        }
        makeRainbow = group.length >= RAINBOW_AT;
        Sound.sfx.pop(group.length);
        // Learning: count the popped bubbles and name the color ("Four blue!").
        if (group.length >= 3) Voice.say(`${Voice.NUM[group.length] || group.length} ${Voice.COLOR_NAMES[grid[r][c].c] || ''}!`, { rate: 1.05 });
        UI.buzz(group.length >= 5 ? 35 : 15);
        if (makeRainbow) UI.toast('AMAZING! 🌈');
        else if (group.length >= 5) UI.toast('Great combo!');
      }
      busy = true;
      Rewards.add('bubbles', group.length);
      if (makeRainbow) Rewards.add('rainbows');

      group.forEach(([y, x], k) => {
        const cellEl = board.children[y * COLS + x];
        cellEl.classList.add('popping');
        if (k < 10) UI.burstOn(cellEl, grid[y][x].c === RAINBOW ? '#ffffff' : COLORS[grid[y][x].c], 6);
      });
      if (group.length >= 8) { board.classList.remove('shake-board'); void board.offsetWidth; board.classList.add('shake-board'); }

      // Big groups count extra, so planning ahead is rewarded.
      const counted = group.filter(([y, x]) => cfg.colorGoal === null || grid[y][x].c === cfg.colorGoal).length;
      const bonus = group.length >= 5 ? group.length - 4 : 0;
      popped += counted + (counted ? bonus : 0);
      if (movesLeft !== null) movesLeft--;

      setTimeout(() => {
        if (!document.body.contains(board)) return;   // player left the level
        // Melt ice next to anything that popped.
        const melted = new Set();
        group.forEach(([y, x]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dy, dx]) => {
          const ny = y + dy, nx = x + dx;
          if (ny >= 0 && ny < ROWS && nx >= 0 && nx < COLS && grid[ny][nx].ice) melted.add(ny + ',' + nx);
        }));
        melted.forEach(k => { const [y, x] = k.split(',').map(Number); grid[y][x].ice = false; });
        if (melted.size) Sound.sfx.sparkle();

        group.forEach(([y, x]) => { grid[y][x] = null; });
        if (makeRainbow) grid[r][c] = { c: RAINBOW, ice: false, fall: 0 };

        // Gravity: bubbles fall down, new ones drop in from the top.
        for (let x = 0; x < COLS; x++) {
          let write = ROWS - 1;
          for (let y = ROWS - 1; y >= 0; y--) {
            if (grid[y][x]) {
              const cell = grid[y][x];
              cell.fall = write - y;
              grid[y][x] = null;
              grid[write][x] = cell;
              write--;
            }
          }
          const fresh = write + 1;
          for (let y = write; y >= 0; y--) { const cell = newCell(); cell.fall = fresh; grid[y][x] = cell; }
        }
        if (!anyMove()) {
          grid.forEach(row => row.forEach(cell => { if (cell.c !== RAINBOW) cell.c = Math.floor(Math.random() * cfg.colors); cell.fall = 0; }));
          UI.toast('Shuffle!');
        }
        render();
        updateHud();
        busy = false;
        checkEnd();
      }, 260);
    });

    function checkEnd() {
      if (popped >= cfg.target) {
        finished = true;
        hint.stop();
        let stars = 2;
        if (cfg.moves) {
          const left = movesLeft / cfg.moves;
          stars = left >= 0.35 ? 3 : left >= 0.12 ? 2 : 1;
        }
        setTimeout(() => onDone({ win: true, stars }), 400);
      } else if (movesLeft === 0) {
        finished = true;
        hint.stop();
        setTimeout(() => onDone({ win: false, stars: 0 }), 400);
      }
    }

    render();
    updateHud();
    const hint = UI.idleHint(root, () => {
      if (busy || finished) return null;
      const g = bestGroup();
      return g ? board.children[g[0][0] * COLS + g[0][1]] : null;
    }, 5000, levelIndex === 0 ? 1200 : 5000);
    return { cleanup: () => hint.stop() };
  }

  return { play, LEVELS, title: 'Bubble Pop', icon: '🫧' };
})();
