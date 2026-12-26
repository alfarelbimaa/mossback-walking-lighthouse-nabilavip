// All art is drawn in code: houses, mills, the cathedral, the boat, the
// keeper, and Mossback himself — a tortoise the size of a village green
// with a lighthouse, three cottages and a pine tree on his shell.
export function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
export function shadow(ctx, x, y, rx, ry) { ellipse(ctx, x, y, rx, ry, 'rgba(4,40,50,.28)'); }
export function pill(ctx, x, y, text, fg = '#fff7e0', bg = 'rgba(6,42,54,.82)', size = 17) {
  ctx.font = `700 ${size}px Georgia,serif`;
  const w = ctx.measureText(text).width + 26;
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - size * 0.95, w, size * 1.7, size * 0.85); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,120,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}
export function tree(ctx, x, y, s, hue, t) {
  shadow(ctx, x + 10 * s, y + 5 * s, 24 * s, 8 * s);
  ctx.strokeStyle = '#5a3a28'; ctx.lineWidth = 7 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 3 * s, y - 16 * s, x + Math.sin(t + x) * 2, y - 30 * s); ctx.stroke();
  ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(x, y - 20 * s); ctx.lineTo(x - 13 * s, y - 34 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - 24 * s); ctx.lineTo(x + 14 * s, y - 38 * s); ctx.stroke();
  const greens = ['#14532f', '#1e7a4a', '#2b9455', '#176e52'];
  for (let i = 0; i < 6; i++) {
    const a = i * 1.15 + hue * 3;
    ellipse(ctx, x + Math.cos(a) * 15 * s, y - 42 * s + Math.sin(a) * 10 * s, 21 * s, 17 * s, greens[(i + Math.floor(hue * 4)) % 4]);
  }
  ellipse(ctx, x - 4 * s, y - 54 * s, 18 * s, 15 * s, '#37a862');
  // golden-hour rim light on the sunward (upper-left) canopy edge
  ctx.strokeStyle = 'rgba(255,196,110,.75)'; ctx.lineWidth = 3.5 * s;
  ctx.beginPath(); ctx.ellipse(x - 6 * s, y - 50 * s, 24 * s, 19 * s, -0.4, Math.PI * 1.05, Math.PI * 1.72); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = hue * 9 + i * 1.9;
    ellipse(ctx, x + Math.cos(a) * 17 * s, y - 44 * s + Math.sin(a) * 11 * s, 3.2 * s, 3.2 * s, i % 2 ? '#ffb347' : '#ff8fab');
  }
}
export function house(ctx, x, y, s, roof, flip) {
  shadow(ctx, x + 12 * s, y + 28 * s, 48 * s, 12 * s);
  // warm window-light spilling on the ground at dusk
  const spill = ctx.createRadialGradient(x, y + 16 * s, 4, x, y + 16 * s, 62 * s);
  spill.addColorStop(0, 'rgba(255,205,110,.34)'); spill.addColorStop(1, 'rgba(255,205,110,0)');
  ellipse(ctx, x, y + 16 * s, 62 * s, 34 * s, spill);
  ctx.fillStyle = '#f2e3c4'; ctx.fillRect(x - 34 * s, y - 18 * s, 68 * s, 44 * s);
  ctx.fillStyle = 'rgba(120,80,40,.22)'; ctx.fillRect(x - 34 * s, y + 10 * s, 68 * s, 16 * s);
  ctx.fillStyle = 'rgba(255,190,110,.28)'; ctx.fillRect(x - 34 * s, y - 18 * s, 20 * s, 44 * s);
  ctx.strokeStyle = 'rgba(107,70,48,.55)'; ctx.lineWidth = 2.5 * s;
  ctx.beginPath(); ctx.moveTo(x - 34 * s, y - 18 * s); ctx.lineTo(x - 34 * s, y + 26 * s);
  ctx.moveTo(x + 34 * s, y - 18 * s); ctx.lineTo(x + 34 * s, y + 26 * s); ctx.stroke();
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 46 * s, y - 14 * s); ctx.lineTo(x, y - 54 * s); ctx.lineTo(x + 46 * s, y - 14 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,214,150,.34)';
  ctx.beginPath(); ctx.moveTo(x - 46 * s, y - 14 * s); ctx.lineTo(x, y - 54 * s); ctx.lineTo(x + 4 * s, y - 14 * s); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = 2 * s;
  for (let i = 1; i < 4; i++) {
    const yy = y - 14 * s - i * 10 * s, w = 46 * s - i * 11.5 * s;
    ctx.beginPath(); ctx.moveTo(x - w, yy); ctx.lineTo(x + w, yy); ctx.stroke();
  }
  ctx.fillStyle = '#5a3a28'; ctx.beginPath(); ctx.roundRect(x - 8 * s, y + 1 * s, 16 * s, 25 * s, 7 * s); ctx.fill();
  ellipse(ctx, x + 4 * s, y + 14 * s, 2.2 * s, 2.2 * s, '#ffd166');
  for (const dx of [flip ? 14 : -26, flip ? -26 : 14]) {
    const g = ctx.createRadialGradient(x + (dx + 6) * s, y, 2, x + (dx + 6) * s, y, 26 * s);
    g.addColorStop(0, 'rgba(255,220,140,.8)'); g.addColorStop(1, 'rgba(255,220,140,0)');
    ellipse(ctx, x + (dx + 6) * s, y, 26 * s, 26 * s, g);
    ctx.fillStyle = '#ffe6a3'; ctx.fillRect(x + dx * s, y - 7 * s, 13 * s, 14 * s);
    ctx.strokeStyle = '#6b4630'; ctx.lineWidth = 2 * s;
    ctx.strokeRect(x + dx * s, y - 7 * s, 13 * s, 14 * s);
    ctx.beginPath(); ctx.moveTo(x + (dx + 6.5) * s, y - 7 * s); ctx.lineTo(x + (dx + 6.5) * s, y + 7 * s); ctx.stroke();
    // flower box under the sill
    ctx.fillStyle = '#8a5a36'; ctx.fillRect(x + (dx - 2) * s, y + 8 * s, 17 * s, 5 * s);
    for (let i = 0; i < 3; i++) ellipse(ctx, x + (dx + 2 + i * 5) * s, y + 7 * s, 2.6 * s, 2.6 * s, ['#ff8fab', '#ffd166', '#ff8c66'][i]);
  }
  ctx.fillStyle = '#8d7f72'; ctx.fillRect(x + 20 * s, y - 50 * s, 10 * s, 22 * s);
  ellipse(ctx, x + 25 * s, y - 54 * s, 7 * s, 5 * s, 'rgba(245,242,235,.65)');
  ellipse(ctx, x + 31 * s, y - 64 * s, 10 * s, 7 * s, 'rgba(245,242,235,.4)');
}
export function lantern(ctx, x, y, lit, t, big = false) {
  const s = big ? 1.5 : 1;
  shadow(ctx, x + 5, y + 4, 20 * s, 6 * s);
  if (lit) {
    const g = ctx.createRadialGradient(x, y - 52 * s, 4, x, y - 52 * s, 155 * s);
    g.addColorStop(0, 'rgba(255,214,110,.88)'); g.addColorStop(1, 'rgba(255,214,110,0)');
    ellipse(ctx, x, y - 52 * s, 155 * s, 155 * s, g);
  }
  ctx.strokeStyle = '#33414e'; ctx.lineWidth = 7 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 62 * s); ctx.stroke();
  ctx.fillStyle = '#33414e';
  ctx.beginPath(); ctx.moveTo(x - 20 * s, y - 78 * s); ctx.lineTo(x, y - 102 * s); ctx.lineTo(x + 20 * s, y - 78 * s); ctx.closePath(); ctx.fill();
  const flick = lit ? 1 + Math.sin(t * 7 + x) * 0.08 : 1;
  ctx.fillStyle = lit ? '#ffe29a' : '#7e93a3';
  ctx.beginPath(); ctx.roundRect(x - 15 * s, y - 80 * s, 30 * s, 34 * s, 6 * s); ctx.fill();
  ctx.strokeStyle = '#33414e'; ctx.lineWidth = 3 * s; ctx.stroke();
  if (lit) ellipse(ctx, x, y - 63 * s, 8 * s * flick, 11 * s * flick, '#fff6d8');
  else pill(ctx, x, y - 122 * s, 'E · relight', '#ffe9b0', 'rgba(6,42,54,.78)', 15);
}
export function keeper(ctx, x, y, face, walk, color = '#e2543e', hat = '#ffd166', scale = 1.18) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.translate(-x, -y);
  shadow(ctx, x + 3, y + 16, 17, 6);
  const bob = Math.abs(Math.sin(walk)) * 3, leg = Math.sin(walk) * 8;
  ctx.strokeStyle = '#33414e'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 4, y + 4 - bob); ctx.lineTo(x - 4 + leg, y + 16); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 5, y + 4 - bob); ctx.lineTo(x + 5 - leg, y + 16); ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(x - 13, y - 22 - bob, 26, 30, 9); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(x - 13, y - 8 - bob, 26, 5);
  ctx.strokeStyle = color; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x - 12, y - 16 - bob); ctx.lineTo(x - 19, y + 2 - bob + leg * 0.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 12, y - 16 - bob); ctx.lineTo(x + 19 + face * 4, y + 2 - bob - leg * 0.5); ctx.stroke();
  ellipse(ctx, x, y - 32 - bob, 12, 12, '#f2c49b');
  ctx.fillStyle = hat;
  ctx.beginPath(); ctx.ellipse(x, y - 40 - bob, 19, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x - 10, y - 52 - bob, 20, 13, 5); ctx.fill();
  // the hand lantern, always lit, always swinging
  const lx = x + 24 + face * 5, ly = y + 4 - bob + Math.sin(walk * 0.7) * 3;
  const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 46);
  g.addColorStop(0, 'rgba(255,220,130,.8)'); g.addColorStop(1, 'rgba(255,220,130,0)');
  ellipse(ctx, lx, ly, 46, 46, g);
  ctx.fillStyle = '#ffe29a'; ctx.beginPath(); ctx.roundRect(lx - 6, ly - 8, 12, 15, 3); ctx.fill();
  ctx.strokeStyle = '#33414e'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}
