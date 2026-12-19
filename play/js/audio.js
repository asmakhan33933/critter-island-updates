// All sounds are synthesized in code: no audio files, no copyright worries.
const Sound = (() => {
  let ctx = null;
  let musicTimer = null;
  let musicStep = 0;

  let bus = null;
  let master = null;

  // A soft "room" reverb makes the synthesized sounds feel round and warm instead of beepy.
  function makeBus(c) {
    const input = c.createGain();
    const comp = c.createDynamicsCompressor();
    const len = Math.floor(c.sampleRate * 1.4);
    const ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    const verb = c.createConvolver();
    verb.buffer = ir;
    const wet = c.createGain(); wet.gain.value = 0.22;
    const warm = c.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 7000;
    input.connect(warm);
    warm.connect(comp);
    warm.connect(verb).connect(wet).connect(comp);
    comp.connect(c.destination);
    master = comp;
    return input;
  }

  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      bus = makeBus(ctx);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur = 0.15, type = 'sine', vol = 0.2, delay = 0, slideTo = null) {
    const c = ac();
    if (!c) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  // Short burst of soft noise, used to make pops sound "wet" and bubbly.
  function noise(dur = 0.06, vol = 0.08, freq = 2500, delay = 0) {
    const c = ac();
    if (!c) return;
    const t = c.currentTime + delay;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = c.createBufferSource();
    const f = c.createBiquadFilter();
    const g = c.createGain();
    f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.5;
    g.gain.value = vol;
    src.buffer = buf;
    src.connect(f).connect(g).connect(bus);
    src.start(t);
  }

  const on = () => Store.get().settings.sound;
  let streak = 0, streakTimer = null;

  const sfx = {
    tap()   { if (on()) tone(660, 0.08, 'triangle', 0.15); },
    // Each pop in a quick row climbs a happy scale.
    pop(n = 1) {
      if (!on()) return;
      clearTimeout(streakTimer);
      streakTimer = setTimeout(() => { streak = 0; }, 1500);
      const notes = [523, 587, 659, 784, 880, 1047, 1175, 1319];
      const f = notes[Math.min(streak++, notes.length - 1)];
      tone(f * 0.6, 0.1, 'sine', 0.22, 0, f * 1.4);
      noise(0.05, 0.06, 3000);
      if (n >= 5) [1, 1.25, 1.5].forEach((m, i) => tone(f * m, 0.15, 'triangle', 0.1, 0.06 + i * 0.05));
    },
    munch() { if (on()) [0, 0.12, 0.24].forEach(d => { noise(0.06, 0.09, 900, d); tone(300, 0.05, 'square', 0.04, d); }); },
    // One crunchy bite, and a happy "mmm-mm!" after eating.
    chomp() { if (on()) { noise(0.07, 0.12, 1400); noise(0.05, 0.08, 700, 0.05); tone(220, 0.07, 'triangle', 0.08, 0, 140); } },
    yum() { if (on()) { tone(392, 0.18, 'sine', 0.12, 0, 523); tone(523, 0.28, 'sine', 0.12, 0.2, 784); tone(1568, 0.08, 'sine', 0.05, 0.42); } },
    giggle() { if (on()) [880, 1046, 880, 1175, 988].forEach((f, i) => tone(f, 0.08, 'sine', 0.13, i * 0.08, f * 1.2)); },
    boing() { if (on()) tone(220, 0.35, 'sine', 0.2, 0, 520); },
    sparkle() { if (on()) [1568, 2093, 2637, 3136].forEach((f, i) => tone(f, 0.12, 'sine', 0.06, i * 0.05)); },
    whoosh() { if (on()) noise(0.25, 0.07, 1200); },
    nope()  { if (on()) tone(220, 0.15, 'triangle', 0.15, 0, 180); },
    star()  { if (on()) [784, 988, 1175].forEach((f, i) => tone(f, 0.18, 'triangle', 0.18, i * 0.09)); },
    win()   { sfx.tada(); },
    crack() { if (on()) { tone(300, 0.06, 'square', 0.08); tone(250, 0.06, 'square', 0.08, 0.08); } },
    hatch() { if (on()) [392, 523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.3, 'sine', 0.16, i * 0.07)); },
    squeak(){ if (!on()) return; const f = 700 + Math.random() * 400; tone(f, 0.09, 'sine', 0.18, 0, f * 1.6); tone(f * 1.3, 0.12, 'sine', 0.14, 0.1, f * 2); },
    coin()  { if (on()) { tone(988, 0.08, 'square', 0.08); tone(1319, 0.2, 'square', 0.08, 0.08); } },
  };

  // ===================== Nursery-rhyme music =====================
  // Classic public-domain nursery rhyme melodies, arranged here with a xylophone or
  // music-box lead, a bouncy bass, soft chords and light drums. Notes: name+octave and
  // length in beats ("C5:1"); "R" is a rest.
  const SONGS = {
    twinkle: { bpm: 100, lead: 'musicbox', notes:
      'C5:1 C5:1 G5:1 G5:1 A5:1 A5:1 G5:2 F5:1 F5:1 E5:1 E5:1 D5:1 D5:1 C5:2 ' +
      'G5:1 G5:1 F5:1 F5:1 E5:1 E5:1 D5:2 G5:1 G5:1 F5:1 F5:1 E5:1 E5:1 D5:2 ' +
      'C5:1 C5:1 G5:1 G5:1 A5:1 A5:1 G5:2 F5:1 F5:1 E5:1 E5:1 D5:1 D5:1 C5:2' },
    happy: { bpm: 120, lead: 'xylo', notes:
      'G4:0.5 G4:0.5 C5:1 C5:1 C5:1 C5:1 C5:0.5 C5:0.5 B4:0.5 C5:0.5 D5:2 ' +
      'G4:0.5 G4:0.5 D5:1 D5:1 D5:1 D5:1 D5:0.5 D5:0.5 C5:0.5 D5:0.5 E5:2 ' +
      'E5:0.5 E5:0.5 F5:1 F5:1 F5:1 A5:1 A5:0.5 A5:0.5 F5:0.5 F5:0.5 E5:1 E5:1 D5:1 D5:1 ' +
      'C5:0.5 C5:0.5 B4:1 B4:1 G4:1 A4:1 B4:1 C5:2 R:1' },
    bus: { bpm: 118, lead: 'xylo', notes:
      'C5:1 F5:1.5 F5:0.5 F5:1 F5:1 A5:1 C6:1 A5:1 F5:2 G5:1 E5:1 C5:2 ' +
      'C6:1 A5:1 F5:2 C5:1 F5:1.5 F5:0.5 F5:1 F5:1 A5:1 C6:1 A5:1 F5:1 G5:2 C5:2 F5:3 R:1' },
    macdonald: { bpm: 126, lead: 'xylo', notes:
      'C5:1 C5:1 C5:1 G4:1 A4:1 A4:1 G4:2 E5:1 E5:1 D5:1 D5:1 C5:3 G4:1 ' +
      'C5:1 C5:1 C5:1 G4:1 A4:1 A4:1 G4:2 E5:1 E5:1 D5:1 D5:1 C5:3 R:1 ' +
      'G4:0.5 G4:0.5 C5:1 C5:1 C5:1 G4:0.5 G4:0.5 C5:1 C5:1 C5:2 ' +
      'C5:0.5 C5:0.5 C5:1 C5:0.5 C5:0.5 C5:1 C5:0.5 C5:0.5 C5:0.5 C5:0.5 C5:1 C5:1 ' +
      'C5:1 C5:1 C5:1 G4:1 A4:1 A4:1 G4:2 E5:1 E5:1 D5:1 D5:1 C5:4' },
    row: { bpm: 104, lead: 'musicbox', notes:
      'C5:1.5 C5:1.5 C5:1 D5:0.5 E5:1.5 E5:1 D5:0.5 E5:1 F5:0.5 G5:3 ' +
      'C6:0.5 C6:0.5 C6:0.5 G5:0.5 G5:0.5 G5:0.5 E5:0.5 E5:0.5 E5:0.5 C5:0.5 C5:0.5 C5:0.5 ' +
      'G5:1 F5:0.5 E5:1 D5:0.5 C5:3' },
    lamb: { bpm: 112, lead: 'xylo', notes:
      'E5:1 D5:1 C5:1 D5:1 E5:1 E5:1 E5:2 D5:1 D5:1 D5:2 E5:1 G5:1 G5:2 ' +
      'E5:1 D5:1 C5:1 D5:1 E5:1 E5:1 E5:1 E5:1 D5:1 D5:1 E5:1 D5:1 C5:4' },
  };

  const SEMI = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
  const freqOf = n => { const m = n.match(/^([A-G][#b]?)(\d)$/); return 440 * Math.pow(2, (SEMI[m[1]] + (m[2] - 4) * 12 - 9) / 12); };

  // Pick a simple chord (C, F, G or Am) for each bar from the melody notes in it.
  const CHORD_SET = { C: [0, 4, 7], F: [5, 9, 0], G: [7, 11, 2], Am: [9, 0, 4] };
  const CHORD_ROOT = { C: 'C3', F: 'F2', G: 'G2', Am: 'A2' };
  const CHORD_PAD = { C: ['C4', 'E4', 'G4'], F: ['F3', 'A3', 'C4'], G: ['G3', 'B3', 'D4'], Am: ['A3', 'C4', 'E4'] };

  function parse(song) {
    const ev = [];
    let t = 0;
    song.notes.trim().split(/\s+/).forEach(tok => {
      const [n, d] = tok.split(':');
      ev.push({ t, d: +d, f: n === 'R' ? 0 : freqOf(n), n });
      t += +d;
    });
    const beats = Math.ceil(t / 4) * 4;
    const bars = [];
    for (let b = 0; b < beats / 4; b++) {
      const inBar = ev.filter(e => e.f && e.t >= b * 4 && e.t < b * 4 + 4).map(e => SEMI[e.n.replace(/\d/, '')] % 12);
      let best = 'C', score = -1;
      Object.entries(CHORD_SET).forEach(([name, tones]) => {
        const sc = inBar.filter(x => tones.includes(x)).length + (name === 'C' ? 0.1 : 0);
        if (sc > score) { score = sc; best = name; }
      });
      bars.push(best);
    }
    return { ev, beats, bars };
  }
  const PARSED = Object.fromEntries(Object.entries(SONGS).map(([k, v]) => [k, Object.assign(parse(v), v)]));

  // Instruments
  function xylo(f, delay, vol) {
    tone(f, 0.35, 'sine', vol, delay);
    tone(f * 4, 0.08, 'sine', vol * 0.35, delay);
    tone(f * 2.76, 0.12, 'sine', vol * 0.15, delay);
  }
  function musicbox(f, delay, vol) {
    tone(f * 2, 0.6, 'sine', vol * 0.8, delay);
    tone(f * 4, 0.25, 'triangle', vol * 0.2, delay);
    tone(f * 6.02, 0.1, 'sine', vol * 0.1, delay);
  }
  function kick(delay) { tone(110, 0.18, 'sine', 0.16, delay, 45); }
  function clap(delay) { noise(0.09, 0.05, 1600, delay); noise(0.06, 0.03, 1100, delay + 0.012); }
  function hat(delay) { noise(0.025, 0.018, 9000, delay); }

  let current = null;     // { song, start, nextBeat, name }
  let beatListeners = [];
  const MUSIC_VOL = 0.08;

  function schedule() {
    if (!ctx || !current) return;
    const song = current.song;
    const spb = 60 / song.bpm;
    const ahead = ctx.currentTime + 0.25;
    while (current.start + current.nextHalf * spb / 2 < ahead) {
      const h = current.nextHalf;                // half-beat index since start
      const beatInSong = (h / 2) % song.beats;
      const at = current.start + h * spb / 2;
      const delay = Math.max(0, at - ctx.currentTime);
      // melody
      song.ev.forEach(e => {
        if (e.f && Math.abs(e.t - beatInSong) < 0.001) (song.lead === 'musicbox' ? musicbox : xylo)(e.f, delay, MUSIC_VOL * 1.6);
        // notes that start on a quarter between half-beats
        else if (e.f && e.t > beatInSong && e.t < beatInSong + 0.5) (song.lead === 'musicbox' ? musicbox : xylo)(e.f, delay + (e.t - beatInSong) * spb, MUSIC_VOL * 1.6);
      });
      const onBeat = h % 2 === 0;
      const beat = Math.floor(beatInSong);
      const chord = song.bars[Math.floor(beatInSong / 4) % song.bars.length];
      if (onBeat) {
        if (beat % 2 === 0) { tone(freqOf(CHORD_ROOT[chord]), spb * 0.9, 'triangle', MUSIC_VOL * 1.3, delay); kick(delay); }
        else { tone(freqOf(CHORD_ROOT[chord]) * 1.5, spb * 0.6, 'triangle', MUSIC_VOL * 0.9, delay); clap(delay); }
        if (beat % 4 === 0) CHORD_PAD[chord].forEach(n => tone(freqOf(n), spb * 3.6, 'sine', MUSIC_VOL * 0.28, delay));
        setTimeout(() => beatListeners.forEach(fn => fn(beat % 4)), delay * 1000);
      }
      hat(delay);
      current.nextHalf++;
    }
  }

  let musicName = 'happy';
  function playSong(name) {
    musicName = name || musicName;
    stopMusic();
    if (!Store.get().settings.music) return;
    const c = ac();
    if (!c) return;
    current = { song: PARSED[musicName], start: c.currentTime + 0.1, nextHalf: 0 };
    musicTimer = setInterval(schedule, 60);
  }
  let armed = false;   // music may only start after the child's first tap
  function startMusic() { armed = true; playSong(musicName); }
  function stopMusic() {
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = null;
    current = null;
  }
  // Switch songs only when the screen wants a different one.
  function setSong(name) {
    if (!armed) { musicName = name; return; }
    if (name !== musicName || !musicTimer) playSong(name);
  }
  function onBeat(fn) { beatListeners.push(fn); }

  // Short happy fanfare for winning a level.
  sfx.tada = () => {
    if (!on()) return;
    [['C5', 0], ['E5', 0.12], ['G5', 0.24], ['C6', 0.36]].forEach(([n, d]) => xylo(freqOf(n), d, 0.16));
    ['C5', 'E5', 'G5', 'C6'].forEach(n => tone(freqOf(n), 0.9, 'triangle', 0.06, 0.5));
    clap(0.5); clap(0.62); noise(0.5, 0.04, 6000, 0.5);
  };
  // Cartoon slide whistle (up) for jumps and reveals.
  sfx.whistle = (up = true) => { if (on()) tone(up ? 500 : 1400, 0.4, 'sine', 0.12, 0, up ? 1400 : 500); };
  sfx.clap = () => { if (on()) { clap(0); clap(0.18); clap(0.36); } };
  sfx.cheer = () => { if (on()) { noise(0.7, 0.05, 2500); [784, 988, 1175, 1568].forEach((f, i) => xylo(f, i * 0.08, 0.1)); } };

  // Browsers only allow audio after the first touch.
  function unlock() { ac(); }

  // Used only by the developer preview tool to record a music sample.
  function previewStream() { ac(); const d = ctx.createMediaStreamDestination(); master.connect(d); return d.stream; }

  return { sfx, startMusic, stopMusic, unlock, setSong, onBeat, previewStream };
})();
