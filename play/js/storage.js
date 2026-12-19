// Saves progress only on this device (localStorage). Nothing is ever sent anywhere.
const Store = (() => {
  const KEY = 'critter-island-save-v1';

  const fresh = () => ({
    mode: null,            // 'little' | 'hero'
    stars: 3,              // currency, a small gift to start with
    critters: {},          // id -> { count, love (0-10), fedDay, fedToday }
    levels: {},            // highest level cleared per game
    decor: [],             // [{ id, x, y }] placed on the island, in % of the island view
    levelStars: {},        // 'bubble-3' -> best stars (hero mode)
    settings: { sound: true, music: true, vibrate: true, breakReminder: true, updates: true, voice: true },
    lastGiftDay: null,
    eggsHatched: 0,
    seenTips: {},          // game -> true once the how-to-play card was shown
  });

  let data = fresh();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const saved = JSON.parse(raw); data = Object.assign(fresh(), saved); data.settings = Object.assign(fresh().settings, saved.settings); }
    } catch (e) { data = fresh(); }
    return data;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* storage full or blocked */ }
  }

  function reset() { data = fresh(); save(); }

  return { load, save, reset, get: () => data };
})();
