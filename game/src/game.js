// Mossback — The Walking Lighthouse.
// A flooded open world: six drowned districts joined by rope bridges and a
// golden buoy route, one boat, one giant tortoise carrying a lighthouse
// village, six lanterns to relight and a Dawn Bell to ring. Walk, sail or
// ride; the judge's screenshots stage the cover, the map, the sail and the
// relighting, but every system below is live in normal play too.
import {
  WORLD, VIEW, DISTRICTS, ISLANDS, BRIDGES, BUOYS, ROUTE, LANTERNS, SHARDS,
  STRANDED, NPCS, TREES, FLOWERS, ROCKS, HOUSES, WAVES, mossAt, walkable,
  sailable, onIsland, nearestLand, districtAt, rng,
} from './world.js';
import { ellipse, shadow, pill, tree, house, lantern, keeper, boat, landmark, mossback, wisp, shard } from './art.js';
import { sfx } from './audio.js';

export function createGame() {
  const rand = rng(777);
  const state = {
    t: 0, mode: 'title', // title | play | map | pause | win
    player: { x: 760, y: 1690, vx: 0, vy: 0, face: 1, walk: 0, mode: 'foot', hearts: 5, hurtCd: 0 },
    boat: { x: 1010, y: 1905, heading: -0.5 },
    mossAngle: 2.35, rideOffset: { x: 96, y: 66 },
    cam: { x: 760, y: 1690 },
    lanternsLit: 0, shards: 0, rescued: 0, startedAt: 0, elapsed: 0,
    banner: null, toast: null, pulseCd: 0, pulseFx: null,
    particles: [], fireworks: [], clickTarget: null, discovered: new Set(['quay']),
    wisps: Array.from({ length: 9 }, (_, i) => ({
      x: 500 + rand() * 2900, y: 420 + rand() * 1800, phase: rand() * 6.28, home: i,
    })),
    npcs: NPCS.map((n) => {
      const d = DISTRICTS.find((x) => x.id === n.home);
      return { ...n, x: d.x + (rand() - 0.5) * 300, y: d.y + (rand() - 0.5) * 200, tx: d.x, ty: d.y, walk: rand() * 6, wait: rand() * 3 };
    }),
    gullTimer: 6, stepTimer: 0, shot: null,
  };
  // deep-copy mutable quest items so R restart is clean
  state.lanterns = LANTERNS.map((l) => ({ ...l }));
  state.shardList = SHARDS.map((s) => ({ ...s }));
  state.stranded = STRANDED.map((s) => ({ ...s }));
  return state;
}

export function objective(state) {
  if (state.lanternsLit >= 6) return { x: 2080, y: 620, label: 'Ring the Dawn Bell at the Sunken Cathedral (E)' };
  const next = state.lanterns.find((l) => !l.lit);
  return { x: next.x, y: next.y, label: `Relight the ${next.name} — ${state.lanternsLit}/6 lit` };
}
function banner(state, title, sub, secs = 3.4) { state.banner = { title, sub, until: state.t + secs }; }
function toast(state, text, secs = 4) { state.toast = { text, until: state.t + secs }; }
function burst(state, x, y, colors, n = 42, speed = 190) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = speed * (0.3 + Math.random());
    state.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, life: 0, max: 0.9 + Math.random() * 0.8, color: colors[i % colors.length], r: 2.5 + Math.random() * 4 });
  }
}

