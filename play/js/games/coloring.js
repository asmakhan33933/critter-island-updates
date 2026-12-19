// Critter Coloring: pick a color, tap a part of the picture to fill it. No wrong answers.
const ColoringGame = (() => {
  const PALETTE = ['#ff6b6b', '#ff9f1c', '#ffd93d', '#6bcb77', '#2ec4b6', '#4d96ff',
                   '#7b6cf6', '#c77dff', '#ff8fab', '#a0683a', '#9ca3af', '#ffffff'];
  const NAMES = ['red', 'orange', 'yellow', 'green', 'turquoise', 'blue', 'purple', 'violet', 'pink', 'brown', 'gray', 'eraser'];
  const LINE = '#3d3355';

  // Six simple scenes, drawn as outlines. Every shape with class "r" can be colored.
  const R = `fill="#fff" stroke="${LINE}" stroke-width="2.5" class="r"`;
  const SCENES = [
    // House with sun
    `<circle cx="82" cy="16" r="10" ${R}/><path d="M14 52 L50 22 L86 52 Z" ${R}/><rect x="20" y="52" width="60" height="38" ${R}/>
     <rect x="42" y="66" width="16" height="24" ${R}/><rect x="26" y="60" width="12" height="12" ${R}/><rect x="62" y="60" width="12" height="12" ${R}/>
     <rect x="0" y="90" width="100" height="10" ${R}/>`,
    // Flower pot
    `<circle cx="50" cy="30" r="9" ${R}/><circle cx="50" cy="14" r="9" ${R}/><circle cx="64" cy="24" r="9" ${R}/><circle cx="60" cy="40" r="9" ${R}/>
     <circle cx="40" cy="40" r="9" ${R}/><circle cx="36" cy="24" r="9" ${R}/><circle cx="50" cy="28" r="7" ${R}/>
     <path d="M48 50 h4 v22 h-4z" ${R}/><path d="M52 62 q14 -10 18 0 q-10 6 -18 0z" ${R}/><path d="M32 72 h36 l-6 24 h-24z" ${R}/>`,
    // Fish
    `<path d="M14 50 q30 -34 62 0 q-32 34 -62 0z" ${R}/><path d="M76 50 l18 -16 v32z" ${R}/><path d="M40 30 q10 -12 22 -2z" ${R}/>
     <circle cx="28" cy="46" r="5" ${R}/><path d="M44 36 q6 14 0 28" fill="none" stroke="${LINE}" stroke-width="2.5"/>
     <circle cx="14" cy="22" r="4" ${R}/><circle cx="22" cy="12" r="3" ${R}/>`,
    // Rocket
    `<path d="M50 6 q18 18 14 56 h-28 q-4 -38 14 -56z" ${R}/><circle cx="50" cy="34" r="8" ${R}/><path d="M36 50 l-12 16 h12z" ${R}/>
     <path d="M64 50 l12 16 h-12z" ${R}/><path d="M40 62 h20 l-4 10 h-12z" ${R}/><path d="M44 72 q6 22 12 0z" ${R}/>
     <circle cx="16" cy="20" r="3" ${R}/><circle cx="84" cy="86" r="3" ${R}/>`,
    // Car
    `<path d="M10 62 v-12 q2 -6 10 -6 h12 l10 -14 h24 l12 14 h6 q8 0 8 8 v10z" ${R}/><path d="M44 34 h10 v10 h-18z" ${R}/><path d="M58 34 h8 l8 10 h-16z" ${R}/>
     <circle cx="28" cy="64" r="9" ${R}/><circle cx="72" cy="64" r="9" ${R}/><circle cx="28" cy="64" r="3" ${R}/><circle cx="72" cy="64" r="3" ${R}/>
     <rect x="0" y="73" width="100" height="27" ${R}/>`,
    // Birthday cake
    `<rect x="18" y="56" width="64" height="34" ${R}/><path d="M18 56 q8 8 16 0 q8 8 16 0 q8 8 16 0 q8 8 16 0" ${R}/><rect x="28" y="38" width="44" height="18" ${R}/>
     <rect x="47" y="22" width="6" height="16" ${R}/><path d="M50 10 q6 8 0 12 q-6 -4 0 -12z" ${R}/><rect x="10" y="90" width="80" height="6" ${R}/>
     <circle cx="34" cy="74" r="4" ${R}/><circle cx="50" cy="76" r="4" ${R}/><circle cx="66" cy="74" r="4" ${R}/>`,
  ];

  const LEVELS = Critters.LIST.length + SCENES.length;

  // Pages alternate between critters and scenes.
  function pageSvg(n) {
    const sceneSlot = n % 5 === 4 ? Math.floor(n / 5) : -1;
    if (sceneSlot >= 0 && sceneSlot < SCENES.length) {
      return `<svg viewBox="0 0 100 100" class="color-svg">${SCENES[sceneSlot]}</svg>`;
    }
    const critterIndex = n - Math.min(SCENES.length, Math.floor((n + 1) / 5));
    const id = Critters.LIST[critterIndex % Critters.LIST.length].id;
    // Turn a critter drawing into a coloring page: every colored shape becomes white.
    const tmp = document.createElement('div');
    tmp.innerHTML = Critters.svg(id);
    const svg = tmp.querySelector('svg');
    svg.setAttribute('class', 'color-svg');
    svg.querySelectorAll('.deco').forEach(d => d.remove());
    svg.querySelectorAll('[fill]').forEach(shape => {
      const f = shape.getAttribute('fill').toLowerCase();
      const isLineOrEye = f === LINE || f === 'none' || f.startsWith('rgba') || shape.closest('.eyes') || shape.closest('defs')
        || shape.classList.contains('deco') || shape.tagName.toLowerCase() === 'stop';
      if (isLineOrEye || (f === '#fff' && Number(shape.getAttribute('r')) < 3)) return;
      shape.setAttribute('fill', '#fff');
      shape.removeAttribute('opacity');
      shape.setAttribute('stroke', LINE);
      if (!shape.getAttribute('stroke-width')) shape.setAttribute('stroke-width', '1.5');
      shape.classList.add('r');
    });
    return svg.outerHTML;
  }

  function play(root, levelIndex, onDone) {
    const s = Store.get();
    s.coloring = s.coloring || {};
    const saved = s.coloring[levelIndex] || {};
    let color = PALETTE[0];

    root.appendChild(UI.el(`
      <div class="screen game-screen coloring-bg">
        <div class="topbar">
          <button class="btn round" data-go="back" aria-label="Back">←</button>
          <div class="level-tag">Picture ${levelIndex + 1}</div>
          <button class="btn round done-btn" data-go="done" aria-label="Done">✓</button>
        </div>
        <div class="paper" id="paper">${pageSvg(levelIndex)}</div>
        <div class="palette">${PALETTE.map((c, i) => `<button class="swatch ${i === 0 ? 'on' : ''} ${c === '#ffffff' ? 'eraser' : ''}" data-c="${c}" style="--c:${c}" aria-label="Color"></button>`).join('')}</div>
      </div>`));

    const paper = root.querySelector('#paper');
    const regions = [...paper.querySelectorAll('.r')];
    regions.forEach((r, i) => { r.dataset.i = i; if (saved[i]) r.setAttribute('fill', saved[i]); });
    const filledCount = () => regions.filter(r => r.getAttribute('fill') !== '#fff' && r.getAttribute('fill') !== '#ffffff').length;
    const doneBtn = root.querySelector('.done-btn');
    const updateDone = () => doneBtn.classList.toggle('ready', filledCount() >= Math.ceil(regions.length * 0.6));
    updateDone();

    root.querySelector('.palette').addEventListener('click', e => {
      const sw = e.target.closest('.swatch');
      if (!sw) return;
      color = sw.dataset.c;
      root.querySelectorAll('.swatch').forEach(x => x.classList.toggle('on', x === sw));
      Voice.say(NAMES[PALETTE.indexOf(color)] || '');
      Sound.sfx.tap();
    });

    paper.addEventListener('click', e => {
      const r = e.target.closest('.r');
      if (!r) return;
      r.setAttribute('fill', color);
      r.classList.remove('filled'); void r.getBoundingClientRect(); r.classList.add('filled');
      saved[r.dataset.i] = color;
      s.coloring[levelIndex] = saved;
      Store.save();
      Sound.sfx.pop(1);
      UI.buzz(8);
      UI.burst(e.clientX, e.clientY, color, 6);
      updateDone();
    });

    UI.bind(root, {
      back: () => onDone(null),
      done() {
        const n = filledCount();
        if (n < Math.ceil(regions.length * 0.6)) {
          UI.toast('Color some more! 🖍️');
          return;
        }
        hint.stop();
        Rewards.add('pictures');
        onDone({ win: true, stars: n === regions.length ? 3 : 2 });
      },
    });

    // Hint: point at a white part of the picture.
    const hint = UI.idleHint(root, () => regions.find(r => r.getAttribute('fill') === '#fff') || doneBtn, 6000, levelIndex === 0 ? 1500 : 6000);
    return { cleanup: () => hint.stop() };
  }

  return { play, LEVELS, title: 'Coloring', icon: '🖍️' };
})();
