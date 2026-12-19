// Small helpers for screens, popups and effects.
const UI = (() => {
  const app = () => document.getElementById('app');

  function el(html) {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  let current = null;
  let shownOnce = false;

  // Fluffy clouds that part to reveal the new screen.
  function puffWipe() {
    const w = document.createElement('div');
    w.className = 'puff-wipe';
    const W = window.innerWidth, H = window.innerHeight;
    for (let i = 0; i < 14; i++) {
      const r = 90 + Math.random() * 90;
      const p = document.createElement('i');
      p.style.width = p.style.height = r * 2 + 'px';
      p.style.left = (i % 4) / 3 * W - r + (Math.random() * 40 - 20) + 'px';
      p.style.top = Math.floor(i / 4) / 3 * H - r + (Math.random() * 40 - 20) + 'px';
      p.style.animationDelay = Math.random() * 0.12 + 's';
      w.appendChild(p);
    }
    document.body.appendChild(w);
    setTimeout(() => w.remove(), 800);
  }
  function show(screenFn, ...args) {
    if (current && current.cleanup) current.cleanup();
    const root = app();
    root.innerHTML = '';
    document.querySelectorAll('.hint-hand, .spark').forEach(x => x.remove());
    current = screenFn(root, ...args) || {};
    // Each place on the island has its own nursery rhyme.
    const scr = root.querySelector('.screen');
    const SONG_FOR = [['title-screen', 'twinkle'], ['bubble-bg', 'bus'], ['memory-bg', 'lamb'], ['sort-bg', 'row'],
                      ['coloring-bg', 'twinkle'], ['catcher-bg', 'macdonald'], ['abc-bg', 'twinkle'], ['count-bg', 'bus']];
    const hit = scr && SONG_FOR.find(([cls]) => scr.classList.contains(cls));
    Sound.setSong(hit ? hit[1] : 'happy');
    if (shownOnce) puffWipe();
    shownOnce = true;
  }

  // Wire up every [data-go] button to call a handler.
  function bind(root, handlers) {
    root.querySelectorAll('[data-go]').forEach(b => {
      b.addEventListener('click', e => {
        Sound.sfx.tap();
        const fn = handlers[b.dataset.go];
        if (fn) fn(e, b);
      });
    });
  }

  let toastTimer;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add('hidden'), 1800);
  }

  function confetti(root = document.body, count = 40) {
    const colors = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#c77dff', '#ff9f1c'];
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'confetti';
      p.style.left = Math.random() * 100 + '%';
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = Math.random() * 0.5 + 's';
      p.style.animationDuration = 1.6 + Math.random() * 1.2 + 's';
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      root.appendChild(p);
      setTimeout(() => p.remove(), 3500);
    }
  }

  // Little burst of colorful sparkles at a point on the screen.
  function burst(x, y, color = '#ffd93d', count = 10) {
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'spark';
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const d = 40 + Math.random() * 40;
      p.style.left = x + 'px';
      p.style.top = y + 'px';
      p.style.background = i % 3 === 0 ? '#fff' : color;
      p.style.setProperty('--dx', Math.cos(a) * d + 'px');
      p.style.setProperty('--dy', Math.sin(a) * d + 'px');
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 650);
    }
  }

  function burstOn(elm, color, count) {
    const r = elm.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, color, count);
  }

  // Short phone vibration for "feel" (can be turned off in Settings).
  function buzz(ms = 15) {
    if (Store.get().settings.vibrate !== false && navigator.vibrate) {
      try { navigator.vibrate(ms); } catch (e) { /* not supported */ }
    }
  }

  // A pointing hand that shows the child what to tap, when they stop for a few seconds.
  // findTarget() returns the element to point at (or null). Call poke() on every tap.
  function idleHint(root, findTarget, delayMs = 5000, firstDelayMs = delayMs) {
    let timer = null;
    let hand = null;
    const hide = () => { if (hand) { hand.remove(); hand = null; } };
    const show = () => {
      hide();
      const t = findTarget();
      if (!t || !document.body.contains(t)) return;
      const r = t.getBoundingClientRect();
      hand = el('<div class="hint-hand">👆</div>');
      hand.style.left = r.left + r.width / 2 + 'px';
      hand.style.top = r.top + r.height / 2 + 'px';
      document.body.appendChild(hand);
    };
    const arm = ms => { clearTimeout(timer); timer = setTimeout(show, ms); };
    const onTap = () => { hide(); arm(delayMs); };
    root.addEventListener('pointerdown', onTap, true);
    arm(firstDelayMs);
    return {
      poke: onTap,
      showNow: show,
      stop() { clearTimeout(timer); hide(); root.removeEventListener('pointerdown', onTap, true); },
    };
  }

  function modal(html, handlers = {}) {
    const m = el(`<div class="modal-bg"><div class="modal">${html}</div></div>`);
    document.body.appendChild(m);
    const close = () => m.remove();
    bind(m, Object.assign({ close }, Object.fromEntries(
      Object.entries(handlers).map(([k, fn]) => [k, (e, b) => fn(close, e, b)])
    )));
    return close;
  }

  // A simple sum only grown-ups are likely to answer, so little kids
  // can't reset progress or change settings by accident.
  function parentGate(onPass) {
    const a = 3 + Math.floor(Math.random() * 7), b = 4 + Math.floor(Math.random() * 6);
    const answer = a + b;
    const opts = new Set([answer]);
    while (opts.size < 4) opts.add(answer + Math.floor(Math.random() * 9) - 4);
    const buttons = [...opts].sort(() => Math.random() - 0.5)
      .map(n => `<button class="btn small" data-go="pick" data-n="${n}">${n}</button>`).join('');
    modal(`<h2>Grown-ups only</h2><p>What is ${a} + ${b}?</p><div class="row">${buttons}</div>
           <button class="btn ghost" data-go="close">Cancel</button>`, {
      pick(close, e, btn) {
        close();
        if (Number(btn.dataset.n) === answer) onPass();
        else toast('Ask a grown-up to help!');
      },
    });
  }

  function starBar() {
    return `<div class="star-count"><span class="star-icon">★</span><span id="star-num">${Store.get().stars}</span></div>`;
  }

  return { el, show, bind, toast, confetti, burst, burstOn, buzz, idleHint, modal, parentGate, starBar };
})();