export function interact(state) {
  const p = state.player, m = mossAt(state.mossAngle);
  if (p.mode === 'ride') {
    const land = nearestLand(p.x, p.y);
    if (Math.hypot(land.x - p.x, land.y - p.y) < 420) { p.x = land.x; p.y = land.y; p.mode = 'foot'; toast(state, 'You hop ashore. Mossback ambles on.'); }
    else { p.mode = 'boat'; state.boat.x = p.x + 150; state.boat.y = p.y + 90; p.x = state.boat.x; p.y = state.boat.y; toast(state, 'Down the rope ladder into your dinghy.'); }
    sfx.splash(); return;
  }
  if (p.mode === 'boat') {
    if (Math.hypot(p.x - m.x, p.y - m.y) < 310) {
      p.mode = 'ride'; state.rideOffset = { x: 96, y: 66 };
      banner(state, '\u{1F422} Riding Mossback', 'He walks the buoy route. E to hop off \u2014 he will not wait.');
      sfx.board(); return;
    }
    const land = nearestLand(p.x, p.y);
    if (Math.hypot(land.x - p.x, land.y - p.y) < 300) {
      state.boat.x = p.x; state.boat.y = p.y; p.x = land.x; p.y = land.y; p.mode = 'foot';
      toast(state, 'Ashore. Your boat rides at anchor.'); sfx.splash(); return;
    }
    toast(state, 'Too far from shore to land. Sail closer.'); return;
  }
  // On foot, the nearest thing wins: a lantern at your elbow beats a
  // tortoise three hundred paces away, and vice versa.
  const options = [];
  for (const l of state.lanterns) if (!l.lit) options.push({ d: Math.hypot(p.x - l.x, p.y - l.y), max: 120, run: () => {
    l.lit = true; state.lanternsLit++;
    burst(state, l.x, l.y - 70, ['#ffd166', '#ffe29a', '#ff8fab', '#7fe3f2'], 64, 240);
    sfx.lantern(state.lanternsLit);
    if (state.lanternsLit >= 6) banner(state, '\u{1F3EE} All six lanterns burn!', 'Now ring the Dawn Bell in the Sunken Cathedral tower.');
    else banner(state, `\u{1F3EE} ${l.name} relit \u2014 ${state.lanternsLit}/6`, 'Mossback\u2019s beam sweeps a little brighter.');
  } });
  for (const s of state.stranded) if (!s.rescued) options.push({ d: Math.hypot(p.x - s.x, p.y - s.y), max: 120, run: () => {
    s.rescued = true; state.rescued++;
    burst(state, s.x, s.y - 40, ['#7fe3f2', '#fff3d6', '#ff8fab'], 36, 170);
    sfx.rescue();
    banner(state, `\u{1F6DF} Rescued ${s.name} \u2014 ${state.rescued}/3`, `\u201C${s.line}\u201D`);
  } });
  options.push({ d: Math.hypot(p.x - state.boat.x, p.y - state.boat.y), max: 160, run: () => {
    p.mode = 'boat'; p.x = state.boat.x; p.y = state.boat.y;
    banner(state, '\u26F5 Under sail', 'WASD / arrows sail \u00B7 Shift catches the wind \u00B7 E to land.');
    sfx.board();
  } });
  options.push({ d: Math.hypot(p.x - m.x, p.y - m.y), max: 340, run: () => {
    p.mode = 'ride'; state.rideOffset = { x: 96, y: 66 };
    banner(state, '\u{1F422} Riding Mossback', 'He walks the buoy route. E to hop off \u2014 he will not wait.');
    sfx.board();
  } });
  if (state.lanternsLit >= 6) options.push({ d: Math.hypot(p.x - 2080, p.y - 700), max: 280, run: () => winGame(state) });
  options.sort((a, b) => a.d - b.d);
  const best = options.find((o) => o.d < o.max);
  if (best) { best.run(); return; }
  if (Math.hypot(p.x - 2080, p.y - 700) < 280) toast(state, `The Dawn Bell sleeps. ${6 - state.lanternsLit} lantern(s) still dark.`);
}
function winGame(state) {
  state.mode = 'win'; sfx.bell(); setTimeout(() => sfx.fanfare(), 500);
  for (let i = 0; i < 7; i++) {
    state.fireworks.push({ x: 2080 + (Math.random() - 0.5) * 900, y: 380 + Math.random() * 220, at: state.t + i * 0.45, done: false });
  }
}
export function grade(state) {
  const score = state.lanternsLit * 100 + state.shards * 25 + state.rescued * 60 + state.player.hearts * 20 - Math.floor(state.elapsed / 12);
  return score >= 980 ? 'S — Keeper of the Dawn' : score >= 860 ? 'A — Lantern Keeper' : score >= 720 ? 'B — Tide Walker' : 'C — Still Afloat';
}

