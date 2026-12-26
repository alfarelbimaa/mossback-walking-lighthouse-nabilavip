// Input + frame loop. Keyboard and mouse both travel: WASD/arrows move,
// click drops a route marker the keeper walks/sails to, E interacts with
// boats, lanterns, stranded folk, the Dawn Bell — and Mossback himself.
import { createGame, update, render, interact, stageShot } from './game.js';
import { ensureAudio, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let state = createGame();
const keys = new Set();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stageShot(state, shot);

function inputVector() {
  let x = 0, y = 0;
  if (keys.has('a') || keys.has('arrowleft')) x -= 1;
  if (keys.has('d') || keys.has('arrowright')) x += 1;
  if (keys.has('w') || keys.has('arrowup')) y -= 1;
  if (keys.has('s') || keys.has('arrowdown')) y += 1;
  return { x, y, sprint: keys.has('shift'), pulse: keys.has(' ') };
}
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  ensureAudio();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (k === 'enter' && state.mode === 'title') state.mode = 'play';
  else if (k === 'm') state.mode = state.mode === 'map' ? 'play' : (state.mode === 'play' ? 'map' : state.mode);
  else if (k === 'escape' && state.mode === 'map') state.mode = 'play';
  else if (k === 'p') state.mode = state.mode === 'pause' ? 'play' : (state.mode === 'play' ? 'pause' : state.mode);
  else if (k === 'r' && state.mode !== 'title') { const keepShot = state.shot; state = createGame(); state.mode = 'play'; if (keepShot) stageShot(state, keepShot); }
  else if (k === 'e' && state.mode === 'play') interact(state);
  else if (k === 'u') toggleMute();
  else if (k === 'z') state.zoom = state.zoom > 0.7 ? 0.58 : state.zoom > 0.62 ? 0.78 : 1.0;
  keys.add(k === 'shift' ? 'shift' : k);
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  if (state.mode === 'title') { state.mode = 'play'; return; }
  if (state.mode !== 'play') return;
  const rect = canvas.getBoundingClientRect();
  const sx = (e.clientX - rect.left) / rect.width * 1280;
  const sy = (e.clientY - rect.top) / rect.height * 720;
  const z = state.zoom || 0.78;
  state.clickTarget = { x: state.cam.x + (sx - 640) / z, y: state.cam.y + (sy - 360) / z };
});
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  state.zoom = Math.max(0.5, Math.min(1.15, (state.zoom || 0.78) * (e.deltaY > 0 ? 0.92 : 1.09)));
}, { passive: false });
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.mode !== 'pause') update(state, shot ? dt * 0.35 : dt, inputVector());
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// exposed for local playtest probes
window.__mossback = () => state;