export function boat(ctx, x, y, heading, t, sailUp = true, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.rotate(heading);
  shadow(ctx, 4, 12, 52, 16);
  // foam V-wake + bow wave
  ctx.strokeStyle = 'rgba(215,248,255,.65)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-46, 0); ctx.lineTo(-150 - Math.sin(t * 3) * 12, -38); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-46, 0); ctx.lineTo(-150 - Math.cos(t * 2.6) * 12, 38); ctx.stroke();
  ctx.strokeStyle = 'rgba(215,248,255,.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(-70, 0, 52 + Math.sin(t * 3) * 7, 22, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(190,240,255,.5)';
  ctx.beginPath(); ctx.ellipse(-58, 0, 34 + Math.sin(t * 3) * 5, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a36';
  ctx.beginPath();
  ctx.moveTo(58, 0); ctx.quadraticCurveTo(28, 26, -38, 20); ctx.quadraticCurveTo(-56, 12, -52, 0);
  ctx.quadraticCurveTo(-56, -12, -38, -20); ctx.quadraticCurveTo(28, -26, 58, 0); ctx.fill();
  ctx.fillStyle = '#c98d54';
  ctx.beginPath();
  ctx.moveTo(48, 0); ctx.quadraticCurveTo(24, 18, -34, 14); ctx.quadraticCurveTo(-46, 8, -44, 0);
  ctx.quadraticCurveTo(-46, -8, -34, -14); ctx.quadraticCurveTo(24, -18, 48, 0); ctx.fill();
  ctx.strokeStyle = '#6b4630'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(2, -64); ctx.stroke();
  if (sailUp) {
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath(); ctx.moveTo(4, -62); ctx.quadraticCurveTo(38, -34, 6, -6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e2543e';
    ctx.beginPath(); ctx.moveTo(4, -62); ctx.quadraticCurveTo(24, -40, 6, -24); ctx.quadraticCurveTo(16, -42, 4, -62); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.moveTo(2, -64); ctx.lineTo(26, -58); ctx.lineTo(2, -50); ctx.closePath(); ctx.fill();
  }
  const bg = ctx.createRadialGradient(50, 0, 2, 50, 0, 44);
  bg.addColorStop(0, 'rgba(255,226,150,.9)'); bg.addColorStop(1, 'rgba(255,226,150,0)');
  ellipse(ctx, 50, 0, 44, 44, bg);
  ellipse(ctx, 50, 0, 6, 6, '#ffe29a');
  // cargo crates + a coiled rope read as "working boat" at a glance
  ctx.fillStyle = '#a97a4c'; ctx.fillRect(-40, -11, 20, 20);
  ctx.strokeStyle = '#6b4630'; ctx.lineWidth = 2.5; ctx.strokeRect(-40, -11, 20, 20);
  ctx.strokeStyle = '#e8cf9f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(-6, 10, 10, 6, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-6, 10, 5, 3, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
export function landmark(ctx, d, t) {
  const { x, y } = d;
  // Improve-3: district landmarks are GIANT and iconic — readable across
  // the water at the new zoomed-out camera, not village props.
  ctx.save(); ctx.translate(x, y + 70); ctx.scale(1.38, 1.38); ctx.translate(-x, -(y + 70));
  if (d.kind === 'cathedral') {
    shadow(ctx, x + 14, y + 66, 120, 22);
    ctx.fillStyle = '#d9d4c8'; ctx.fillRect(x - 105, y - 60, 210, 126);
    ctx.fillStyle = '#b9b2a2'; ctx.fillRect(x - 105, y + 30, 210, 36);
    ctx.fillStyle = '#5b6fb8';
    ctx.beginPath(); ctx.moveTo(x - 120, y - 58); ctx.lineTo(x, y - 138); ctx.lineTo(x + 120, y - 58); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#cfc9ba'; ctx.fillRect(x - 34, y - 196, 68, 140);
    ctx.fillStyle = '#46589c';
    ctx.beginPath(); ctx.moveTo(x - 46, y - 194); ctx.lineTo(x, y - 268); ctx.lineTo(x + 46, y - 194); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2c3550'; ctx.beginPath(); ctx.roundRect(x - 20, y - 186, 40, 58, 18); ctx.fill();
    const swing = Math.sin(t * 1.6) * 0.16;
    ctx.save(); ctx.translate(x, y - 182); ctx.rotate(swing);
    ctx.fillStyle = '#f4c542';
    ctx.beginPath(); ctx.moveTo(-16, 34); ctx.quadraticCurveTo(-18, 4, 0, 0); ctx.quadraticCurveTo(18, 4, 16, 34); ctx.closePath(); ctx.fill();
    ellipse(ctx, 0, 38, 7, 7, '#c9962a'); ctx.restore();
    for (const dx of [-72, -38, 38, 72]) {
      ctx.fillStyle = '#8fd8e8'; ctx.beginPath(); ctx.roundRect(x + dx - 11, y - 34, 22, 52, 10); ctx.fill();
      ctx.strokeStyle = '#8a8474'; ctx.lineWidth = 3; ctx.stroke();
    }
    ctx.fillStyle = '#4a3b2c'; ctx.beginPath(); ctx.roundRect(x - 20, y + 6, 40, 60, 18); ctx.fill();
    pill(ctx, x, y - 292, '⛪ Sunken Cathedral · Dawn Bell', '#fff7e0', 'rgba(38,48,92,.88)', 18);
  } else if (d.kind === 'windmill') {
    for (const [dx, dy, s] of [[-150, -40, 1], [30, -110, 1.25], [170, -10, 0.9]]) {
      shadow(ctx, x + dx + 10, y + dy + 78 * s, 52 * s, 13 * s);
      ctx.fillStyle = '#f2e7ce';
      ctx.beginPath(); ctx.moveTo(x + dx - 34 * s, y + dy + 78 * s); ctx.lineTo(x + dx - 20 * s, y + dy - 66 * s);
      ctx.lineTo(x + dx + 20 * s, y + dy - 66 * s); ctx.lineTo(x + dx + 34 * s, y + dy + 78 * s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#8a5aa8';
      ctx.beginPath(); ctx.moveTo(x + dx - 28 * s, y + dy - 64 * s); ctx.lineTo(x + dx, y + dy - 102 * s); ctx.lineTo(x + dx + 28 * s, y + dy - 64 * s); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.translate(x + dx, y + dy - 58 * s); ctx.rotate(t * 0.55 + dx);
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.fillStyle = '#fff7e0'; ctx.fillRect(4 * s, -9 * s, 74 * s, 18 * s);
        ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 2.5 * s; ctx.strokeRect(4 * s, -9 * s, 74 * s, 18 * s);
      }
      ctx.restore();
      ellipse(ctx, x + dx, y + dy - 58 * s, 8 * s, 8 * s, '#6b4630');
      ctx.fillStyle = '#ffd678'; ctx.fillRect(x + dx - 8 * s, y + dy + 18 * s, 16 * s, 20 * s);
    }
    pill(ctx, x, y - 252, 'Windmill Fen', '#fff7e0', 'rgba(52,84,44,.88)', 18);
  } else if (d.kind === 'foundry') {
    shadow(ctx, x + 14, y + 70, 140, 24);
    ctx.fillStyle = '#5a4a42'; ctx.fillRect(x - 130, y - 46, 260, 112);
    ctx.fillStyle = '#3c3f4a';
    ctx.beginPath(); ctx.moveTo(x - 142, y - 44); ctx.lineTo(x - 60, y - 104); ctx.lineTo(x + 20, y - 44); ctx.lineTo(x + 80, y - 104); ctx.lineTo(x + 142, y - 44); ctx.closePath(); ctx.fill();
    for (const dx of [-92, 92]) {
      ctx.fillStyle = '#7a5a4a'; ctx.fillRect(x + dx - 17, y - 178, 34, 140);
      ctx.fillStyle = '#c94f42'; ctx.fillRect(x + dx - 17, y - 178, 34, 16);
      for (let i = 0; i < 4; i++) {
        const p = (t * 0.24 + i * 0.25 + dx * 0.01) % 1;
        ellipse(ctx, x + dx + p * 46, y - 196 - p * 74, 13 + p * 22, 10 + p * 15, `rgba(240,240,235,${0.55 * (1 - p)})`);
      }
    }
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#ffb347' : '#ffd678'; ctx.fillRect(x - 104 + i * 46, y - 16, 30, 38); }
    ellipse(ctx, x, y + 34, 26, 20, '#ff8c42'); ellipse(ctx, x, y + 30, 15, 12, '#ffd166');
    pill(ctx, x, y - 238, 'Ember Foundry', '#ffe9d0', 'rgba(74,42,32,.9)', 18);
  } else if (d.kind === 'observatory') {
    shadow(ctx, x + 12, y + 72, 118, 22);
    ctx.fillStyle = '#e8e2d2'; ctx.fillRect(x - 96, y - 30, 192, 96);
    ctx.fillStyle = '#2e8fa3';
    ctx.beginPath(); ctx.arc(x, y - 28, 98, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.3)';
    ctx.beginPath(); ctx.arc(x - 30, y - 52, 62, Math.PI * 1.05, Math.PI * 1.55); ctx.lineTo(x - 30, y - 52); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(x + 26, y - 96); ctx.rotate(-0.62);
    ctx.fillStyle = '#c9962a'; ctx.fillRect(0, -13, 128, 26);
    ctx.fillStyle = '#8a6a1e'; ctx.fillRect(112, -17, 22, 34);
    ctx.restore();
    for (let i = 0; i < 4; i++) { ctx.fillStyle = '#bfeaf2'; ctx.beginPath(); ctx.roundRect(x - 74 + i * 42, y + 2, 26, 40, 12); ctx.fill(); }
    pill(ctx, x, y - 196, 'Glass Observatory', '#e6fbff', 'rgba(18,74,92,.9)', 18);
  } else if (d.kind === 'market') {
    const cols = ['#e2543e', '#e0a039', '#2e8fa3', '#8a5aa8', '#3f9e63'];
    for (let i = 0; i < 5; i++) {
      const sx = x - 190 + i * 96, sy = y - 66 + (i % 2) * 74;
      shadow(ctx, sx + 6, sy + 44, 48, 10);
      ctx.fillStyle = '#a97a4c'; ctx.fillRect(sx - 40, sy + 8, 80, 36);
      for (let j = 0; j < 6; j++) { ctx.fillStyle = j % 2 ? '#fff3d6' : cols[i]; ctx.beginPath(); ctx.moveTo(sx - 50 + j * 17, sy + 10); ctx.lineTo(sx - 42 + j * 17, sy - 34); ctx.lineTo(sx - 33 + j * 17, sy + 10); ctx.closePath(); ctx.fill(); }
      for (let j = 0; j < 4; j++) ellipse(ctx, sx - 26 + j * 17, sy + 2, 8, 8, ['#ff8c66', '#ffd166', '#7fd8a4', '#8fd8e8'][(i + j) % 4]);
    }
    // coral arch
    ctx.strokeStyle = '#ff8c7a'; ctx.lineWidth = 17; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y + 128, 92, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = '#ffb3a0'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(x, y + 128, 92, Math.PI * 1.08, Math.PI * 1.7); ctx.stroke();
    pill(ctx, x, y - 168, 'Coral Market', '#fff3e0', 'rgba(120,62,28,.9)', 18);
  } else {
    // Lantern Quay: dock, crane, stacked crates, moored boats
    ctx.fillStyle = '#9a7248'; ctx.fillRect(x + 150, y + 60, 240, 34);
    ctx.fillStyle = 'rgba(0,0,0,.16)';
    for (let i = 0; i < 8; i++) ctx.fillRect(x + 162 + i * 29, y + 60, 4, 34);
    ctx.strokeStyle = '#6b4630'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 196, y + 62); ctx.lineTo(x + 196, y - 96); ctx.lineTo(x + 316, y - 96); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 300, y - 96); ctx.lineTo(x + 300, y - 38 + Math.sin(t * 1.4) * 4); ctx.stroke();
    ctx.fillStyle = '#c98d54'; ctx.fillRect(x + 278, y - 38 + Math.sin(t * 1.4) * 4, 44, 36);
    for (const [dx, dy] of [[-210, 70], [-160, 96], [90, 110]]) {
      ctx.fillStyle = '#c98d54'; ctx.fillRect(x + dx, y + dy, 42, 36);
      ctx.strokeStyle = '#8a5a36'; ctx.lineWidth = 3; ctx.strokeRect(x + dx, y + dy, 42, 36);
      ctx.beginPath(); ctx.moveTo(x + dx, y + dy); ctx.lineTo(x + dx + 42, y + dy + 36); ctx.stroke();
    }
    boat(ctx, x + 300, y + 128, 0.25, t, false);
    boat(ctx, x - 300, y + 150, -0.4, t + 2, true);
    pill(ctx, x, y - 196, '⚓ Lantern Quay', '#fff7e0', 'rgba(92,52,30,.9)', 18);
  }
  ctx.restore();
}

// The star of the show. Drawn big, drawn proud, lighthouse beam sweeping.
export function mossback(ctx, x, y, heading, t, beamAngle) {
  // foam collar + lighthouse light pooling on the water around him
  const pool = ctx.createRadialGradient(x, y, 60, x, y, 360);
  pool.addColorStop(0, 'rgba(255,214,130,.30)'); pool.addColorStop(1, 'rgba(255,214,130,0)');
  ellipse(ctx, x, y + 18, 360, 235, pool);
  ctx.strokeStyle = 'rgba(220,250,255,.55)'; ctx.lineWidth = 5; ctx.setLineDash([26, 30]);
  ctx.lineDashOffset = -t * 60;
  ctx.beginPath(); ctx.ellipse(x, y + 22, 258 + Math.sin(t * 1.8) * 7, 168, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(220,250,255,.28)'; ctx.lineWidth = 4; ctx.setLineDash([18, 38]);
  ctx.lineDashOffset = t * 44;
  ctx.beginPath(); ctx.ellipse(x, y + 26, 300 + Math.cos(t * 1.5) * 9, 196, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.save(); ctx.translate(x, y);
  // wake
  ctx.fillStyle = 'rgba(190,240,255,.35)';
  ctx.beginPath(); ctx.ellipse(-Math.cos(heading) * 190, -Math.sin(heading) * 190 + 26, 170, 52, heading, 0, Math.PI * 2); ctx.fill();
  ctx.rotate(heading);
  const paddle = Math.sin(t * 1.7) * 0.32;
  // flippers
  ctx.fillStyle = '#2e7d5b';
  for (const [fx, fy, ph] of [[128, -138, 0], [128, 138, Math.PI], [-138, -128, Math.PI], [-138, 128, 0]]) {
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(Math.sin(t * 1.7 + ph) * 0.42 + (fy < 0 ? -0.55 : 0.55));
    // foam kicked up by the paddle stroke
    ctx.strokeStyle = 'rgba(230,252,255,.75)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(66, 0, 34 + Math.sin(t * 3.4 + ph) * 7, -0.9, 0.9); ctx.stroke();
    ctx.fillStyle = '#256b4c';
    ctx.beginPath(); ctx.ellipse(38, 0, 74, 31, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3f9e74'; ctx.beginPath(); ctx.ellipse(46, 0, 54, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8f6d8'; // pale toenails on the flipper edge
    for (const ty of [-16, 0, 16]) { ctx.beginPath(); ctx.ellipse(104, ty, 9, 6, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#2e7d5b'; ctx.restore();
  }
  // tail, wagging slow behind the shell
  ctx.save(); ctx.translate(-212, 0); ctx.rotate(Math.sin(t * 1.1) * 0.18);
  ctx.fillStyle = '#2e7d5b';
  ctx.beginPath(); ctx.moveTo(0, -20); ctx.quadraticCurveTo(-72, -6, -96, 10); ctx.quadraticCurveTo(-64, 22, 0, 22); ctx.closePath(); ctx.fill();
  ctx.restore();
  // head + neck
  ctx.fillStyle = '#2e8560';
  ctx.beginPath(); ctx.ellipse(204, 0, 88, 52, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#35966c';
  ctx.beginPath(); ctx.ellipse(214, -6, 76, 42, 0, 0, Math.PI * 2); ctx.fill();
  for (const [sx2, sy2] of [[168, -26], [196, 22], [226, -30]]) ellipse(ctx, sx2, sy2, 13, 9, 'rgba(20,90,58,.55)');
  ellipse(ctx, 296, 0, 72, 56, '#43b37e');
  ctx.strokeStyle = '#0a3524'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(296, 0, 72, 56, 0, 0, Math.PI * 2); ctx.stroke();
  ellipse(ctx, 308, -10, 56, 43, '#52c48c');
  ellipse(ctx, 322, -23, 12, 12, '#123'); ellipse(ctx, 322, 23, 12, 12, '#123');
  ellipse(ctx, 326, -27, 4.5, 4.5, '#fff'); ellipse(ctx, 326, 19, 4.5, 4.5, '#fff');
  ctx.strokeStyle = '#1e6e4a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(316, 0, 33, -0.72, 0.72); ctx.stroke(); // broad old smile
  ellipse(ctx, 356, -11, 5, 4, '#1e6e4a'); ellipse(ctx, 356, 11, 5, 4, '#1e6e4a'); // nostrils
  ellipse(ctx, 288, -46, 16, 11, 'rgba(255,150,130,.7)');
  ellipse(ctx, 288, 46, 16, 11, 'rgba(255,150,130,.7)');
  // a keeper's brass bell + red scarf knot so the head reads as a character
  ctx.fillStyle = '#c94f42'; ctx.beginPath(); ctx.ellipse(238, 30, 20, 12, 0.5, 0, Math.PI * 2); ctx.fill();
  ellipse(ctx, 252, 44, 9, 9, '#f4c542'); ellipse(ctx, 252, 48, 3.5, 3.5, '#8a5a10');
  // shell island
  shadow(ctx, 6, 34, 218, 128);
  ellipse(ctx, 0, 0, 232, 154, '#174f36');
  ctx.strokeStyle = '#0a3524'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.ellipse(0, 0, 232, 154, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(235,255,245,.85)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(0, 4, 246, 166, 0, 0, Math.PI * 2); ctx.stroke();
  // segmented rim scutes around the shell edge
  for (let i = 0; i < 22; i++) {
    const ang = (i / 22) * Math.PI * 2;
    ctx.save(); ctx.translate(Math.cos(ang) * 218, Math.sin(ang) * 141); ctx.rotate(ang);
    ctx.fillStyle = i % 2 ? '#1e6e4a' : '#256b4c';
    ctx.beginPath(); ctx.ellipse(0, 0, 17, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(10,60,38,.8)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  }
  ellipse(ctx, 0, -8, 210, 136, '#2b8a5c');
  ellipse(ctx, 0, -14, 188, 118, '#37a862');
  // shell plate pattern under the grass
  ctx.strokeStyle = 'rgba(14,84,50,.5)'; ctx.lineWidth = 5;
  for (const [px, py, pr] of [[-120, -52, 52], [-30, -78, 58], [66, -66, 54], [-96, 42, 56], [4, 30, 62], [104, 36, 50], [-168, -4, 42], [150, -14, 44]]) {
    ctx.beginPath(); ctx.ellipse(px, py, pr, pr * 0.66, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // moss patches + flowers
  for (const [px, py] of [[-150, -70], [120, -84], [-60, 78], [150, 62], [30, -104]]) ellipse(ctx, px, py, 34, 18, 'rgba(120,220,140,.5)');
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, r = 60 + (i % 5) * 30;
    ellipse(ctx, Math.cos(a) * r, Math.sin(a) * r * 0.62 - 12, 4, 4, ['#ffd166', '#ff8fab', '#fff3d6'][i % 3]);
  }
  ctx.restore();
  // village on the shell stays upright so it reads at a glance
  const vx = x, vy = y - 18;
  // stone path + rain pond on the shell, lamp posts along the path
  ctx.strokeStyle = 'rgba(240,222,178,.9)'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(vx - 168, vy + 74); ctx.quadraticCurveTo(vx - 30, vy + 30, vx + 150, vy + 80); ctx.stroke();
  ellipse(ctx, vx - 88, vy - 52, 52, 30, '#2e8fa3');
  ellipse(ctx, vx - 96, vy - 60, 34, 18, '#5fc4d8');
  ellipse(ctx, vx - 104, vy - 64, 14, 7, 'rgba(255,255,255,.65)');
  for (const [lx2, ly2] of [[-150, 58], [-52, 40], [58, 52], [142, 66]]) {
    const lg = ctx.createRadialGradient(vx + lx2, vy + ly2 - 26, 2, vx + lx2, vy + ly2 - 26, 38);
    lg.addColorStop(0, 'rgba(255,220,140,.85)'); lg.addColorStop(1, 'rgba(255,220,140,0)');
    ellipse(ctx, vx + lx2, vy + ly2 - 26, 38, 38, lg);
    ctx.strokeStyle = '#33414e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(vx + lx2, vy + ly2); ctx.lineTo(vx + lx2, vy + ly2 - 30); ctx.stroke();
    ellipse(ctx, vx + lx2, vy + ly2 - 34, 7, 8, '#ffe29a');
  }
  house(ctx, vx - 128, vy + 52, 0.78, '#c94f42', false);
  house(ctx, vx + 118, vy + 58, 0.72, '#2e8fa3', true);
  house(ctx, vx + 36, vy + 86, 0.62, '#e0a039', false);
  house(ctx, vx - 168, vy - 26, 0.58, '#8a5aa8', true);
  tree(ctx, vx - 176, vy + 6, 1.05, 0.3, t);
  tree(ctx, vx + 178, vy - 2, 0.9, 0.8, t);
  tree(ctx, vx - 62, vy + 88, 0.8, 0.55, t);
  tree(ctx, vx + 84, vy - 66, 0.85, 0.15, t);
  // bunting between the cottages
  ctx.strokeStyle = 'rgba(255,243,214,.8)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(vx - 128, vy + 6); ctx.quadraticCurveTo(vx, vy + 44, vx + 118, vy + 12); ctx.stroke();
  for (let i = 1; i < 10; i++) {
    const tt = i / 10, bx = vx - 128 + 246 * tt, by = vy + 6 + Math.sin(tt * Math.PI) * 30;
    ctx.fillStyle = ['#e2543e', '#ffd166', '#2e8fa3', '#ff8fab'][i % 4];
    ctx.beginPath(); ctx.moveTo(bx - 8, by); ctx.lineTo(bx + 8, by); ctx.lineTo(bx, by + 16); ctx.closePath(); ctx.fill();
  }
  // the lighthouse itself
  const lx = vx - 6, ly = vy - 34;
  shadow(ctx, lx + 8, ly + 66, 46, 13);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#e2543e' : '#fff3d6';
    const wTop = 25 - i * 1.6, wBot = 27 - i * 1.6, yy = ly + 62 - i * 27;
    ctx.beginPath();
    ctx.moveTo(lx - wBot, yy); ctx.lineTo(lx - wTop, yy - 27); ctx.lineTo(lx + wTop, yy - 27); ctx.lineTo(lx + wBot, yy);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#33414e'; ctx.fillRect(lx - 24, ly - 84, 48, 12);
  const lampY = ly - 100;
  const glow = ctx.createRadialGradient(lx, lampY, 4, lx, lampY, 92);
  glow.addColorStop(0, 'rgba(255,226,150,.95)'); glow.addColorStop(1, 'rgba(255,226,150,0)');
  ellipse(ctx, lx, lampY, 92, 92, glow);
  ctx.fillStyle = '#ffe29a'; ctx.beginPath(); ctx.roundRect(lx - 17, lampY - 17, 34, 34, 5); ctx.fill();
  ctx.strokeStyle = '#33414e'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#c94f42';
  ctx.beginPath(); ctx.moveTo(lx - 26, lampY - 16); ctx.lineTo(lx, lampY - 46); ctx.lineTo(lx + 26, lampY - 16); ctx.closePath(); ctx.fill();
  ellipse(ctx, lx, lampY - 48, 6, 6, '#ffd166');
  // twin sweeping beams, the way real lighthouse optics throw them
  for (const [ang, len, alpha] of [[beamAngle, 640, 0.55], [beamAngle + Math.PI, 480, 0.34]]) {
    ctx.save(); ctx.translate(lx, lampY); ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, len, 0);
    beam.addColorStop(0, `rgba(255,232,160,${alpha})`); beam.addColorStop(1, 'rgba(255,232,160,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, -84); ctx.lineTo(len, 84); ctx.closePath(); ctx.fill();
    const core = ctx.createLinearGradient(0, 0, len * 0.8, 0);
    core.addColorStop(0, `rgba(255,250,220,${alpha})`); core.addColorStop(1, 'rgba(255,250,220,0)');
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len * 0.8, -26); ctx.lineTo(len * 0.8, 26); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // no name pill: the HUD card + banner name him, and his head now reads unaided
  return { lampX: lx, lampY };
}
export function wisp(ctx, x, y, t, phase) {
  const bob = Math.sin(t * 3 + phase) * 7;
  const g = ctx.createRadialGradient(x, y + bob, 2, x, y + bob, 44);
  g.addColorStop(0, 'rgba(150,190,255,.85)'); g.addColorStop(1, 'rgba(90,110,255,0)');
  ellipse(ctx, x, y + bob, 44, 44, g);
  ellipse(ctx, x, y + bob, 17, 20, '#5b7fe8');
  ellipse(ctx, x - 6, y + bob - 4, 4.5, 6, '#eaf2ff');
  ellipse(ctx, x + 7, y + bob - 4, 4.5, 6, '#eaf2ff');
  ctx.strokeStyle = '#31449c'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y + bob + 9, 7, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    ellipse(ctx, x - 12 + i * 12, y + bob + 22 + Math.sin(t * 6 + phase + i) * 4, 6, 9, 'rgba(91,127,232,.75)');
  }
}
export function shard(ctx, x, y, t, phase) {
  const bob = Math.sin(t * 2.6 + phase) * 6;
  const g = ctx.createRadialGradient(x, y + bob, 2, x, y + bob, 40);
  g.addColorStop(0, 'rgba(140,240,255,.8)'); g.addColorStop(1, 'rgba(140,240,255,0)');
  ellipse(ctx, x, y + bob, 40, 40, g);
  ctx.save(); ctx.translate(x, y + bob); ctx.rotate(Math.sin(t * 1.8 + phase) * 0.25);
  ctx.fillStyle = '#7fe3f2';
  ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(13, 0); ctx.lineTo(0, 24); ctx.lineTo(-13, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d8fbff';
  ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(13, 0); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill();
  ctx.restore();
}
