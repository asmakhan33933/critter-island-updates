// 24 original critters, drawn with code (SVG) so the app needs no image files.
const Critters = (() => {
  // rarity: 1 common, 2 special, 3 rare
  const LIST = [
    { id: 'bunbun',  name: 'Bubble Bunny',  body: '#ffb3d1', belly: '#fff0f6', ears: 'bunny',   pattern: 'none',    rarity: 1 },
    { id: 'mossy',   name: 'Moss Turtle',   body: '#8fd694', belly: '#e8ffd9', ears: 'leaf',    pattern: 'spots',   rarity: 1 },
    { id: 'pebble',  name: 'Pebble Pup',    body: '#c9b8a6', belly: '#f6efe6', ears: 'floppy',  pattern: 'none',    rarity: 1 },
    { id: 'puddle',  name: 'Puddle Duck',   body: '#ffe066', belly: '#fff8d6', ears: 'tuft',    pattern: 'none',    rarity: 1 },
    { id: 'blobby',  name: 'Blueberry Blob',body: '#8ab4ff', belly: '#e3edff', ears: 'none',    pattern: 'spots',   rarity: 1 },
    { id: 'kitkit',  name: 'Kiki Kitten',   body: '#ffc38a', belly: '#fff1e0', ears: 'cat',     pattern: 'stripes', rarity: 1 },
    { id: 'beany',   name: 'Bean Bear',     body: '#b98a63', belly: '#f2dcc6', ears: 'bear',    pattern: 'none',    rarity: 1 },
    { id: 'minty',   name: 'Minty Mouse',   body: '#a8e6cf', belly: '#effff8', ears: 'mouse',   pattern: 'none',    rarity: 1 },

    { id: 'sparky',  name: 'Spark Fox',     body: '#ff8c42', belly: '#fff3e6', ears: 'cat',     pattern: 'tipped',  rarity: 2 },
    { id: 'jelly',   name: 'Jelly Jiggle',  body: '#d7a6ff', belly: '#f6ecff', ears: 'antenna', pattern: 'spots',   rarity: 2 },
    { id: 'coral',   name: 'Coral Seal',    body: '#ff9aa2', belly: '#ffe9ec', ears: 'none',    pattern: 'none',    rarity: 2 },
    { id: 'hoot',    name: 'Hoot Owlet',    body: '#9c89b8', belly: '#efe9f7', ears: 'tuft',    pattern: 'stripes', rarity: 2 },
    { id: 'zippy',   name: 'Zippy Zebra',   body: '#f4f4f4', belly: '#ffffff', ears: 'horse',   pattern: 'stripes', rarity: 2 },
    { id: 'cocoa',   name: 'Cocoa Koala',   body: '#a7a7b5', belly: '#ececf2', ears: 'koala',   pattern: 'none',    rarity: 2 },
    { id: 'lemon',   name: 'Lemon Lamb',    body: '#fff5b8', belly: '#ffffff', ears: 'floppy',  pattern: 'fluff',   rarity: 2 },
    { id: 'berry',   name: 'Berry Bat',     body: '#7b6cf6', belly: '#d9d4ff', ears: 'bat',     pattern: 'none',    rarity: 2 },

    { id: 'nova',    name: 'Nova Unicorn',  body: '#fff0fa', belly: '#ffffff', ears: 'unicorn', pattern: 'rainbow', rarity: 3 },
    { id: 'drako',   name: 'Tiny Dragon',   body: '#5fd3a8', belly: '#dfffee', ears: 'horn',    pattern: 'spots',   rarity: 3 },
    { id: 'cloudy',  name: 'Cloud Puff',    body: '#ffffff', belly: '#eaf6ff', ears: 'none',    pattern: 'fluff',   rarity: 3 },
    { id: 'starla',  name: 'Starla Star',   body: '#ffd166', belly: '#fff6d6', ears: 'star',    pattern: 'sparkle', rarity: 3 },
    { id: 'aqua',    name: 'Aqua Axolotl',  body: '#ffb7d5', belly: '#fff0f7', ears: 'gills',   pattern: 'none',    rarity: 3 },
    { id: 'pandy',   name: 'Panda Pal',     body: '#ffffff', belly: '#ffffff', ears: 'panda',   pattern: 'panda',   rarity: 3 },
    { id: 'gem',     name: 'Gem Golem',     body: '#7fd8e8', belly: '#e0fbff', ears: 'crystal', pattern: 'sparkle', rarity: 3 },
    { id: 'luna',    name: 'Luna Moth',     body: '#c6f0ff', belly: '#f3fcff', ears: 'antenna', pattern: 'moon',    rarity: 3 },
  ];

  // Make body colors deeper and richer (less pastel). White/very pale critters stay as they are.
  function vivid(hex, satMul = 1.45, lightMul = 0.86) {
    let r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, sat = 0, l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      sat = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h /= 6;
    }
    if (l > 0.93 || sat < 0.05) return hex;
    sat = Math.min(1, sat * satMul); l = Math.max(0.3, l * lightMul);
    const f = n => { const k = (n + h * 12) % 12, a = sat * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
    return '#' + [f(0), f(8), f(4)].map(v => v.toString(16).padStart(2, '0')).join('');
  }
  LIST.forEach(c => { c.body = vivid(c.body); });

  const byId = Object.fromEntries(LIST.map(c => [c.id, c]));
  const RARITY_NAME = { 1: 'Common', 2: 'Special', 3: 'Rare!' };

  function darker(hex, amt = 40) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.max(0, (n >> 16) - amt), g = Math.max(0, ((n >> 8) & 255) - amt), b = Math.max(0, (n & 255) - amt);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }

  function earsSvg(c, line) {
    const b = c.body, d = darker(c.body, 30);
    switch (c.ears) {
      case 'bunny':   return `<ellipse cx="38" cy="18" rx="8" ry="20" fill="${b}" stroke="${line}" stroke-width="2"/><ellipse cx="62" cy="18" rx="8" ry="20" fill="${b}" stroke="${line}" stroke-width="2"/><ellipse cx="38" cy="20" rx="4" ry="13" fill="#ffd6e7"/><ellipse cx="62" cy="20" rx="4" ry="13" fill="#ffd6e7"/>`;
      case 'cat':     return `<path d="M24 38 L30 12 L46 30 Z" fill="${b}" stroke="${line}" stroke-width="2"/><path d="M76 38 L70 12 L54 30 Z" fill="${b}" stroke="${line}" stroke-width="2"/>`;
      case 'bear': case 'mouse': case 'koala': {
        const r = c.ears === 'mouse' ? 12 : c.ears === 'koala' ? 14 : 9;
        return `<circle cx="26" cy="28" r="${r}" fill="${b}" stroke="${line}" stroke-width="2"/><circle cx="74" cy="28" r="${r}" fill="${b}" stroke="${line}" stroke-width="2"/><circle cx="26" cy="28" r="${r / 2}" fill="${c.belly}"/><circle cx="74" cy="28" r="${r / 2}" fill="${c.belly}"/>`;
      }
      case 'panda':   return `<circle cx="27" cy="28" r="10" fill="#333"/><circle cx="73" cy="28" r="10" fill="#333"/>`;
      case 'floppy':  return `<ellipse cx="22" cy="46" rx="8" ry="16" fill="${d}" stroke="${line}" stroke-width="2" transform="rotate(20 22 46)"/><ellipse cx="78" cy="46" rx="8" ry="16" fill="${d}" stroke="${line}" stroke-width="2" transform="rotate(-20 78 46)"/>`;
      case 'horse':   return `<path d="M30 34 L32 14 L44 28 Z" fill="${b}" stroke="${line}" stroke-width="2"/><path d="M70 34 L68 14 L56 28 Z" fill="${b}" stroke="${line}" stroke-width="2"/><path d="M44 22 Q50 8 56 22" fill="#333"/>`;
      case 'tuft':    return `<path d="M44 24 Q46 10 50 22 Q54 10 56 24" fill="${d}" stroke="${line}" stroke-width="2"/>`;
      case 'leaf':    return `<path d="M50 24 Q40 6 54 4 Q60 14 50 24Z" fill="#5cbf60" stroke="${line}" stroke-width="2"/>`;
      case 'antenna': return `<path d="M40 28 Q34 10 28 8" stroke="${line}" stroke-width="2" fill="none"/><path d="M60 28 Q66 10 72 8" stroke="${line}" stroke-width="2" fill="none"/><circle cx="28" cy="8" r="5" fill="${d}"/><circle cx="72" cy="8" r="5" fill="${d}"/>`;
      case 'bat':     return `<path d="M26 40 L18 10 L40 30 Z" fill="${d}" stroke="${line}" stroke-width="2"/><path d="M74 40 L82 10 L60 30 Z" fill="${d}" stroke="${line}" stroke-width="2"/>`;
      case 'unicorn': return `<path d="M44 26 L50 0 L56 26 Z" fill="#ffd166" stroke="${line}" stroke-width="2"/><path d="M46 18 L54 15 M45 10 L55 8" stroke="#ff9f1c" stroke-width="2"/><path d="M30 34 L32 18 L42 30 Z" fill="${b}" stroke="${line}" stroke-width="2"/><path d="M70 34 L68 18 L58 30 Z" fill="${b}" stroke="${line}" stroke-width="2"/>`;
      case 'horn':    return `<path d="M34 28 L30 8 L44 24 Z" fill="#ffe8a3" stroke="${line}" stroke-width="2"/><path d="M66 28 L70 8 L56 24 Z" fill="#ffe8a3" stroke="${line}" stroke-width="2"/>`;
      case 'star':    return `<path d="M50 2 L55 14 L68 14 L58 22 L62 34 L50 27 L38 34 L42 22 L32 14 L45 14 Z" fill="#ffb703" stroke="${line}" stroke-width="2"/>`;
      case 'gills':   return `<path d="M20 40 l-12 -8 M20 46 l-14 0 M20 52 l-12 8 M80 40 l12 -8 M80 46 l14 0 M80 52 l12 8" stroke="#ff6fa5" stroke-width="5" stroke-linecap="round"/>`;
      case 'crystal': return `<path d="M40 28 L44 8 L50 26 L56 4 L62 28 Z" fill="#b8f2ff" stroke="${line}" stroke-width="2"/>`;
      default:        return '';
    }
  }

  function patternSvg(c) {
    const d = darker(c.body, 45);
    switch (c.pattern) {
      case 'spots':   return `<circle cx="30" cy="62" r="5" fill="${d}" opacity=".5"/><circle cx="72" cy="58" r="4" fill="${d}" opacity=".5"/><circle cx="66" cy="80" r="5" fill="${d}" opacity=".5"/>`;
      case 'stripes': return `<path d="M22 56 q6 4 0 8 M78 56 q-6 4 0 8 M24 72 q6 4 0 8 M76 72 q-6 4 0 8 M46 26 l4 6 l4 -6" stroke="${c.id === 'zippy' ? '#333' : d}" stroke-width="3" fill="none"/>`;
      case 'tipped':  return `<path d="M18 78 Q10 96 30 92" fill="#fff" stroke="#222" stroke-width="1"/>`;
      case 'fluff':   return `<circle cx="26" cy="40" r="8" fill="${c.belly}"/><circle cx="40" cy="30" r="9" fill="${c.belly}"/><circle cx="58" cy="29" r="9" fill="${c.belly}"/><circle cx="74" cy="38" r="8" fill="${c.belly}"/>`;
      case 'rainbow': return `<path d="M24 46 Q14 30 30 24" stroke="#ff6b6b" stroke-width="4" fill="none"/><path d="M28 48 Q20 34 34 28" stroke="#ffd93d" stroke-width="4" fill="none"/><path d="M32 50 Q26 38 38 32" stroke="#6bcb77" stroke-width="4" fill="none"/><path d="M36 52 Q32 42 42 36" stroke="#4d96ff" stroke-width="4" fill="none"/>`;
      case 'sparkle': return `<path d="M24 60 l2 -6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 z M74 76 l2 -5 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 z" fill="#fff"/>`;
      case 'panda':   return `<ellipse cx="38" cy="54" rx="8" ry="10" fill="#333" transform="rotate(-20 38 54)"/><ellipse cx="62" cy="54" rx="8" ry="10" fill="#333" transform="rotate(20 62 54)"/>`;
      case 'moon':    return `<path d="M72 64 a8 8 0 1 0 6 10 a6 6 0 1 1 -6 -10" fill="#ffd166"/>`;
      default:        return '';
    }
  }

  function lighter(hex, amt = 50) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, (n >> 16) + amt), g = Math.min(255, ((n >> 8) & 255) + amt), b = Math.min(255, (n & 255) + amt);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }

  // Each friend's favorite snack: it gets an extra happy dance when you give it this one.
  const FAV = { bunbun: '🥕', mossy: '🥬', pebble: '🦴', puddle: '🌽', blobby: '🫐', kitkit: '🐟', beany: '🍯', minty: '🧀',
    sparky: '🍇', jelly: '🍬', coral: '🐟', hoot: '🍒', zippy: '🍏', cocoa: '🍃', lemon: '🌼', berry: '🍉',
    nova: '🧁', drako: '🌶️', cloudy: '🍦', starla: '🍪', aqua: '🦐', pandy: '🎋', gem: '💎', luna: '🌸' };

  let uid = 0;

  // mood: 'happy' | 'wow' | 'sleep'
  // Drawn in a soft "3D toy" style: shaded body, colored outline, big glossy eyes.
  function svg(id, opts = {}) {
    const c = byId[id];
    const k = 'c' + (++uid);
    const mood = opts.mood || 'happy';
    const silhouette = opts.locked;
    const base = silhouette ? '#b9b3c9' : c.body;
    const isPale = parseInt(base.slice(1, 3), 16) > 235 && parseInt(base.slice(3, 5), 16) > 235 && parseInt(base.slice(5, 7), 16) > 235;
    const line = silhouette ? '#9a93ad' : isPale ? '#9b8fbf' : darker(base, 85);
    const shade = isPale ? '#dcd6ee' : darker(base, 35);
    const hi = lighter(base, 60);
    const eyeDark = '#2b2340';

    const defs = `<defs>
      <radialGradient id="${k}b" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="${hi}"/><stop offset=".55" stop-color="${base}"/><stop offset="1" stop-color="${shade}"/></radialGradient>
      <radialGradient id="${k}y" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="${silhouette ? base : c.belly}"/></radialGradient>
      <linearGradient id="${k}e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${eyeDark}"/><stop offset="1" stop-color="#5a4b8a"/></linearGradient>
      <radialGradient id="${k}k" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff7fa8" stop-opacity=".75"/><stop offset="1" stop-color="#ff7fa8" stop-opacity="0"/></radialGradient>
    </defs>`;

    let eyes;
    if (mood === 'laugh') {
      eyes = `<path d="M32 58 q7 -9 14 0 M54 58 q7 -9 14 0" stroke="${eyeDark}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    } else if (mood === 'love') {
      eyes = [39, 61].map(x => `<path d="M${x} 62 l-7 -7 a4 4 0 0 1 7 -5 a4 4 0 0 1 7 5 z" fill="#ff3d7f" stroke="#c2185b" stroke-width="1.2"/><circle cx="${x - 3}" cy="53" r="1.4" fill="#fff"/>`).join('');
    } else if (mood === 'sleep' || mood === 'chew') {
      eyes = `<path d="M33 57 q6 5 12 0 M55 57 q6 5 12 0" stroke="${eyeDark}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    } else {
      const ry = mood === 'wow' ? 9.5 : 8.5, rx = mood === 'wow' ? 7.5 : 6.8;
      eyes = [39, 61].map(x => `<ellipse cx="${x}" cy="56" rx="${rx}" ry="${ry}" fill="url(#${k}e)"/>
        <ellipse cx="${x + 2.2}" cy="${56 - ry * 0.42}" rx="${rx * 0.42}" ry="${ry * 0.36}" fill="#fff"/>
        <circle cx="${x - 2.4}" cy="${56 + ry * 0.45}" r="${rx * 0.2}" fill="#fff" opacity=".85"/>`).join('');
    }
    const mouth = mood === 'laugh' || mood === 'love'
      ? `<path d="M41 66 h18 q0 12 -9 12 q-9 0 -9 -12 z" fill="#7a1f3d" stroke="${eyeDark}" stroke-width="1.8" stroke-linejoin="round"/>
         <path d="M45 74 q5 -4 10 0 q-2 4 -5 4 q-3 0 -5 -4z" fill="#ff7096"/><path d="M42 66.5 h16 v2.5 h-16z" fill="#fff"/>`
      : mood === 'wow'
      ? `<path d="M45 68 q5 9 10 0 z" fill="#ff5d8f" stroke="${eyeDark}" stroke-width="1.8" stroke-linejoin="round"/>`
      : `<path d="M44.5 68 q2.75 3.5 5.5 0 q2.75 3.5 5.5 0" stroke="${eyeDark}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    // Chewing: puffed cheeks and a mouth that opens and closes (animated in CSS).
    const chew = `<ellipse cx="38" cy="70" rx="7.5" ry="6" fill="url(#${k}b)" class="cheek-l"/>
      <ellipse cx="62" cy="70" rx="7.5" ry="6" fill="url(#${k}b)" class="cheek-r"/>
      <g class="chew-mouth"><ellipse cx="50" cy="70" rx="5.5" ry="4" fill="#7a1f3d" stroke="${eyeDark}" stroke-width="1.8"/></g>`;
    const isBeak = c.id === 'puddle' || c.id === 'hoot';
    const beak = mood === 'chew'
      ? (isBeak ? `<g class="chew-mouth"><path d="M43 66 Q50 61 57 66 Q50 74 43 66 Z" fill="#ffad33" stroke="#c46f00" stroke-width="1.5"/></g>` : chew)
      : isBeak ? `<path d="M43 66 Q50 61 57 66 Q50 74 43 66 Z" fill="#ffad33" stroke="#c46f00" stroke-width="1.5"/>` : mouth;

    const earsColor = Object.assign({}, c, { body: silhouette ? base : c.body, belly: silhouette ? base : c.belly });
    let earPart = earsSvg(earsColor, line);
    if (silhouette) earPart = earPart.replace(/#ffd6e7|#ffd166|#ffb703|#ffe8a3|#b8f2ff|#5cbf60|#ff6fa5|#333/g, base);
    // Ears share the body's gradient so they look like one soft toy.
    earPart = earPart.split(`fill="${earsColor.body}"`).join(`fill="url(#${k}b)"`);

    const feet = `<ellipse cx="37" cy="91" rx="9" ry="5.5" fill="${shade}" stroke="${line}" stroke-width="2"/>
                  <ellipse cx="63" cy="91" rx="9" ry="5.5" fill="${shade}" stroke="${line}" stroke-width="2"/>`;
    const arms = `<ellipse cx="20" cy="70" rx="6" ry="9" fill="url(#${k}b)" stroke="${line}" stroke-width="2" transform="rotate(25 20 70)" class="arm-l"/>
                  <ellipse cx="80" cy="70" rx="6" ry="9" fill="url(#${k}b)" stroke="${line}" stroke-width="2" transform="rotate(-25 80 70)" class="arm-r"/>`;

    const face = silhouette ? '' : `
      ${patternSvg(c)}
      <ellipse cx="50" cy="77" rx="19" ry="13.5" fill="url(#${k}y)"/>
      <ellipse cx="28" cy="67" rx="7" ry="4.5" fill="url(#${k}k)" class="deco"/>
      <ellipse cx="72" cy="67" rx="7" ry="4.5" fill="url(#${k}k)" class="deco"/>
      <g class="eyes ${mood === 'happy' ? 'blink' : ''}" style="animation-delay:${(id.charCodeAt(0) % 7) * 0.6}s">${eyes}</g>
      ${beak}`;

    return `<svg viewBox="0 0 100 100" class="critter-svg" aria-label="${silhouette ? 'Unknown critter' : c.name}">
      ${defs}
      <ellipse cx="50" cy="96" rx="27" ry="4" fill="rgba(40,20,80,.16)" class="deco"/>
      <g class="body">
        ${feet}
        <g class="ears">${earPart}</g>
        ${arms}
        <ellipse cx="50" cy="61" rx="32" ry="31" fill="url(#${k}b)" stroke="${line}" stroke-width="2.6"/>
        <path d="M27 44 Q34 32 48 31" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".55" class="deco"/>
        ${face}
      </g>
      ${silhouette ? '<text x="50" y="70" font-size="28" text-anchor="middle" fill="#fff" font-weight="bold" font-family="Fredoka, sans-serif">?</text>' : ''}
    </svg>`;
  }

  // Picks a critter for a hatched egg. Unowned critters are more likely, so the album fills up.
  function rollHatch(owned, forceRarity) {
    const roll = Math.random() * 100;
    const rarity = forceRarity || (roll < 6 ? 3 : roll < 32 ? 2 : 1);
    const pool = LIST.filter(c => c.rarity === rarity);
    const fresh = pool.filter(c => !owned[c.id]);
    const pickFrom = fresh.length && Math.random() < 0.75 ? fresh : pool;
    return pickFrom[Math.floor(Math.random() * pickFrom.length)];
  }

  const LINES = ['Hi friend!', 'Yay!', 'I love this island!', 'Tickles!', 'Play with me!', 'You are awesome!', 'Wheee!', 'Hehe!', 'Best day ever!'];

  return { LIST, byId, svg, rollHatch, RARITY_NAME, LINES, FAV };
})();
