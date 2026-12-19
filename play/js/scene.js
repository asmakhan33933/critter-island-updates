// Illustrated, layered island backdrop drawn as one SVG (sky, sun, far islands,
// clouds, sea with foam, sandy island, grass, palms, bushes, rocks, flowers).
const Scene = (() => {
  const SKIES = {
    day:    ['#1f8fff', '#62c8ff', '#c9f1ff'],
    sunset: ['#e8455a', '#ff8a5c', '#ffc46b'],
    night:  ['#0b1240', '#1d2a78', '#3a4aa0'],
  };

  function cloud(x, y, s, cls = '') {
    return `<g class="cloud ${cls}"><g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="0" cy="14" rx="46" ry="12" fill="#dbeefa"/>
      <circle cx="-22" cy="6" r="16" fill="#fff"/><circle cx="2" cy="-4" r="22" fill="#fff"/><circle cx="26" cy="6" r="15" fill="#fff"/>
      <ellipse cx="0" cy="12" rx="44" ry="10" fill="#fff"/>
      <circle cx="-4" cy="-10" r="8" fill="#fff" opacity=".9"/>
    </g></g>`;
  }

  function palm(x, y, s, flip = 1) {
    // Smooth curved trunk with ring marks.
    const bend = flip * 22;
    const rings = Array.from({ length: 7 }, (_, i) => {
      const t = (i + 0.5) / 7, y = -t * 96, x = bend * t * t;
      return `<path d="M${x - 7 + t * 2} ${y} q${7 - t * 2} 4 ${14 - t * 4} 0" stroke="#8a5a2e" stroke-width="1.6" fill="none" opacity=".7"/>`;
    }).join('');
    const segs = [`<path d="M-8 0 Q${bend * 0.2 - 6} -50 ${bend - 5} -96 L${bend + 5} -96 Q${bend * 0.2 + 8} -50 8 0 Z" fill="#c48b52" stroke="#7a4f27" stroke-width="2"/>
      <path d="M-3 -4 Q${bend * 0.2 - 2} -50 ${bend - 2} -92" stroke="#e0aa72" stroke-width="3" fill="none" opacity=".7"/>${rings}`];
    const top = `translate(${flip * 22} -96)`;
    const leaf = (rot, len) => `<path d="M0 0 Q ${len * 0.5} -18 ${len} 6 Q ${len * 0.5} -4 0 0 Z" fill="#3fbf5a" stroke="#23863a" stroke-width="1.6" transform="rotate(${rot})"/>`;
    return `<g class="palm" transform="translate(${x} ${y}) scale(${s})">
      ${segs.join('')}
      <g transform="${top}"><g class="palm-top">
        ${leaf(-170, 52)}${leaf(-140, 58)}${leaf(-100, 46)}${leaf(-60, 46)}${leaf(-25, 58)}${leaf(5, 52)}
        <circle cx="-5" cy="6" r="6" fill="#8d5a2b"/><circle cx="6" cy="7" r="6" fill="#7a4b22"/><circle cx="0" cy="12" r="6" fill="#8d5a2b"/>
      </g></g>
    </g>`;
  }

  function bush(x, y, s, c1 = '#4cc96a', c2 = '#2f9e4c') {
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="0" cy="10" rx="34" ry="8" fill="rgba(0,60,0,.18)"/>
      <circle cx="-18" cy="0" r="16" fill="${c2}"/><circle cx="16" cy="0" r="16" fill="${c2}"/><circle cx="0" cy="-8" r="20" fill="${c1}"/>
      <circle cx="-16" cy="-2" r="13" fill="${c1}"/><circle cx="16" cy="-2" r="13" fill="${c1}"/>
      <circle cx="-6" cy="-16" r="5" fill="#8ff0a4" opacity=".7"/>
      <circle cx="10" cy="-6" r="3" fill="#ff5d8f"/><circle cx="-12" cy="2" r="3" fill="#ffd93d"/><circle cx="20" cy="4" r="3" fill="#fff"/>
    </g>`;
  }

  function rock(x, y, s) {
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M-20 8 Q-22 -10 -4 -14 Q14 -18 20 -2 Q24 10 10 12 Z" fill="#a9a2b8" stroke="#6f6885" stroke-width="2"/>
      <path d="M-12 -6 Q-4 -12 6 -10" stroke="#fff" stroke-width="3" opacity=".5" fill="none" stroke-linecap="round"/>
    </g>`;
  }

  function flower(x, y, c) {
    return `<g transform="translate(${x} ${y})"><g class="flower-s">
      <path d="M0 10 V0" stroke="#2f9e4c" stroke-width="2"/>
      ${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-5" rx="3" ry="5" fill="${c}" transform="rotate(${a})"/>`).join('')}
      <circle r="2.6" fill="#ffd93d"/>
    </g></g>`;
  }

  function island(area = 1, sky = 'day') {
    const [s1, s2, s3] = SKIES[sky];
    const night = sky === 'night';
    const stars = night ? Array.from({ length: 40 }, (_, i) =>
      `<circle cx="${(i * 97) % 400}" cy="${(i * 53) % 220}" r="${i % 3 ? 1.2 : 2}" fill="#fff" class="twinkle" style="animation-delay:${(i % 7) * 0.3}s"/>`).join('') : '';
    const sun = night
      ? `<g transform="translate(320 80)"><circle r="34" fill="#fff6d0" opacity=".25"/><circle r="24" fill="#fff8de"/><circle cx="10" cy="-6" r="22" fill="${s1}"/></g>`
      : `<g transform="translate(320 ${sky === 'sunset' ? 190 : 80})" class="sun-g">
          <g class="rays">${Array.from({ length: 12 }, (_, i) => `<path d="M0 -40 L6 -70 L-6 -70 Z" fill="#fff3a0" opacity=".55" transform="rotate(${i * 30})"/>`).join('')}</g>
          <circle r="38" fill="#fff6b0" opacity=".5"/><circle r="28" fill="${sky === 'sunset' ? '#ff9e5e' : '#ffd84d'}"/>
          <circle cx="-8" cy="-8" r="9" fill="#fff" opacity=".45"/>
        </g>`;
    const sea1 = night ? '#1f4f9e' : '#0fa6ec', sea2 = night ? '#0c2a63' : '#04549e';
    const grass1 = night ? '#3f8f55' : '#4fd35c', grass2 = night ? '#2a6a3c' : '#1f9a3c';

    const forest = area >= 2 ? `<g class="forest">
        ${bush(70, 300, 1.3, '#3fae5a', '#2a8a45')}${bush(110, 292, 1.1, '#56c46c', '#348f4b')}
        ${palm(40, 330, 0.55, 1)}
      </g>` : '';
    const rainbow = area >= 3 ? `<g opacity=".9" class="rainbow-arc">
        ${['#ff5e5e', '#ffa64d', '#ffe14d', '#5fd36f', '#4aa8ff', '#9b7bff'].map((c, i) => `<path d="M ${230 + i * 6} 330 A ${70 - i * 6} ${70 - i * 6} 0 0 1 ${370 - i * 6} 330" stroke="${c}" stroke-width="6" fill="none"/>`).join('')}
        ${cloud(232, 328, 0.45)}${cloud(368, 328, 0.45)}
      </g>` : '';

    return `<svg class="scene-svg" viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s1}"/><stop offset=".6" stop-color="${s2}"/><stop offset="1" stop-color="${s3}"/></linearGradient>
        <linearGradient id="seaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sea1}"/><stop offset="1" stop-color="${sea2}"/></linearGradient>
        <radialGradient id="sandG" cx="50%" cy="30%" r="70%"><stop offset="0" stop-color="#ffe29a"/><stop offset="1" stop-color="#e9a94a"/></radialGradient>
        <radialGradient id="grassG" cx="45%" cy="30%" r="70%"><stop offset="0" stop-color="${grass1}"/><stop offset="1" stop-color="${grass2}"/></radialGradient>
      </defs>
      <rect width="400" height="260" fill="url(#skyG)"/>
      ${stars}
      ${sun}
      ${cloud(60, 70, 0.9, 'c1')}${cloud(220, 120, 0.6, 'c2')}${cloud(330, 40, 0.5, 'c3')}
      <path d="M0 252 Q40 228 80 246 Q110 222 150 250 L150 260 L0 260 Z" fill="${night ? '#3b5a8e' : '#7fcf9e'}" opacity=".7"/>
      <path d="M270 254 Q310 232 350 248 Q380 238 400 250 L400 260 L270 260 Z" fill="${night ? '#3b5a8e' : '#7fcf9e'}" opacity=".6"/>
      <rect y="250" width="400" height="350" fill="url(#seaG)"/>
      <g class="foam">${[270, 300, 340, 390, 450, 520, 570].map((y, i) => `<path d="M${-40 + (i % 2) * 20} ${y} q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="#fff" stroke-width="2" fill="none" opacity="${0.25 + (i % 3) * 0.1}"/>`).join('')}</g>
      <g class="sparkles">${[[60, 290], [340, 310], [120, 560], [300, 545], [30, 470]].map(([x, y], i) => `<path d="M${x} ${y - 5} L${x + 1.5} ${y - 1.5} L${x + 5} ${y} L${x + 1.5} ${y + 1.5} L${x} ${y + 5} L${x - 1.5} ${y + 1.5} L${x - 5} ${y} L${x - 1.5} ${y - 1.5}Z" fill="#fff" class="twinkle" style="animation-delay:${i * 0.5}s"/>`).join('')}</g>
      <ellipse cx="200" cy="452" rx="196" ry="132" fill="#bff3ff" opacity=".55" class="foam-ring"/>
      <ellipse cx="200" cy="448" rx="186" ry="124" fill="#c98a35"/>
      <ellipse cx="200" cy="440" rx="182" ry="118" fill="url(#sandG)"/>
      <path d="M40 410 Q60 300 200 290 Q340 300 360 410 Q330 500 200 505 Q70 500 40 410 Z" fill="${grass2}"/>
      <path d="M46 404 Q66 304 200 296 Q334 304 354 404 Q324 490 200 494 Q76 490 46 404 Z" fill="url(#grassG)"/>
      <path d="M90 330 Q150 300 230 304" stroke="#fff" stroke-width="6" opacity=".25" fill="none" stroke-linecap="round"/>
      ${forest}${rainbow}
      ${rock(352, 470, 0.9)}${rock(60, 488, 0.7)}
      ${palm(30, 420, 0.95, 1)}${palm(372, 400, 0.85, -1)}
      ${bush(330, 338, 0.8)}${bush(70, 470, 0.7, '#66d17d', '#3aa452')}
      ${flower(150, 330, '#ff6b9d')}${flower(260, 470, '#ffffff')}${flower(300, 360, '#ffd93d')}${flower(110, 420, '#b388ff')}${flower(240, 320, '#ff8a65')}
      <g class="tufts">${[[180, 480], [290, 430], [120, 370], [220, 400]].map(([x, y]) => `<path d="M${x} ${y} l-4 -10 l6 7 l2 -11 l3 11 l5 -8 l-3 11z" fill="${grass2}"/>`).join('')}</g>
    </svg>`;
  }

  return { island, cloud };
})();
