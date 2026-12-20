// Sound & accessibility settings dialog
import { h, icon, put } from '../core/dom.js';
import { store } from '../core/store.js';
import { audio } from '../core/audio.js';
import { setReducedMotion, systemPrefersReduced } from '../core/anim.js';
import { canSpeak, speak } from '../core/speech.js';

export function applyMotion() { const m = store.settings.motion; setReducedMotion(m === 'on' || (m === 'auto' && systemPrefersReduced())); }

let dlg = null;
const toggle = (id, label, desc, get, set, ic) => {
  const input = h('input', { type: 'checkbox', id, role: 'switch' }); input.checked = get();
  input.addEventListener('change', () => { set(input.checked); audio.play('tap'); });
  return h('label', { class: 'set-row', for: id }, h('span', { class: 'set-ic' }, icon(ic)), h('span', { class: 'set-text' }, h('strong', { text: label }), h('small', { text: desc })), h('span', { class: 'switch' }, input, h('span', { class: 'switch-ui', 'aria-hidden': 'true' })));
};
const slider = (id, label, get, set, ic) => {
  const input = h('input', { type: 'range', id, min: 0, max: 100, step: 5 }); input.value = Math.round(get() * 100);
  input.addEventListener('input', () => set(input.value / 100));
  return h('label', { class: 'set-row', for: id }, h('span', { class: 'set-ic' }, icon(ic)), h('span', { class: 'set-text' }, h('strong', { text: label })), input);
};
export function openSettings() {
  if (!dlg) {
    dlg = h('dialog', { class: 'settings-dlg', 'aria-labelledby': 'set-h' });
    document.body.append(dlg);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  }
  const st = store.settings;
  const motion = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Reduced motion' }, ...['auto', 'on', 'off'].map((v) => { const b = h('button', { type: 'button', role: 'radio', 'aria-checked': String(st.motion === v), class: st.motion === v ? 'on' : '', text: { auto: 'Auto', on: 'Calm', off: 'Full' }[v] }); b.addEventListener('click', () => { store.setSetting('motion', v); applyMotion(); motion.querySelectorAll('button').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)); }); }); return b; }));
  dlg.innerHTML = '';
  put(dlg,
    h('div', { class: 'dlg-head' }, h('h2', { id: 'set-h' }, icon('sliders'), ' Settings'), h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Close settings', onClick: () => dlg.close() }, icon('xmark'))),
    h('h3', { class: 'set-group', text: 'Sound' }),
    toggle('set-music', 'Background music', 'Soft piano, marimba and gentle pads', () => st.music, (v) => audio.setMusic(v), 'music'),
    toggle('set-sfx', 'Sound effects', 'Gentle chimes for answers and buttons', () => st.sfx, (v) => audio.setSfx(v), 'bell'),
    slider('set-vol', 'Volume', () => st.volume, (v) => audio.setVolume(v), 'volume-high'),
    slider('set-int', 'Music intensity', () => st.intensity, (v) => audio.setIntensity(v), 'wave-square'),
    toggle('set-silent', 'Silent mode', 'Turns off all music, sounds and voice', () => st.silent, (v) => audio.setSilent(v), 'volume-xmark'),
    h('h3', { class: 'set-group', text: 'Comfort' }),
    canSpeak() ? toggle('set-read', 'Read questions aloud', 'Uses your device voice (music gets quieter while it talks)', () => st.readAloud, (v) => { store.setSetting('readAloud', v); if (v) speak('I will read each question to you.'); }, 'comment-dots') : null,
    h('div', { class: 'set-row' }, h('span', { class: 'set-ic' }, icon('person-running')), h('span', { class: 'set-text' }, h('strong', { text: 'Animations' }), h('small', { text: 'Auto follows your device setting. Calm keeps movement to a minimum.' })), motion),
    h('p', { class: 'set-note', text: 'Music only starts after you tap something, and never plays over the read-aloud voice.' }),
  );
  dlg.showModal();
}
