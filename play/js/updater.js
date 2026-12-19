// Live updates (Capgo, self-hosted "manual mode").
// When the phone is online, the app quietly checks one small file for a newer game version,
// downloads it in the background and switches to it the next time the app is opened.
// Nothing about the child or the device is sent: it is a plain file download, and stats are off.
const Updater = (() => {
  const WEB_VERSION = '1.2.0'; // bumped by scripts/make-update.sh for every live update
  const UPDATE_URL = 'https://raw.githubusercontent.com/asmakhan33933/critter-island-updates/main/latest.json';

  const newer = (a, b) => {
    const x = a.split('.').map(Number), y = b.split('.').map(Number);
    for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); }
    return false;
  };

  const LOG = 'critter-island-update-log';
  function log(msg) {
    try {
      const l = JSON.parse(localStorage.getItem(LOG) || '[]');
      l.unshift(new Date().toISOString().slice(5, 16).replace('T', ' ') + ' ' + msg);
      localStorage.setItem(LOG, JSON.stringify(l.slice(0, 8)));
    } catch (e) { /* ignore */ }
  }
  const lastLog = () => { try { return JSON.parse(localStorage.getItem(LOG) || '[]'); } catch (e) { return []; } };

  async function start() {
    const C = window.Capacitor;
    if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
    let U;
    try { U = C.registerPlugin('CapacitorUpdater'); } catch (e) { log('no updater'); return; }
    U.notifyAppReady().catch(() => {});
    const s = Store.get();
    if (s.settings && s.settings.updates === false) return log('updates off');
    try {
      const res = await fetch(UPDATE_URL + '?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) return log('check failed ' + res.status);
      const latest = await res.json();
      if (!latest || !latest.version || !latest.url || !newer(latest.version, WEB_VERSION)) return log('up to date ' + WEB_VERSION);
      if (latest.minNative) {
        const b = await U.getBuiltinVersion().catch(() => ({ version: '0' }));
        if (newer(latest.minNative, (b && b.version) || '0')) return log('needs new app ' + latest.minNative);
      }
      log('downloading ' + latest.version);
      const bundle = await U.download({ url: latest.url, version: latest.version, checksum: latest.checksum });
      // Still on the first screen? Switch right now (a quick reload). Otherwise use it next time.
      if (document.querySelector('.title-screen')) { log('installing ' + latest.version); await U.set({ id: bundle.id }); }
      else { await U.next({ id: bundle.id }); log('ready next time ' + latest.version); }
    } catch (e) { log('error ' + (e && e.message ? e.message : e)); }
  }

  return { start, WEB_VERSION, lastLog };
})();
