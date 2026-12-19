// A friendly voice that reads words aloud ("A is for Apple!", "Three!", "Red!").
// Uses the phone's own offline text-to-speech, so nothing goes on the internet.
const Voice = (() => {
  let tts = null;
  const C = window.Capacitor;
  try {
    if (C && C.isNativePlatform && C.isNativePlatform()) tts = (C.Plugins && C.Plugins.TextToSpeech) || C.registerPlugin('TextToSpeech');
  } catch (e) { tts = null; }

  const on = () => { const s = Store.get().settings; return s.sound && s.voice !== false; };

  // Talking must never stop a game: any problem with the phone's voice is ignored.
  function say(text, opts = {}) {
    try { speak(text, opts); } catch (e) { /* no voice on this phone */ }
  }

  function speak(text, opts) {
    if (!on() || !text) return;
    const rate = opts.rate || 0.9, pitch = opts.pitch || 1.35;
    if (tts) {
      const r = tts.speak({ text, lang: 'en-US', rate, pitch, volume: 1, category: 'ambient', queueStrategy: 0 });
      if (r && r.catch) r.catch(() => {});
    } else if (window.speechSynthesis) {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US'; u.rate = rate; u.pitch = pitch;
      speechSynthesis.speak(u);
    }
  }

  function stop() {
    try {
      if (tts) { const r = tts.stop(); if (r && r.catch) r.catch(() => {}); }
      else if (window.speechSynthesis) speechSynthesis.cancel();
    } catch (e) { /* ignore */ }
  }

  // Names for the game's six main colors (same order as Bubble Pop and Color Sort), plus pink.
  const COLOR_NAMES = ['red', 'blue', 'yellow', 'green', 'purple', 'orange', 'pink'];
  const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];

  return { say, stop, COLOR_NAMES, NUM };
})();
