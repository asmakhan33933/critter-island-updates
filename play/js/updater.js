// Live updates (Capgo, self-hosted "manual mode").
// When the phone is online, the app quietly checks one small file for a newer game version,
// downloads it in the background and switches to it the next time the app is opened.
// Nothing about the child or the device is sent: it is a plain file download, and stats are off.
const Updater = (() => {
  const WEB_VERSION = '1.1.1'; // bumped by scripts/make-update.sh for every live update
  const UPDATE_URL = 'https://raw.githubusercontent.com/asmakhan33933/critter-island-updates/main/latest.json';

  const newer = (a, b) => {
    const x = a.split('.').map(Number), y = b.split('.').map(Number);
    for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); }
    return false;
  };

  async function start() {
    const C = window.Capacitor;
    if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
    const U = C.registerPlugin('CapacitorUpdater');
    try { await U.notifyAppReady(); } catch (e) { return; }
    const s = Store.get();
    if (s.settings && s.settings.updates === false) return;
    if (!navigator.onLine) return;
    try {
      const res = await fetch(UPDATE_URL + '?t=' + Date.now(), { cache: 'no-store' });
      if (!res.ok) return;
      const latest = await res.json();
      if (!latest || !latest.version || !latest.url || !newer(latest.version, WEB_VERSION)) return;
      if (latest.minNative && newer(latest.minNative, (await U.getBuiltinVersion().catch(() => ({ version: '0' }))).version || '0')) return;
      const bundle = await U.download({ url: latest.url, version: latest.version, checksum: latest.checksum });
      await U.next({ id: bundle.id }); // used the next time the game is opened
    } catch (e) { /* offline or server down: just play the current version */ }
  }

  return { start, WEB_VERSION };
})();
