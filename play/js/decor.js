// Island decorations, bought with stars. Bigger areas of the island open up as
// more critters move in: Beach (start), Forest (8 friends), Rainbow Hill (16 friends).
const Decor = (() => {
  const AREAS = [
    { id: 1, name: 'Beach', need: 0 },
    { id: 2, name: 'Forest', need: 8 },
    { id: 3, name: 'Rainbow Hill', need: 16 },
  ];

  const ITEMS = [
    // Beach
    ['palm', '🌴', 2, 1], ['shell', '🐚', 1, 1], ['umbrella', '⛱️', 3, 1], ['sandcastle', '🏰', 6, 1],
    ['crab', '🦀', 2, 1], ['starfish', '⭐', 1, 1], ['boat', '⛵', 5, 1], ['ball', '🏐', 2, 1],
    ['hibiscus', '🌺', 1, 1], ['coconut', '🥥', 1, 1], ['tent', '⛺', 4, 1], ['kite', '🪁', 3, 1],
    ['bucket', '🪣', 1, 1],
    // Forest
    ['tree', '🌳', 2, 2], ['pine', '🌲', 2, 2], ['mushroom', '🍄', 2, 2], ['sunflower', '🌻', 2, 2],
    ['tulip', '🌷', 1, 2], ['house', '🏡', 8, 2], ['hut', '🛖', 6, 2], ['log', '🪵', 1, 2],
    ['apple', '🍎', 1, 2], ['beehive', '🍯', 3, 2], ['butterfly', '🦋', 3, 2], ['snail', '🐌', 2, 2],
    ['rock', '🪨', 1, 2], ['bench', '🪑', 2, 2],
    // Rainbow Hill
    ['rainbow', '🌈', 8, 3], ['fountain', '⛲', 8, 3], ['carousel', '🎠', 10, 3], ['ferris', '🎡', 12, 3],
    ['circus', '🎪', 10, 3], ['balloon', '🎈', 2, 3], ['gift', '🎁', 3, 3], ['cake', '🎂', 4, 3],
    ['crystal', '💎', 6, 3], ['castle', '🏯', 15, 3], ['star2', '🌟', 4, 3], ['moon', '🌙', 5, 3],
    ['candy', '🍭', 2, 3],
  ].map(([id, icon, cost, area]) => ({ id, icon, cost, area }));

  const byId = Object.fromEntries(ITEMS.map(i => [i.id, i]));

  function friends() {
    return Object.keys(Store.get().critters).length;
  }

  function areaLevel() {
    const f = friends();
    return AREAS.filter(a => f >= a.need).length;
  }

  return { AREAS, ITEMS, byId, areaLevel, friends };
})();
