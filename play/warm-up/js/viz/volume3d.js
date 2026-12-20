// 3D unit-cube box (Three.js, drag to rotate) with an isometric SVG fallback
import { h, s, C, A, frame, svgRoot, ctl, stepper, t, clear, sfx, wait } from './common.js';
import { shade } from './shapelib.js';

const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
let threeP = null;
const loadThree = () => (threeP ||= import(THREE_URL));
const LAYER = ['#7B4DFF', '#3BB3FF', '#2ED9A3', '#FFB020', '#FF7A59', '#FF5FA2'];
const webgl = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } };

export function volume(spec, opts = {}) {
  const explore = opts.mode === 'explore';
  let l = spec.l ?? 4, w = spec.w ?? 3, hh = spec.h ?? 2; let shownLayers = spec.hideUntilDemo ? 0 : hh;
  const f = frame('viz-volume'); const holder = h('div', { class: 'vol-holder' }); f.stage.append(holder);
  const info = h('div', { class: 'vol-info' }); f.stage.append(info);
  let api = null; let destroyed = false;
  const lab = () => { const L = spec.labels || { l, w, h: hh }; info.textContent = `length ${L.l} · width ${L.w} · height ${L.h}`; f.readout.textContent = explore ? `${l} × ${w} × ${hh} = ${l * w * hh} unit cubes` : ''; };

  function svgFallback() {
    return { rebuild() {
      clear(holder); const u = Math.min(34, 260 / (l + w + hh)); const W = 620, H = 380; const svg = svgRoot(W, H, 'Box of unit cubes'); holder.append(svg);
      const ox = W / 2 - ((l - w) * u * 0.87) / 2, oy = H - 40;
      const P = (x, y, z) => [ox + (x - y) * u * 0.87, oy - (x + y) * u * 0.5 - z * u];
      for (let z = 0; z < Math.min(shownLayers, hh); z++) for (let y = w - 1; y >= 0; y--) for (let x = l - 1; x >= 0; x--) {
        const col = LAYER[z % LAYER.length]; const g = s('g', { stroke: C.navy, 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
        const top = [P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], left = [P(x, y, z), P(x + 1, y, z), P(x + 1, y, z + 1), P(x, y, z + 1)], right = [P(x, y, z), P(x, y + 1, z), P(x, y + 1, z + 1), P(x, y, z + 1)];
        g.append(s('polygon', { points: left.map((p) => p.join(',')).join(' '), fill: col }), s('polygon', { points: right.map((p) => p.join(',')).join(' '), fill: shade(col, -0.25) }), s('polygon', { points: top.map((p) => p.join(',')).join(' '), fill: shade(col, 0.3) }));
        svg.append(g);
      }
      if (!shownLayers) svg.append(t(W / 2, H / 2, '?', { 'font-size': 80, fill: C.grey, 'font-weight': 800 }));
    }, destroy() {} };
  }

  async function threeView() {
    const THREE = await loadThree(); if (destroyed) return null;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    holder.append(renderer.domElement); renderer.domElement.className = 'vol-canvas'; renderer.domElement.setAttribute('aria-label', 'Box built from unit cubes. Drag to turn it.');
    const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(36, 1.6, 0.1, 200);
    scene.add(new THREE.AmbientLight(0xffffff, 0.75)); const dl = new THREE.DirectionalLight(0xffffff, 0.9); dl.position.set(6, 10, 8); scene.add(dl);
    const group = new THREE.Group(); scene.add(group); group.rotation.set(0.5, -0.65, 0);
    const geo = new THREE.BoxGeometry(0.94, 0.94, 0.94); const edges = new THREE.EdgesGeometry(geo); const lineMat = new THREE.LineBasicMaterial({ color: 0x1b1f4b });
    const mats = LAYER.map((c) => new THREE.MeshLambertMaterial({ color: c }));
    let cubes = [];
    function rebuild() {
      for (const c of cubes) group.remove(c); cubes = [];
      for (let z = 0; z < Math.min(shownLayers, hh); z++) for (let y = 0; y < w; y++) for (let x = 0; x < l; x++) {
        const m = new THREE.Mesh(geo, mats[z % mats.length]); m.position.set(x - (l - 1) / 2, z - (hh - 1) / 2, y - (w - 1) / 2); m.add(new THREE.LineSegments(edges, lineMat)); group.add(m); cubes.push(m);
      }
      const d = Math.max(l, w, hh) * 1.75 + 3.2; cam.position.set(0, d * 0.25, d); cam.lookAt(0, 0, 0); draw();
    }
    let lastW = 0; function fit() { const W = holder.clientWidth || 600, H = Math.round(W / 1.6); if (W === lastW) return; lastW = W; renderer.setSize(W, H, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = 'auto'; cam.aspect = W / H; cam.updateProjectionMatrix(); draw(); }
    const draw = () => renderer.render(scene, cam);
    let drag = null;
    renderer.domElement.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, rx: group.rotation.x, ry: group.rotation.y }; renderer.domElement.setPointerCapture(e.pointerId); });
    renderer.domElement.addEventListener('pointermove', (e) => { if (!drag) return; group.rotation.y = drag.ry + (e.clientX - drag.x) * 0.01; group.rotation.x = Math.max(-0.2, Math.min(1.3, drag.rx + (e.clientY - drag.y) * 0.01)); draw(); });
    renderer.domElement.addEventListener('pointerup', () => (drag = null));
    const ro = new ResizeObserver(() => requestAnimationFrame(fit)); ro.observe(holder); fit(); rebuild();
    return { rebuild, draw, cubes: () => cubes, destroy() { ro.disconnect(); renderer.dispose(); geo.dispose(); edges.dispose(); mats.forEach((m) => m.dispose()); } };
  }

  async function init() {
    if (webgl()) { try { api = await threeView(); } catch { api = null; } }
    if (!api && !destroyed) { clear(holder); api = svgFallback(); api.rebuild(); }
    lab();
  }
  async function demo() {
    for (shownLayers = 1; shownLayers <= hh; shownLayers++) { api?.rebuild(); info.textContent = `Layer ${shownLayers}: ${l} × ${w} = ${l * w} cubes  →  total ${l * w * shownLayers}`; sfx('pop', shownLayers * 2); await wait(650); }
    shownLayers = hh; f.readout.textContent = `${l} × ${w} = ${l * w} cubes in each layer, × ${hh} layers = ${l * w * hh}`;
  }
  if (explore) f.controls.append(stepper('Length', () => l, (v) => { l = v; api?.rebuild(); lab(); }, { min: 1, max: 6 }), stepper('Width', () => w, (v) => { w = v; api?.rebuild(); lab(); }, { min: 1, max: 5 }), stepper('Height', () => hh, (v) => { hh = v; shownLayers = v; api?.rebuild(); lab(); }, { min: 1, max: 5 }), ctl('Build layers', 'layer-group', demo));
  init();
  return { el: f.root, demo, destroy: () => { destroyed = true; api?.destroy?.(); } };
}
