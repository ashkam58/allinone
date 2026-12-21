// Lightweight 2.5D hero scene: floating low-poly math shapes with gentle parallax (Three.js, lazy-loaded).
import { isReduced } from '../core/anim.js';
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export async function startHero3D(canvas) {
  if (!canvas || isReduced() || navigator.connection?.saveData) return () => {};
  try { const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) return () => {}; } catch { return () => {}; }
  let THREE; try { THREE = await import(THREE_URL); } catch { return () => {}; }
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); renderer.setPixelRatio(Math.min(1.75, devicePixelRatio || 1));
  const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(45, 1, 0.1, 100); cam.position.z = 16;
  scene.add(new THREE.AmbientLight(0xffffff, 0.8)); const dl = new THREE.DirectionalLight(0xffffff, 1); dl.position.set(4, 8, 10); scene.add(dl);
  const cols = [0x7b4dff, 0xff7a59, 0x3bb3ff, 0x2ed9a3, 0xffd93d, 0xff5fa2];
  const geos = [new THREE.IcosahedronGeometry(0.9, 0), new THREE.OctahedronGeometry(0.9, 0), new THREE.TorusGeometry(0.7, 0.28, 12, 28), new THREE.BoxGeometry(1.1, 1.1, 1.1), new THREE.TetrahedronGeometry(1, 0), new THREE.ConeGeometry(0.7, 1.3, 4), new THREE.DodecahedronGeometry(0.8, 0)];
  const items = [];
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(geos[i % geos.length], new THREE.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.45, metalness: 0.05, flatShading: true }));
    const side = i % 2 ? 1 : -1; m.position.set(side * (5 + Math.random() * 6), (Math.random() - 0.5) * 9, -Math.random() * 8); m.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    const sc = 0.55 + Math.random() * 0.7; m.scale.setScalar(sc); m.userData = { sp: 0.2 + Math.random() * 0.4, ph: Math.random() * 6, y0: m.position.y };
    scene.add(m); items.push(m);
  }
  let mx = 0, my = 0, raf = 0, running = true;
  const onMove = (e) => { mx = (e.clientX / innerWidth - 0.5) * 2; my = (e.clientY / innerHeight - 0.5) * 2; };
  addEventListener('pointermove', onMove, { passive: true });
  const fit = () => { const w = canvas.clientWidth, hh = canvas.clientHeight; if (!w || !hh) return; renderer.setSize(w, hh, false); cam.aspect = w / hh; cam.updateProjectionMatrix(); };
  const ro = new ResizeObserver(fit); ro.observe(canvas); fit();
  const clock = new THREE.Clock();
  const loop = () => {
    if (!running) return; raf = requestAnimationFrame(loop);
    const t = clock.getElapsedTime();
    for (const m of items) { m.rotation.x += 0.004 * m.userData.sp * 3; m.rotation.y += 0.006 * m.userData.sp * 3; m.position.y = m.userData.y0 + Math.sin(t * m.userData.sp + m.userData.ph) * 0.5; }
    cam.position.x += (mx * 1.2 - cam.position.x) * 0.04; cam.position.y += (-my * 0.8 - cam.position.y) * 0.04; cam.lookAt(0, 0, 0);
    renderer.render(scene, cam);
  };
  const vis = () => { if (document.hidden) { running = false; cancelAnimationFrame(raf); } else if (!running) { running = true; loop(); } };
  document.addEventListener('visibilitychange', vis);
  canvas.classList.add('on'); loop();
  return () => { running = false; cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('pointermove', onMove); document.removeEventListener('visibilitychange', vis); renderer.dispose(); };
}
