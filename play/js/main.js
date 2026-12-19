// Start the game.
(() => {
  Store.load();

  // Tablets: scale the whole game up so it fills the screen instead of a thin column.
  function fit() {
    const app = document.getElementById('app');
    const w = window.innerWidth, h = window.innerHeight;
    if (w >= 600) {
      const z = Math.min(w / 430, h / 860);
      app.style.zoom = z;
      app.style.height = h / z + 'px';
      app.style.maxWidth = Math.min(w / z, 560) + 'px';
    } else {
      app.style.zoom = '';
      app.style.height = '';
      app.style.maxWidth = '';
    }
  }
  fit();
  window.addEventListener('resize', fit);
  UI.show(Screens.title);
  Updater.start();

  // Everyone dances to the music: a little bounce on every beat, a bigger one on beat 1.
  Sound.onBeat(beat => {
    document.body.classList.remove('beat', 'beat1');
    void document.body.offsetWidth;
    document.body.classList.add(beat === 0 ? 'beat1' : 'beat');
  });

  // Android back button: close a popup, else go back one screen, else (island or title)
  // send the app to the background instead of closing it, so progress and music stay.
  const AppPlugin = window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()
    ? Capacitor.registerPlugin('App') : null;
  if (AppPlugin) {
    AppPlugin.addListener('backButton', () => {
      const modals = document.querySelectorAll('.modal-bg');
      if (modals.length) { modals[modals.length - 1].remove(); return; }
      const back = [...document.querySelectorAll('#app [data-go="back"]')].find(b => b.offsetParent !== null);
      if (back) { back.click(); return; }
      if (document.querySelector('.island-screen, .title-screen')) AppPlugin.minimizeApp();
    });
  }

  // Pause music when the app goes to the background.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) Sound.stopMusic();
    else if (document.querySelector('.title-screen') === null) Sound.startMusic();
  });

  // Friendly break reminder after 25 minutes of play (can be turned off in Settings).
  const BREAK_MS = 25 * 60 * 1000;
  let playedMs = 0;
  let last = Date.now();
  setInterval(() => {
    const now = Date.now();
    if (!document.hidden) { playedMs += now - last; Rewards.tickPlay(now - last); }
    last = now;
    if (playedMs >= BREAK_MS) {
      playedMs = 0;
      if (Store.get().settings.breakReminder) {
        UI.modal(`<div class="hatched small">${Critters.svg('cloudy', { mood: 'sleep' })}</div>
          <h2>Break time!</h2><p>You played a lot today. Rest your eyes, drink some water and stretch!</p>
          <button class="btn" data-go="close">OK</button>`);
      }
    }
  }, 5000);
})();
