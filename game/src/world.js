// Mossback world data: one flooded open world, six drowned districts,
// bridges you can walk, a buoy route you can sail, and the slow ellipse
// Mossback himself walks with a lighthouse village on his shell.
export const WORLD = { w: 3800, h: 2600 };
export const VIEW = { w: 1280, h: 720 };

// Deterministic scatter so every run (and every screenshot) is the same world.
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export const DISTRICTS = [
  { id: 'quay', name: 'Lantern Quay', x: 640, y: 1780, rx: 430, ry: 300, grass: '#357a52', sand: '#e8cf92', roof: '#c94f42', kind: 'quay', good: 'salt fish', wants: 'ember ingots', blurb: 'Home dock. Your boat waits here.' },
  { id: 'market', name: 'Coral Market', x: 1280, y: 1020, rx: 400, ry: 285, grass: '#3d8f5c', sand: '#f0d69c', roof: '#e07b39', kind: 'market', good: 'coral charms', wants: 'fen flour', blurb: 'Striped stalls and tide-coral arches.' },
  { id: 'cathedral', name: 'Sunken Cathedral', x: 2080, y: 620, rx: 420, ry: 280, grass: '#3f8563', sand: '#e2cda2', roof: '#5b6fb8', kind: 'cathedral', good: 'bell bronze', wants: 'coral charms', blurb: 'The Dawn Bell sleeps in its tower.' },
  { id: 'fen', name: 'Windmill Fen', x: 3000, y: 880, rx: 430, ry: 300, grass: '#4b9757', sand: '#e9d298', roof: '#8a5aa8', kind: 'windmill', good: 'fen flour', wants: 'star charts', blurb: 'Three mills grind the sea wind.' },
  { id: 'foundry', name: 'Ember Foundry', x: 2920, y: 1900, rx: 440, ry: 310, grass: '#6d8a4c', sand: '#dec08a', roof: '#3c3f4a', kind: 'foundry', good: 'ember ingots', wants: 'bell bronze', blurb: 'Chimneys, anvils and bottled lightning.' },
  { id: 'observatory', name: 'Glass Observatory', x: 1620, y: 2100, rx: 430, ry: 300, grass: '#33856b', sand: '#e9d6a4', roof: '#2e8fa3', kind: 'observatory', good: 'star charts', wants: 'salt fish', blurb: 'A dome that watches the tide stars.' },
];
// Trade loop: every district sells one good and pays best for another, so
// the buoy route doubles as a merchant run between lantern runs.
export const SEA_LABELS = [
  { text: 'THE DROWNED REACH', x: 2130, y: 1160 },
  { text: 'Wispwater', x: 760, y: 560 },
  { text: 'the Sunken Shallows', x: 2220, y: 1560 },
  { text: 'Mossback\u2019s Ellipse', x: 2080, y: 2470 },
];

export const ISLETS = [
  { x: 420, y: 820, rx: 210, ry: 140 }, { x: 1080, y: 420, rx: 230, ry: 145 },
  { x: 2520, y: 1380, rx: 200, ry: 135 }, { x: 3520, y: 1500, rx: 215, ry: 150 },
  { x: 760, y: 2320, rx: 200, ry: 125 }, { x: 2380, y: 2280, rx: 230, ry: 140 },
  { x: 3380, y: 360, rx: 210, ry: 135 }, { x: 1900, y: 1400, rx: 150, ry: 100 },
];
export const ISLANDS = [...DISTRICTS, ...ISLETS.map((i) => ({ ...i, grass: '#45a06a', sand: '#ecd9a0' }))];

// Walkable rope-and-plank bridges between districts: [x1,y1,x2,y2].
export const BRIDGES = [
  [900, 1560, 1080, 1240], [1620, 880, 1780, 760], [2440, 700, 2640, 780],
  [3020, 1160, 2960, 1620], [2520, 2020, 2020, 2060], [1240, 2000, 1020, 1900],
  [560, 1500, 470, 960], [1900, 900, 1900, 1310],
];

// The golden buoy route: sail it, or follow it on the map.
export const ROUTE = DISTRICTS.map((d) => [d.x, d.y]);
export const BUOYS = [];
for (let i = 0; i < ROUTE.length; i++) {
  const [ax, ay] = ROUTE[i], [bx, by] = ROUTE[(i + 1) % ROUTE.length];
  for (let t = 0.18; t < 1; t += 0.16) BUOYS.push({ x: ax + (bx - ax) * t, y: ay + (by - ay) * t, phase: BUOYS.length * 0.7 });
}

// Mossback walks this ellipse forever, lighthouse and all.
export const MOSS_ROUTE = { cx: 1920, cy: 1420, rx: 1180, ry: 600 };
export function mossAt(angle) {
  return {
    x: MOSS_ROUTE.cx + Math.cos(angle) * MOSS_ROUTE.rx,
    y: MOSS_ROUTE.cy + Math.sin(angle) * MOSS_ROUTE.ry,
    heading: Math.atan2(Math.cos(angle) * MOSS_ROUTE.ry, -Math.sin(angle) * MOSS_ROUTE.rx),
  };
}

export const LANTERNS = DISTRICTS.map((d, i) => ({
  district: d.id, name: `${d.name} Lantern`, x: d.x + [150, -170, 190, -190, 200, -180][i], y: d.y + [-120, 90, 60, -60, -90, 70][i], lit: false,
}));

