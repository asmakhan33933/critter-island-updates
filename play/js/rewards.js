// Stickers (badges), hats for critters, the 7-day gift calendar and play-time tracking.
const Rewards = (() => {
  const HATS = [
    { id: 'bow', icon: '🎀' }, { id: 'cap', icon: '🧢' }, { id: 'tophat', icon: '🎩' }, { id: 'flower', icon: '🌸' },
    { id: 'shades', icon: '🕶️' }, { id: 'grad', icon: '🎓' }, { id: 'cherry', icon: '🍒' }, { id: 'butterfly', icon: '🦋' },
    { id: 'star', icon: '⭐' }, { id: 'crown', icon: '👑' },
  ];
  const hatById = Object.fromEntries(HATS.map(h => [h.id, h]));

  // Each sticker: which stat, how much, and the prize.
  const STICKERS = [
    { id: 'pop100',   icon: '🫧', name: 'Bubble Buddy',   stat: 'bubbles',  need: 100,  prize: { stars: 5 } },
    { id: 'pop1000',  icon: '💥', name: 'Pop Star',       stat: 'bubbles',  need: 1000, prize: { hat: 'cap' } },
    { id: 'rainbow',  icon: '🌈', name: 'Rainbow Maker',  stat: 'rainbows', need: 1,    prize: { stars: 5 } },
    { id: 'pairs20',  icon: '🐚', name: 'Shell Finder',   stat: 'pairs',    need: 20,   prize: { stars: 5 } },
    { id: 'pairs150', icon: '🧠', name: 'Super Memory',   stat: 'pairs',    need: 150,  prize: { hat: 'grad' } },
    { id: 'jars20',   icon: '🫙', name: 'Neat Sorter',    stat: 'jars',     need: 20,   prize: { stars: 5 } },
    { id: 'jars150',  icon: '🏆', name: 'Sort Champion',  stat: 'jars',     need: 150,  prize: { hat: 'tophat' } },
    { id: 'paint5',   icon: '🖍️', name: 'Little Artist',  stat: 'pictures', need: 5,    prize: { hat: 'flower' } },
    { id: 'paint20',  icon: '🎨', name: 'Big Artist',     stat: 'pictures', need: 20,   prize: { stars: 10 } },
    { id: 'catch50',  icon: '⭐', name: 'Star Catcher',   stat: 'caught',   need: 50,   prize: { stars: 5 } },
    { id: 'catch500', icon: '🌟', name: 'Sky Hero',       stat: 'caught',   need: 500,  prize: { hat: 'star' } },
    { id: 'egg1',     icon: '🥚', name: 'First Hatch',    stat: 'eggs',     need: 1,    prize: { hat: 'bow' } },
    { id: 'egg10',    icon: '🐣', name: 'Egg Expert',     stat: 'eggs',     need: 10,   prize: { stars: 10 } },
    { id: 'fed10',    icon: '🍓', name: 'Snack Time',     stat: 'fed',      need: 10,   prize: { hat: 'cherry' } },
    { id: 'all24',    icon: '📖', name: 'Collector',      stat: 'friends',  need: 24,   prize: { hat: 'crown' } },
    { id: 'win25',    icon: '🎉', name: 'Level Up',       stat: 'wins',     need: 25,   prize: { hat: 'shades' } },
    { id: 'win100',   icon: '🚀', name: 'Unstoppable',    stat: 'wins',     need: 100,  prize: { stars: 20 } },
    { id: 'abc26',    icon: '🔤', name: 'Letter Explorer', stat: 'letters', need: 60,   prize: { stars: 10 } },
    { id: 'count30',  icon: '🔢', name: 'Number Buddy',   stat: 'counted',  need: 30,   prize: { stars: 10 } },
    { id: 'days7',    icon: '📅', name: 'Island Week',    stat: 'days',     need: 7,    prize: { hat: 'butterfly' } },
  ];

  // 7-day gift calendar. Missing a day never resets progress: the next visit simply gives the next gift.
  const CALENDAR = [
    { icon: '🥚', label: 'Egg', egg: true },
    { icon: '★', label: '5 ★', stars: 5 },
    { icon: '🎀', label: 'Hat', hat: 'bow', starsIfOwned: 5 },
    { icon: '★', label: '10 ★', stars: 10 },
    { icon: '🥚', label: 'Egg', egg: true },
    { icon: '★', label: '15 ★', stars: 15 },
    { icon: '🌟', label: 'Golden egg', egg: true, golden: true },
  ];

  const st = () => {
    const s = Store.get();
    s.stats = s.stats || {};
    s.stickers = s.stickers || {};
    s.hats = s.hats || [];
    return s;
  };

  function give(prize) {
    const s = st();
    if (prize.hat && !s.hats.includes(prize.hat)) { s.hats.push(prize.hat); return `${hatById[prize.hat].icon} new hat`; }
    const stars = prize.stars || prize.starsIfOwned || 5;
    s.stars += stars;
    return `+${stars} ★`;
  }

  // Add to a stat and award any stickers it unlocks.
  function add(stat, n = 1) {
    const s = st();
    s.stats[stat] = (s.stats[stat] || 0) + n;
    if (stat !== 'friends') s.stats.friends = Object.keys(s.critters).length;
    const fresh = STICKERS.filter(k => !s.stickers[k.id] && (s.stats[k.stat] || 0) >= k.need);
    fresh.forEach(k => {
      s.stickers[k.id] = true;
      const what = give(k.prize);
      setTimeout(() => {
        Sound.sfx.star();
        UI.toast(`${k.icon} New sticker! ${what}`);
      }, 600);
    });
    Store.save();
  }

  // ---- Play time (for the grown-ups page) ----
  function tickPlay(ms) {
    const s = st();
    const today = new Date().toDateString();
    if (s.stats.playDay !== today) {
      s.stats.playDay = today;
      s.stats.todayMs = 0;
      s.stats.days = (s.stats.days || 0) + 1;
      add('days', 0);
    }
    s.stats.todayMs = (s.stats.todayMs || 0) + ms;
    s.stats.totalMs = (s.stats.totalMs || 0) + ms;
    Store.save();
  }

  // ---- 7-day calendar ----
  function calendarDue() {
    const s = st();
    return s.lastGiftDay !== new Date().toDateString();
  }

  function showCalendar(onEgg) {
    const s = st();
    const step = (s.giftStep || 0) % 7;
    const cells = CALENDAR.map((c, i) => `
      <div class="cal-day ${i < step ? 'got' : ''} ${i === step ? 'today' : ''}">
        <small>Day ${i + 1}</small><span>${i < step ? '✅' : c.icon}</span><small>${c.label}</small>
      </div>`).join('');
    UI.modal(`<h2>Daily gift!</h2><div class="calendar">${cells}</div>
      <button class="btn big pulse" data-go="claim">Open today's gift!</button>`, {
      claim(close) {
        close();
        const gift = CALENDAR[step];
        s.lastGiftDay = new Date().toDateString();
        s.giftStep = step + 1;
        Store.save();
        if (gift.egg) return onEgg(!!gift.golden);
        const what = give(gift);
        Sound.sfx.coin();
        UI.confetti(document.body, 30);
        UI.toast(`🎁 ${what}`);
        UI.show(Screens.island);
      },
    });
  }

  return { HATS, hatById, STICKERS, add, tickPlay, calendarDue, showCalendar };
})();