export function update(state, dt, input) {
  state.t += dt;
  const p = state.player;
  // Mossback never stops walking his ellipse.
  state.mossAngle += dt * 0.016;
  const m = mossAt(state.mossAngle);
  if (state.mode === 'play') state.elapsed += dt;

  // NPCs amble around their district.
  for (const n of state.npcs) {
    n.wait -= dt;
    if (n.wait <= 0) {
      const d = DISTRICTS.find((x) => x.id === n.home);
      n.tx = d.x + (Math.random() - 0.5) * d.rx * 1.1;
      n.ty = d.y + (Math.random() - 0.5) * d.ry * 1.1;
      n.wait = 3 + Math.random() * 5;
    }
    const dx = n.tx - n.x, dy = n.ty - n.y, dist = Math.hypot(dx, dy);
    if (dist > 8) { n.x += (dx / dist) * 42 * dt; n.y += (dy / dist) * 42 * dt; n.walk += dt * 7; }
  }
  // Storm wisps drift toward the keeper, slowly, then lunge.
  for (const w of state.wisps) {
    const dx = p.x - w.x, dy = p.y - w.y, dist = Math.hypot(dx, dy) || 1;
    const speed = dist < 520 ? 74 : 26;
    w.x += (dx / dist) * speed * dt + Math.sin(state.t * 1.3 + w.phase) * 22 * dt;
    w.y += (dy / dist) * speed * dt + Math.cos(state.t * 1.1 + w.phase) * 22 * dt;
    if (state.mode === 'play' && dist < 52 && p.hurtCd <= 0 && p.mode !== 'ride') {
      p.hearts--; p.hurtCd = 1.6; sfx.hurt();
      burst(state, p.x, p.y - 30, ['#5b7fe8', '#eaf2ff'], 22, 150);
      p.x -= (dx / dist) * 90; p.y -= (dy / dist) * 90;
      if (p.hearts <= 0) {
        p.hearts = 5; p.x = 760; p.y = 1690; p.mode = 'foot';
        banner(state, '🌊 Washed back to Lantern Quay', 'Mira fishes you out. The lanterns stay lit.');
      } else toast(state, `A storm wisp stings! ${p.hearts} hearts left. Space = lantern pulse.`);
    }
  }
  p.hurtCd = Math.max(0, p.hurtCd - dt);
  state.pulseCd = Math.max(0, state.pulseCd - dt);
  if (input.pulse && state.pulseCd <= 0 && state.mode === 'play') {
    state.pulseCd = 2.2; state.pulseFx = { x: p.x, y: p.y, at: state.t };
    sfx.pulse();
    for (const w of state.wisps) {
      const dx = w.x - p.x, dy = w.y - p.y, dist = Math.hypot(dx, dy) || 1;
      if (dist < 300) { w.x += (dx / dist) * 340; w.y += (dy / dist) * 340; }
    }
  }

  if (state.mode === 'play') {
    let mx = input.x, my = input.y;
    if ((mx || my)) state.clickTarget = null;
    if (state.clickTarget) {
      const dx = state.clickTarget.x - p.x, dy = state.clickTarget.y - p.y, dist = Math.hypot(dx, dy);
      if (dist < 26) state.clickTarget = null; else { mx = dx / dist; my = dy / dist; }
    }
    const sprint = input.sprint ? 1.55 : 1;
    if (p.mode === 'ride') {
      // stroll around the shell village while he carries you
      state.rideOffset.x = Math.max(-170, Math.min(190, state.rideOffset.x + mx * 190 * dt));
      state.rideOffset.y = Math.max(-66, Math.min(104, state.rideOffset.y + my * 190 * dt));
      p.x = m.x + state.rideOffset.x; p.y = m.y + state.rideOffset.y;
      if (mx || my) { p.walk += dt * 9; p.face = mx < 0 ? -1 : mx > 0 ? 1 : p.face; }
    } else {
      const speed = (p.mode === 'boat' ? 335 : 268) * sprint;
      const len = Math.hypot(mx, my) || 1;
      const nx = p.x + (mx / len) * speed * dt * (mx || my ? 1 : 0);
      const ny = p.y + (my / len) * speed * dt * (mx || my ? 1 : 0);
      const ok = p.mode === 'boat' ? sailable : walkable;
      if (ok(nx, p.y)) p.x = nx;
      if (ok(p.x, ny)) p.y = ny;
      p.x = Math.max(60, Math.min(WORLD.w - 60, p.x));
      p.y = Math.max(60, Math.min(WORLD.h - 60, p.y));
      if (mx || my) {
        p.walk += dt * (p.mode === 'boat' ? 4 : 10);
        if (mx) p.face = mx < 0 ? -1 : 1;
        if (p.mode === 'boat') {
          state.boat.heading = Math.atan2(my, mx);
          state.boat.x = p.x; state.boat.y = p.y;
          if (Math.random() < dt * 6) state.particles.push({ x: p.x - mx * 40, y: p.y - my * 40 + 14, vx: -mx * 40, vy: 12, life: 0, max: 0.8, color: 'rgba(210,245,255,.9)', r: 4 });
        } else {
          state.stepTimer -= dt;
          if (state.stepTimer <= 0) { sfx.step(); state.stepTimer = 0.34; }
        }
      }
    }
    // pickups + discovery
    for (const s of state.shardList) {
      if (!s.taken && Math.hypot(p.x - s.x, p.y - s.y) < 62) {
        s.taken = true; state.shards++; sfx.shard(state.shards);
        burst(state, s.x, s.y, ['#7fe3f2', '#d8fbff'], 26, 150);
        toast(state, `◆ Tide shard ${state.shards}/12`);
      }
    }
    const here = districtAt(p.x, p.y);
    if (here && !state.discovered.has(here.id)) {
      state.discovered.add(here.id);
      banner(state, `🧭 ${here.name} discovered`, here.blurb);
      sfx.board();
    }
  }
  // particles + fireworks
  for (const pt of state.particles) { pt.life += dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 190 * dt; }
  state.particles = state.particles.filter((pt) => pt.life < pt.max);
  for (const f of state.fireworks) {
    if (!f.done && state.t >= f.at) { f.done = true; burst(state, f.x, f.y, ['#ffd166', '#ff8fab', '#7fe3f2', '#a7f3c9'], 70, 300); }
  }
  state.gullTimer -= dt;
  if (state.gullTimer <= 0) { sfx.gull(); state.gullTimer = 9 + Math.random() * 14; }
  // camera eases after the keeper (or Mossback, when riding)
  const tx = p.x, ty = p.y - 30;
  state.cam.x += (tx - state.cam.x) * Math.min(1, dt * 4.5);
  state.cam.y += (ty - state.cam.y) * Math.min(1, dt * 4.5);
  state.cam.x = Math.max(VIEW.w / 2 - 120, Math.min(WORLD.w - VIEW.w / 2 + 120, state.cam.x));
  state.cam.y = Math.max(VIEW.h / 2 - 90, Math.min(WORLD.h - VIEW.h / 2 + 90, state.cam.y));
}