export const SHARDS = [
  [640, 1500], [1080, 1240], [1500, 760], [2080, 920], [2640, 780], [3260, 1240],
  [2960, 1620], [2380, 1960], [1620, 1820], [1020, 2050], [470, 960], [1900, 1400],
].map(([x, y], i) => ({ x, y, taken: false, phase: i * 0.9 }));

export const STRANDED = [
  { name: 'Pell the fisher', x: 420, y: 800, rescued: false, line: 'My raft is driftwood. Bless you, keeper!' },
  { name: 'Sister Wren', x: 2520, y: 1360, rescued: false, line: 'I rang a bucket for three days. Three!' },
  { name: 'Old Tam', x: 3520, y: 1480, rescued: false, line: 'Told the tide I would wait. It blinked first.' },
];

export const NPCS = [
  { name: 'Mira', home: 'quay', color: '#e2543e', line: 'Mossback passes the quay at dawn. Ride him!' },
  { name: 'Joss', home: 'quay', color: '#2e8fa3', line: 'Six lanterns, keeper. Then ring the Dawn Bell.' },
  { name: 'Ana', home: 'market', color: '#e0a039', line: 'Coral for your boat? No? A song, then.' },
  { name: 'Bram', home: 'market', color: '#5b6fb8', line: 'Storm wisps hate a lantern pulse. Space!' },
  { name: 'Noor', home: 'cathedral', color: '#8a5aa8', line: 'The bell only wakes for six lit lanterns.' },
  { name: 'Fenwick', home: 'fen', color: '#3f9e63', line: 'The mills turn even when the sea sleeps.' },
  { name: 'Ilsa', home: 'foundry', color: '#c94f42', line: 'We bottle lightning for Mossback\u2019s lamp.' },
  { name: 'Orin', home: 'observatory', color: '#2e6fa3', line: 'Press M. The whole drowned world, one map.' },
];

const rand = rng(20261224);
function scatter(count, minR, maxR) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const d = ISLANDS[Math.floor(rand() * ISLANDS.length)];
    const a = rand() * Math.PI * 2, r = minR + rand() * (maxR - minR);
    out.push({ x: d.x + Math.cos(a) * d.rx * r, y: d.y + Math.sin(a) * d.ry * r, s: 0.75 + rand() * 0.7, hue: rand() });
  }
  return out;
}
export const TREES = scatter(240, 0.25, 0.92);
export const FLOWERS = scatter(420, 0.1, 0.95);
export const ROCKS = scatter(90, 0.7, 1.05);
export const HOUSES = [];
for (const d of DISTRICTS) {
  const n = d.kind === 'quay' ? 7 : 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rand() * 0.5;
    HOUSES.push({ x: d.x + Math.cos(a) * d.rx * (0.42 + rand() * 0.3), y: d.y + Math.sin(a) * d.ry * (0.42 + rand() * 0.3), roof: d.roof, s: 0.85 + rand() * 0.45, flip: rand() > 0.5 });
  }
}
export const WAVES = [];
for (let i = 0; i < 520; i++) WAVES.push({ x: rand() * WORLD.w, y: rand() * WORLD.h, len: 22 + rand() * 46, phase: rand() * 6.28 });
// Ground texture: meadow patches, reed beds and dusk sparkles on the water,
// all seeded so the world (and every screenshot) is identical each run.
export const PATCHES = scatter(340, 0.05, 0.96);
export const REEDS = scatter(150, 0.78, 1.0);
export const SPARKLES = [];
for (let i = 0; i < 420; i++) SPARKLES.push({ x: rand() * WORLD.w, y: rand() * WORLD.h, phase: rand() * 6.28, s: 0.6 + rand() });
export const FISHING_SPOTS = [
  { x: 1000, y: 640, name: 'Wispwater shoal' }, { x: 2520, y: 1120, name: 'cathedral deep' },
  { x: 2320, y: 1780, name: 'ellipse crossing' }, { x: 860, y: 2140, name: 'quay roadstead' },
  { x: 3300, y: 1620, name: 'foundry lee' },
];

export function onIsland(x, y, pad = 0) {
  return ISLANDS.some((d) => ((x - d.x) / (d.rx + pad)) ** 2 + ((y - d.y) / (d.ry + pad)) ** 2 < 1);
}
function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
}
export function onBridge(x, y) { return BRIDGES.some(([a, b, c, d]) => distToSegment(x, y, a, b, c, d) < 34); }
export function walkable(x, y) { return onIsland(x, y, -6) || onBridge(x, y); }
export function sailable(x, y) { return !onIsland(x, y, -26); }
export function nearestLand(x, y) {
  for (let r = 30; r < 700; r += 26) {
    for (let a = 0; a < Math.PI * 2; a += 0.35) {
      const nx = x + Math.cos(a) * r, ny = y + Math.sin(a) * r;
      if (walkable(nx, ny)) return { x: nx, y: ny };
    }
  }
  return { x: 640, y: 1780 };
}
export function districtAt(x, y) {
  let best = null, bd = 1e9;
  for (const d of DISTRICTS) { const dist = Math.hypot(x - d.x, y - d.y); if (dist < bd) { bd = dist; best = d; } }
  return bd < 560 ? best : null;
}