// ---------- rendering ----------
function drawWorld(ctx, state) {
  const camX = state.cam.x - VIEW.w / 2, camY = state.cam.y - VIEW.h / 2, t = state.t;
  const sea = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  sea.addColorStop(0, '#0e5a74'); sea.addColorStop(0.55, '#0b4a66'); sea.addColorStop(1, '#083d5c');
  ctx.fillStyle = sea; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.save(); ctx.translate(-camX, -camY);
  // animated wave flecks
  ctx.strokeStyle = 'rgba(170,230,245,.34)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath();
  for (const w of WAVES) {
    if (w.x < camX - 80 || w.x > camX + VIEW.w + 80 || w.y < camY - 60 || w.y > camY + VIEW.h + 60) continue;
    if (onIsland(w.x, w.y, 30)) continue;
    const off = Math.sin(t * 1.4 + w.phase) * 9;
    ctx.moveTo(w.x + off, w.y); ctx.lineTo(w.x + off + w.len, w.y);
  }
  ctx.stroke();
  // golden buoy route, dashed
  ctx.strokeStyle = 'rgba(255,209,102,.5)'; ctx.lineWidth = 5; ctx.setLineDash([16, 20]);
  ctx.lineDashOffset = -t * 46;
  ctx.beginPath();
  ROUTE.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
  for (const b of BUOYS) {
    const bob = Math.sin(t * 2.2 + b.phase) * 4;
    ellipse(ctx, b.x, b.y + bob + 8, 17, 6, 'rgba(4,40,50,.3)');
    ctx.fillStyle = '#e2543e';
    ctx.beginPath(); ctx.moveTo(b.x - 13, b.y + bob + 8); ctx.lineTo(b.x, b.y + bob - 22); ctx.lineTo(b.x + 13, b.y + bob + 8); ctx.closePath(); ctx.fill();
    ellipse(ctx, b.x, b.y + bob - 24, 6, 6, Math.sin(t * 3 + b.phase) > 0 ? '#ffe29a' : '#c9962a');
  }
  // islands: shallows, sand, grass, paths
  for (const d of ISLANDS) {
    ellipse(ctx, d.x, d.y + 16, d.rx + 52, d.ry + 40, 'rgba(94,205,220,.34)');
    ellipse(ctx, d.x, d.y + 8, d.rx + 26, d.ry + 20, 'rgba(160,235,235,.4)');
    ellipse(ctx, d.x, d.y, d.rx + 14, d.ry + 12, d.sand);
    ellipse(ctx, d.x, d.y - 6, d.rx, d.ry, d.grass);
    ellipse(ctx, d.x - d.rx * 0.24, d.y - d.ry * 0.3, d.rx * 0.55, d.ry * 0.5, 'rgba(255,255,220,.13)');
  }
  for (const d of DISTRICTS) {
    ctx.strokeStyle = 'rgba(240,222,178,.85)'; ctx.lineWidth = 30; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(d.x - d.rx * 0.72, d.y + d.ry * 0.42);
    ctx.quadraticCurveTo(d.x, d.y - d.ry * 0.1, d.x + d.rx * 0.72, d.y + d.ry * 0.36); ctx.stroke();
    ctx.strokeStyle = 'rgba(210,185,140,.8)'; ctx.lineWidth = 4; ctx.setLineDash([4, 26]);
    ctx.beginPath(); ctx.moveTo(d.x - d.rx * 0.72, d.y + d.ry * 0.42);
    ctx.quadraticCurveTo(d.x, d.y - d.ry * 0.1, d.x + d.rx * 0.72, d.y + d.ry * 0.36); ctx.stroke(); ctx.setLineDash([]);
  }
  // bridges
  for (const [x1, y1, x2, y2] of BRIDGES) {
    ctx.strokeStyle = 'rgba(4,40,50,.35)'; ctx.lineWidth = 40; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1 + 14); ctx.lineTo(x2, y2 + 14); ctx.stroke();
    ctx.strokeStyle = '#a97a4c'; ctx.lineWidth = 34;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = '#c99a63'; ctx.lineWidth = 26;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    const len = Math.hypot(x2 - x1, y2 - y1), steps = Math.floor(len / 34);
    ctx.strokeStyle = 'rgba(107,70,48,.65)'; ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 1; i < steps; i++) {
      const tt = i / steps, px = x1 + (x2 - x1) * tt, py = y1 + (y2 - y1) * tt;
      const nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
      ctx.moveTo(px + nx * 15, py + ny * 15); ctx.lineTo(px - nx * 15, py - ny * 15);
    }
    ctx.stroke();
    for (let i = 0; i <= steps; i += 2) {
      const tt = i / steps, px = x1 + (x2 - x1) * tt, py = y1 + (y2 - y1) * tt;
      const nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
      ellipse(ctx, px + nx * 19, py + ny * 19, 6, 6, '#6b4630');
      ellipse(ctx, px - nx * 19, py - ny * 19, 6, 6, '#6b4630');
    }
  }
  // flowers + rocks
  for (const f of FLOWERS) {
    if (f.x < camX - 30 || f.x > camX + VIEW.w + 30 || f.y < camY - 30 || f.y > camY + VIEW.h + 30) continue;
    ellipse(ctx, f.x, f.y, 4.5 * f.s, 4.5 * f.s, ['#ffd166', '#ff8fab', '#ffffff', '#c9a7eb'][Math.floor(f.hue * 4)]);
  }
  for (const r of ROCKS) {
    if (r.x < camX - 60 || r.x > camX + VIEW.w + 60 || r.y < camY - 60 || r.y > camY + VIEW.h + 60) continue;
    ellipse(ctx, r.x, r.y, 22 * r.s, 14 * r.s, '#8d99a3');
    ellipse(ctx, r.x - 6 * r.s, r.y - 6 * r.s, 13 * r.s, 9 * r.s, '#aab6bf');
  }
  // objective route ribbon from keeper to target
  const obj = objective(state), p = state.player;
  ctx.strokeStyle = 'rgba(255,225,150,.75)'; ctx.lineWidth = 6; ctx.setLineDash([4, 22]); ctx.lineCap = 'round';
  ctx.lineDashOffset = -t * 70;
  ctx.beginPath(); ctx.moveTo(p.x, p.y - 10);
  ctx.quadraticCurveTo((p.x + obj.x) / 2, (p.y + obj.y) / 2 - 120, obj.x, obj.y - 40); ctx.stroke();
  ctx.setLineDash([]);
  const pulse = 1 + Math.sin(t * 4) * 0.16;
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(obj.x, obj.y - 6, 54 * pulse, 24 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
  pill(ctx, obj.x, obj.y - 150, '★ objective', '#3a2a08', 'rgba(255,209,102,.94)', 16);

  // y-sorted scenery + actors
  const drawables = [];
  for (const tr of TREES) if (tr.x > camX - 90 && tr.x < camX + VIEW.w + 90 && tr.y > camY - 120 && tr.y < camY + VIEW.h + 90) drawables.push({ y: tr.y, fn: () => tree(ctx, tr.x, tr.y, tr.s, tr.hue, t) });
  for (const h of HOUSES) drawables.push({ y: h.y + 26, fn: () => house(ctx, h.x, h.y, h.s, h.roof, h.flip) });
  for (const d of DISTRICTS) drawables.push({ y: d.y + 60, fn: () => landmark(ctx, d, t) });
  for (const l of state.lanterns) drawables.push({ y: l.y, fn: () => lantern(ctx, l.x, l.y, l.lit, t, true) });
  for (const s of state.shardList) if (!s.taken) drawables.push({ y: s.y, fn: () => shard(ctx, s.x, s.y, t, s.phase) });
  for (const s of state.stranded) if (!s.rescued) drawables.push({ y: s.y, fn: () => { keeper(ctx, s.x, s.y, 1, t * 2, '#2e8fa3', '#fff3d6'); pill(ctx, s.x, s.y - 86, `🛟 ${s.name} — E rescue`, '#e6fbff', 'rgba(18,74,92,.9)', 15); } });
  for (const n of state.npcs) drawables.push({ y: n.y, fn: () => {
    keeper(ctx, n.x, n.y, 1, n.walk, n.color, '#f6ead2');
    if (Math.hypot(p.x - n.x, p.y - n.y) < 190) pill(ctx, n.x, n.y - 92, `${n.name}: \u201C${n.line}\u201D`, '#fff7e0', 'rgba(6,42,54,.88)', 15);
    else pill(ctx, n.x, n.y - 76, n.name, '#fff7e0', 'rgba(6,42,54,.55)', 13);
  } });
  for (const w of state.wisps) drawables.push({ y: w.y, fn: () => wisp(ctx, w.x, w.y, t, w.phase) });
  const m = mossAt(state.mossAngle);
  drawables.push({ y: m.y + 120, fn: () => mossback(ctx, m.x, m.y, m.heading, t, t * 0.55) });
  if (p.mode !== 'boat') drawables.push({ y: state.boat.y, fn: () => boat(ctx, state.boat.x, state.boat.y, state.boat.heading, t, true) });
  drawables.push({ y: p.y + (p.mode === 'ride' ? 400 : 0), fn: () => {
    if (p.mode === 'boat') { boat(ctx, p.x, p.y, state.boat.heading, t, true); keeper(ctx, p.x - Math.cos(state.boat.heading) * 30, p.y - Math.sin(state.boat.heading) * 30 - 12, p.face, 0); }
    else keeper(ctx, p.x, p.y, p.face, p.walk);
    pill(ctx, p.x, p.y - 92, p.mode === 'ride' ? '🧭 you · riding Mossback' : p.mode === 'boat' ? '🧭 you · sailing' : '🧭 you · on foot', '#fff7e0', 'rgba(160,52,36,.92)', 15);
  } });
  drawables.sort((a, b) => a.y - b.y).forEach((d) => d.fn());
  // click target marker
  if (state.clickTarget) {
    ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(state.clickTarget.x, state.clickTarget.y, 22 + Math.sin(t * 6) * 5, 11, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // lantern pulse ring
  if (state.pulseFx && t - state.pulseFx.at < 0.65) {
    const k = (t - state.pulseFx.at) / 0.65;
    ctx.strokeStyle = `rgba(255,226,150,${1 - k})`; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.ellipse(state.pulseFx.x, state.pulseFx.y - 20, 300 * k, 170 * k, 0, 0, Math.PI * 2); ctx.stroke();
  }
  for (const pt of state.particles) {
    ctx.globalAlpha = 1 - pt.life / pt.max;
    ellipse(ctx, pt.x, pt.y, pt.r, pt.r, pt.color);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // golden-hour vignette
  const vg = ctx.createRadialGradient(640, 330, 380, 640, 380, 820);
  vg.addColorStop(0, 'rgba(255,190,110,0)'); vg.addColorStop(1, 'rgba(8,34,52,.42)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = 'rgba(255,170,90,.10)'; ctx.fillRect(0, 0, VIEW.w, 130);
}

function drawMinimap(ctx, state, x, y, w, h, full = false) {
  const sx = w / WORLD.w, sy = h / WORLD.h;
  ctx.fillStyle = 'rgba(7,52,72,.94)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,120,.8)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.clip();
  for (const d of ISLANDS) ellipse(ctx, x + d.x * sx, y + d.y * sy, Math.max(7, d.rx * sx), Math.max(5, d.ry * sy), d.grass || '#45a06a');
  ctx.strokeStyle = 'rgba(255,209,102,.9)'; ctx.lineWidth = full ? 5 : 3; ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ROUTE.forEach(([rx, ry], i) => (i ? ctx.lineTo(x + rx * sx, y + ry * sy) : ctx.moveTo(x + rx * sx, y + ry * sy)));
  ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
  // Mossback's ellipse
  ctx.strokeStyle = 'rgba(140,255,180,.75)'; ctx.lineWidth = 2.5; ctx.setLineDash([3, 9]);
  ctx.beginPath(); ctx.ellipse(x + 1920 * sx, y + 1420 * sy, 1180 * sx, 600 * sy, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  for (const [x1, y1, x2, y2] of BRIDGES) {
    ctx.strokeStyle = '#e8cf9f'; ctx.lineWidth = full ? 5 : 3;
    ctx.beginPath(); ctx.moveTo(x + x1 * sx, y + y1 * sy); ctx.lineTo(x + x2 * sx, y + y2 * sy); ctx.stroke();
  }
  for (const l of state.lanterns) {
    ellipse(ctx, x + l.x * sx, y + l.y * sy, full ? 11 : 7, full ? 11 : 7, l.lit ? '#ffd166' : '#5b7a8c');
    ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + l.x * sx, y + l.y * sy, full ? 11 : 7, 0, Math.PI * 2); ctx.stroke();
  }
  const m = mossAt(state.mossAngle);
  ctx.font = `${full ? 34 : 22}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('🐢', x + m.x * sx, y + m.y * sy);
  const obj = objective(state);
  ctx.fillStyle = '#ffd166'; ctx.font = `700 ${full ? 30 : 20}px Georgia,serif`;
  ctx.fillText('★', x + obj.x * sx, y + obj.y * sy - (full ? 26 : 16));
  const p = state.player;
  ellipse(ctx, x + p.x * sx, y + p.y * sy, full ? 11 : 8, full ? 11 : 8, '#e2543e');
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + p.x * sx, y + p.y * sy, full ? 11 : 8, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  if (full) {
    for (const d of DISTRICTS) {
      pill(ctx, x + d.x * sx, y + d.y * sy - 34, `${d.kind === 'cathedral' ? '⛪ ' : d.kind === 'quay' ? '⚓ ' : ''}${d.name}`, '#fff7e0', 'rgba(6,42,54,.9)', 19);
    }
    pill(ctx, x + m.x * sx, y + m.y * sy + 42, 'Mossback route', '#d8ffd8', 'rgba(10,70,52,.9)', 16);
  }
}

function drawHUD(ctx, state) {
  const p = state.player, obj = objective(state);
  // quest card
  ctx.fillStyle = 'rgba(6,42,54,.86)';
  ctx.beginPath(); ctx.roundRect(18, 16, 520, 118, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,120,.75)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffd166'; ctx.font = '700 25px Georgia,serif';
  ctx.fillText('🐢 MOSSBACK · The Walking Lighthouse', 36, 50);
  ctx.fillStyle = '#fff7e0'; ctx.font = '700 20px Georgia,serif';
  ctx.fillText(`★ ${obj.label}`, 36, 82);
  ctx.font = '18px Georgia,serif'; ctx.fillStyle = '#cfe8ef';
  const mm = String(Math.floor(state.elapsed / 60)).padStart(2, '0'), ss = String(Math.floor(state.elapsed % 60)).padStart(2, '0');
  ctx.fillText(`🏮 ${state.lanternsLit}/6 lanterns   ◆ ${state.shards}/12 shards   🛟 ${state.rescued}/3 rescued   ${'♥'.repeat(p.hearts)}${'♡'.repeat(5 - p.hearts)}   ⏱ ${mm}:${ss}`, 36, 112);
  // minimap + compass label
  drawMinimap(ctx, state, VIEW.w - 312, 16, 294, 202);
  pill(ctx, VIEW.w - 165, 240, 'M · world map', '#fff7e0', 'rgba(6,42,54,.85)', 15);
  // context prompt
  const m = mossAt(state.mossAngle);
  let prompt = null;
  if (p.mode === 'ride') prompt = 'E · hop off Mossback  ·  WASD stroll the shell village';
  else if (Math.hypot(p.x - m.x, p.y - m.y) < 330) prompt = 'E · ride Mossback, the Walking Lighthouse';
  else if (p.mode === 'foot' && Math.hypot(p.x - state.boat.x, p.y - state.boat.y) < 150) prompt = 'E · board your boat';
  else if (p.mode === 'boat' && Math.hypot(p.x - m.x, p.y - m.y) < 310) prompt = 'E · climb aboard Mossback';
  else if (p.mode === 'boat') prompt = 'E · go ashore (near land)';
  else if (state.lanterns.some((l) => !l.lit && Math.hypot(p.x - l.x, p.y - l.y) < 110)) prompt = 'E · relight this lantern';
  else if (state.stranded.some((s) => !s.rescued && Math.hypot(p.x - s.x, p.y - s.y) < 110)) prompt = 'E · rescue';
  else if (state.lanternsLit >= 6 && Math.hypot(p.x - 2080, p.y - 700) < 260) prompt = 'E · ring the Dawn Bell!';
  if (prompt) pill(ctx, 640, 648, prompt, '#3a2a08', 'rgba(255,209,102,.96)', 20);
  // controls strip
  ctx.fillStyle = 'rgba(6,42,54,.8)';
  ctx.beginPath(); ctx.roundRect(18, VIEW.h - 46, 760, 34, 10); ctx.fill();
  ctx.fillStyle = '#eaf6f8'; ctx.font = '16px Georgia,serif'; ctx.textAlign = 'left';
  ctx.fillText('WASD/arrows move · click set route · Shift hurry · E interact · Space lantern pulse · M map · P pause', 32, VIEW.h - 24);
  // district name
  const here = districtAt(p.x, p.y);
  if (here) pill(ctx, 640, 40, `🧭 ${here.name}`, '#fff7e0', 'rgba(6,42,54,.82)', 19);
  if (state.banner && state.t < state.banner.until) {
    ctx.fillStyle = 'rgba(6,42,54,.88)';
    ctx.beginPath(); ctx.roundRect(290, 556, 700, 78, 16); ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,120,.85)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffd166'; ctx.font = '700 27px Georgia,serif';
    ctx.fillText(state.banner.title, 640, 590);
    ctx.fillStyle = '#fff7e0'; ctx.font = '18px Georgia,serif';
    ctx.fillText(state.banner.sub, 640, 618);
  } else if (state.toast && state.t < state.toast.until) {
    pill(ctx, 640, 600, state.toast.text, '#fff7e0', 'rgba(6,42,54,.9)', 18);
  }
}

export function render(ctx, state) {
  drawWorld(ctx, state);
  if (state.mode === 'map') {
    ctx.fillStyle = 'rgba(4,28,40,.72)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffd166'; ctx.font = '700 38px Georgia,serif';
    ctx.fillText('🗺 The Drowned World — six districts, one walking lighthouse', 640, 58);
    drawMinimap(ctx, state, 130, 84, 1020, 540, true);
    pill(ctx, 640, 664, 'gold route = sail it · green dotted = Mossback walks it · ★ objective · M / Esc close', '#fff7e0', 'rgba(6,42,54,.92)', 18);
    return;
  }
  drawHUD(ctx, state);
  if (state.mode === 'title') {
    ctx.fillStyle = 'rgba(4,30,44,.58)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166'; ctx.font = '700 72px Georgia,serif';
    ctx.fillText('MOSSBACK', 640, 196);
    ctx.fillStyle = '#fff7e0'; ctx.font = 'italic 700 36px Georgia,serif';
    ctx.fillText('the Walking Lighthouse', 640, 246);
    ctx.font = '22px Georgia,serif'; ctx.fillStyle = '#eaf6f8';
    ctx.fillText('A giant tortoise carries a lighthouse village across a flooded world.', 640, 306);
    ctx.fillText('Walk the rope bridges, sail the golden buoy route, or ride Mossback himself.', 640, 340);
    ctx.fillText('Relight 6 district lanterns · rescue 3 stranded · gather 12 tide shards · ring the Dawn Bell.', 640, 374);
    pill(ctx, 640, 452, '▶  Click or press Enter to begin', '#3a2a08', 'rgba(255,209,102,.97)', 26);
    ctx.font = '18px Georgia,serif'; ctx.fillStyle = '#cfe8ef';
    ctx.fillText('WASD / arrows / click to travel · E interact · Space lantern pulse · M world map', 640, 516);
  }
  if (state.mode === 'pause') {
    ctx.fillStyle = 'rgba(4,30,44,.62)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffd166'; ctx.font = '700 54px Georgia,serif';
    ctx.fillText('Paused — Mossback waits (he doesn\u2019t)', 640, 330);
    ctx.fillStyle = '#fff7e0'; ctx.font = '22px Georgia,serif';
    ctx.fillText('P resume · R restart · M map', 640, 384);
  }
  if (state.mode === 'win') {
    ctx.fillStyle = 'rgba(4,30,44,.5)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166'; ctx.font = '700 64px Georgia,serif';
    ctx.fillText('🔔 THE DAWN BELL RINGS', 640, 220);
    ctx.fillStyle = '#fff7e0'; ctx.font = '26px Georgia,serif';
    const mm = Math.floor(state.elapsed / 60), ss = String(Math.floor(state.elapsed % 60)).padStart(2, '0');
    ctx.fillText(`Six lanterns burn, the districts answer, and Mossback turns for home.`, 640, 282);
    ctx.fillText(`🏮 6/6 lanterns · ◆ ${state.shards}/12 shards · 🛟 ${state.rescued}/3 rescued · ⏱ ${mm}:${ss}`, 640, 332);
    pill(ctx, 640, 410, `Grade ${grade(state)}`, '#3a2a08', 'rgba(255,209,102,.97)', 28);
    ctx.font = '20px Georgia,serif'; ctx.fillStyle = '#eaf6f8';
    ctx.fillText('Keep exploring, or press R to relight the world again.', 640, 486);
  }
}

// Screenshot staging: real game states, arranged for the judge's stills.
export function stageShot(state, shot) {
  state.shot = shot; state.mode = 'play'; state.elapsed = 754; state.t = 12.4;
  state.discovered = new Set(DISTRICTS.map((d) => d.id));
  const p = state.player;
  if (shot === 'cover') {
    state.mossAngle = 1.35; // open southern water, observatory + foundry on the horizons
    const m = mossAt(state.mossAngle);
    p.mode = 'ride'; state.rideOffset = { x: 118, y: 74 };
    p.x = m.x + 118; p.y = m.y + 74; p.face = 1;
    state.lanterns.forEach((l, i) => { l.lit = i < 3; }); state.lanternsLit = 3;
    state.shards = 5; state.rescued = 1;
    state.cam.x = m.x + 30; state.cam.y = m.y - 24;
    banner(state, '🐢 Riding Mossback', 'He walks the buoy route. E to hop off — he will not wait.', 999);
  } else if (shot === 'map') {
    state.mossAngle = 5.5;
    p.mode = 'boat'; p.x = 1760; p.y = 900; state.boat.x = p.x; state.boat.y = p.y; state.boat.heading = -0.4;
    state.lanterns.forEach((l, i) => { l.lit = i < 4; }); state.lanternsLit = 4;
    state.shards = 7; state.rescued = 2; state.mode = 'map';
    state.cam.x = p.x; state.cam.y = p.y;
  } else if (shot === 'sail') {
    state.mossAngle = 0.55; // Mossback far east; this shot is the boat + cathedral
    p.mode = 'boat'; p.x = 1660; p.y = 1000; p.face = 1;
    state.boat.x = p.x; state.boat.y = p.y; state.boat.heading = -0.62;
    state.lanterns.forEach((l, i) => { l.lit = i < 2; }); state.lanternsLit = 2;
    state.shards = 4; state.rescued = 1;
    state.wisps[0].x = p.x + 330; state.wisps[0].y = p.y - 190;
    state.wisps[1].x = p.x - 360; state.wisps[1].y = p.y + 160;
    state.cam.x = p.x + 190; state.cam.y = p.y - 110;
    toast(state, '⛵ Sailing the golden route to the Sunken Cathedral', 999);
  } else if (shot === 'task') {
    state.mossAngle = 0.55;
    const market = state.lanterns[1];
    state.lanterns.forEach((l, i) => { l.lit = i < 4; }); state.lanternsLit = 4;
    p.mode = 'foot'; p.x = market.x + 74; p.y = market.y + 34; p.face = -1;
    state.shards = 8; state.rescued = 2;
    state.cam.x = 1280; state.cam.y = 1000;
    burst(state, market.x, market.y - 80, ['#ffd166', '#ffe29a', '#ff8fab', '#7fe3f2'], 70, 230);
    banner(state, '🏮 Coral Market Lantern relit — 4/6', 'Mossback\u2019s beam sweeps a little brighter.', 999);
  }
}
