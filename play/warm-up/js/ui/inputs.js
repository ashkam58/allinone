// Answer input components for every question format.
import { h, icon, drag } from '../core/dom.js';
import { rich } from '../core/rich.js';
import { audio } from '../core/audio.js';
import * as A from '../core/anim.js';
import { shapeSVG, linePairSVG } from '../viz/shapelib.js';
import { shuffle as shuf } from '../engine/gen/util.js';

const tap = () => audio.play('tap');
const checkBtn = (onClick, label = 'Check') => h('button', { class: 'btn btn-primary btn-check', type: 'button', onClick }, icon('check'), h('span', { text: label }));
const svgWrap = (inner, vb = '-60 -60 120 120') => `<svg viewBox="${vb}" class="choice-svg" aria-hidden="true">${inner}</svg>`;

export function createInput(q, ctx) {
  const fn = { mcq, number, fraction, order, tap: tapper, match, build, viz }[q.format] || number;
  return fn(q, ctx);
}

function mcq(q, { onSubmit }) {
  const el = h('div', { class: `choices layout-${q.layout || (q.choices.length <= 2 ? 'row' : 'grid')}`, role: 'group', 'aria-label': 'Answer choices' });
  const buttons = q.choices.map((c, i) => {
    const visual = c.shape ? svgWrap(shapeSVG(c.shape.kind, c.shape.color)) : c.lines ? svgWrap(linePairSVG(c.lines)) : '';
    const b = h('button', { class: `choice ${visual ? 'has-visual' : ''}`, type: 'button', 'data-value': c.value, 'aria-label': c.shape || c.lines ? c.label : null, html: `${visual}<span class="choice-key" aria-hidden="true">${i + 1}</span><span class="choice-label">${visual ? `<span class="sr-only">${c.label}</span>` : rich(c.label)}</span>` });
    b.addEventListener('click', () => { if (b.disabled || el.classList.contains('locked')) return; tap(); onSubmit(c.value); });
    el.append(b); return b;
  });
  const find = (v) => buttons.find((b) => b.dataset.value === String(v));
  return {
    el, keys: (e) => { const n = Number(e.key); if (n >= 1 && n <= buttons.length && !buttons[n - 1].disabled) { buttons[n - 1].click(); return true; } return false; },
    focus: () => buttons.find((b) => !b.disabled)?.focus(),
    markWrong: (v) => { const b = find(v); if (b) { b.classList.add('wrong'); b.disabled = true; A.wiggle(b); } },
    markCorrect: (v) => { const b = find(v); b?.classList.add('correct'); A.pop(b, 1.06); },
    reveal: () => { find(q.answer)?.classList.add('correct', 'revealed'); },
    lock: () => { el.classList.add('locked'); buttons.forEach((b) => (b.disabled = true)); },
  };
}

function keypad(onKey, { neg, dec, extra = [] }) {
  const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', neg ? '−' : '', '0', dec ? '.' : ''];
  const pad = h('div', { class: 'keypad', role: 'group', 'aria-label': 'Number keypad' });
  for (const k of keys) pad.append(k ? h('button', { class: 'key', type: 'button', text: k, 'aria-label': k === '−' ? 'minus sign' : k, onClick: () => { tap(); onKey(k); } }) : h('span', { class: 'key key-empty', 'aria-hidden': 'true' }));
  pad.append(h('button', { class: 'key key-del', type: 'button', 'aria-label': 'Delete', onClick: () => { tap(); onKey('del'); } }, icon('delete-left')));
  extra.forEach((x) => pad.append(x));
  return pad;
}
function number(q, { onSubmit }) {
  let val = ''; let wrongShown = false;
  const disp = h('div', { class: 'num-display', role: 'textbox', 'aria-label': 'Your answer', 'aria-live': 'polite', tabindex: 0 });
  const unit = q.unit && q.unit !== '₹' ? h('span', { class: 'num-unit', text: q.unit }) : null;
  const pre = q.unit === '₹' ? h('span', { class: 'num-unit pre', text: '₹' }) : null;
  const render = () => { disp.textContent = val || '?'; disp.classList.toggle('empty', !val); };
  const submit = () => { if (!val || val === '−' || val === '.') { A.wiggle(disp); return; } onSubmit(val); };
  const onKey = (k) => {
    if (wrongShown) { val = ''; wrongShown = false; disp.classList.remove('wrong'); }
    if (k === 'del') val = val.slice(0, -1);
    else if (k === '−') val = val.startsWith('−') ? val.slice(1) : '−' + val;
    else if (k === '.') { if (!val.includes('.')) val = (val === '' || val === '−' ? val + '0' : val) + '.'; }
    else if (val.replace(/[−.]/g, '').length < 9) val = val === '0' ? k : val === '−0' ? '−' + k : val + k;
    render();
  };
  const pad = keypad(onKey, { neg: q.neg, dec: q.dec, extra: [checkBtn(submit)] });
  const el = h('div', { class: 'num-input' }, h('div', { class: 'num-row' }, pre, disp, unit), pad);
  render();
  return {
    el, keys: (e) => { if (/^[0-9]$/.test(e.key)) onKey(e.key); else if (e.key === '-' && q.neg) onKey('−'); else if (e.key === '.' && q.dec) onKey('.'); else if (e.key === 'Backspace') onKey('del'); else if (e.key === 'Enter') submit(); else return false; return true; },
    focus: () => disp.focus(), markWrong: () => { wrongShown = true; disp.classList.add('wrong'); A.wiggle(disp); }, markCorrect: () => { disp.classList.add('correct'); A.pop(disp); },
    reveal: () => { val = String(q.answer).replace('-', '−'); render(); disp.classList.remove('wrong'); disp.classList.add('correct', 'revealed'); }, lock: () => el.classList.add('locked'),
  };
}

function fraction(q, { onSubmit }) {
  const v = { n: '', d: '' }; let cur = 'n'; let wrongShown = false;
  const box = (k) => h('button', { class: 'frac-box', type: 'button', 'aria-label': k === 'n' ? 'Numerator (top)' : 'Denominator (bottom)', onClick: () => { cur = k; render(); } });
  const nb = box('n'), db = box('d');
  const render = () => { nb.textContent = v.n || '?'; db.textContent = v.d || '?'; nb.classList.toggle('active', cur === 'n'); db.classList.toggle('active', cur === 'd'); };
  const submit = () => { if (!v.n || !v.d || v.d === '0') { A.wiggle(v.n ? db : nb); return; } onSubmit({ n: v.n.replace('−', '-'), d: v.d }); };
  const onKey = (k) => {
    if (wrongShown) { v.n = ''; v.d = ''; cur = 'n'; wrongShown = false; el.querySelector('.frac-input-wrap').classList.remove('wrong'); }
    if (k === 'del') { if (!v[cur] && cur === 'd') cur = 'n'; else v[cur] = v[cur].slice(0, -1); }
    else if (k === '−') { if (cur === 'n') v.n = v.n.startsWith('−') ? v.n.slice(1) : '−' + v.n; }
    else if (k === 'next') cur = cur === 'n' ? 'd' : 'n';
    else if (v[cur].replace('−', '').length < 4) v[cur] += k;
    render();
  };
  const nextBtn = h('button', { class: 'key key-next', type: 'button', 'aria-label': 'Switch between top and bottom', onClick: () => { tap(); onKey('next'); } }, icon('arrows-up-down'));
  const pad = keypad(onKey, { neg: q.neg || q.answer.n < 0, dec: false, extra: [nextBtn, checkBtn(submit)] });
  const el = h('div', { class: 'num-input frac-input' }, h('div', { class: 'frac-input-wrap' }, nb, h('span', { class: 'frac-bar' }), db), h('p', { class: 'input-help', text: 'Tap the top or bottom box, then type. ⇅ switches boxes.' }), pad);
  render();
  return {
    el, keys: (e) => { if (/^[0-9]$/.test(e.key)) onKey(e.key); else if (e.key === 'Backspace') onKey('del'); else if (['/', 'Tab', 'ArrowDown', 'ArrowUp'].includes(e.key)) onKey('next'); else if (e.key === 'Enter') submit(); else if (e.key === '-') onKey('−'); else return false; return true; },
    focus: () => nb.focus(), markWrong: () => { wrongShown = true; el.querySelector('.frac-input-wrap').classList.add('wrong'); A.wiggle(el.querySelector('.frac-input-wrap')); },
    markCorrect: () => el.querySelector('.frac-input-wrap').classList.add('correct'), reveal: () => { v.n = String(q.answer.n).replace('-', '−'); v.d = String(q.answer.d); render(); el.querySelector('.frac-input-wrap').classList.remove('wrong'); el.querySelector('.frac-input-wrap').classList.add('correct'); }, lock: () => el.classList.add('locked'),
  };
}

function order(q, { onSubmit }) {
  let items = [...q.items]; if (items.every((it, i) => it.value === q.answer[i])) items = shuf(items);
  let sel = null;
  const row = h('div', { class: 'order-row', role: 'list' });
  const dir = h('div', { class: 'order-dir' }, h('span', { text: q.dir?.[0] || 'first' }), icon('arrow-right-long'), h('span', { text: q.dir?.[1] || 'last' }));
  function render() {
    row.innerHTML = '';
    items.forEach((it, i) => {
      const tile = h('button', { class: `order-tile ${sel === i ? 'selected' : ''}`, type: 'button', role: 'listitem', 'aria-label': `${it.label}, position ${i + 1}`, html: rich(it.label) });
      tile.addEventListener('click', () => { if (el.classList.contains('locked')) return; if (sel === null) { sel = i; tap(); } else { if (sel !== i) { [items[sel], items[i]] = [items[i], items[sel]]; audio.play('pop'); } sel = null; } render(); });
      tile.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' && i > 0) { [items[i - 1], items[i]] = [items[i], items[i - 1]]; render(); row.children[i - 1].focus(); } if (e.key === 'ArrowRight' && i < items.length - 1) { [items[i + 1], items[i]] = [items[i], items[i + 1]]; render(); row.children[i + 1].focus(); } });
      // drag to reorder
      drag(tile, { start: (e) => { tile.classList.add('dragging'); tile._x = e.clientX; tile._y = e.clientY; tile._moved = false; }, move: (e) => { const dx = e.clientX - tile._x, dy = e.clientY - tile._y; if (Math.hypot(dx, dy) > 6) tile._moved = true; tile.style.transform = `translate(${dx}px, ${dy}px)`; },
        end: (e) => { tile.classList.remove('dragging'); tile.style.transform = ''; if (!tile._moved) { tile.click(); return; } const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('.order-tile'); const j = target ? [...row.children].indexOf(target) : -1; if (j >= 0 && j !== i) { const [m] = items.splice(i, 1); items.splice(j, 0, m); audio.play('pop'); } sel = null; render(); } });
      row.append(tile);
    });
  }
  const el = h('div', { class: 'order-input' }, dir, row, h('p', { class: 'input-help', text: 'Drag the tiles, or tap two tiles to swap them.' }), checkBtn(() => onSubmit(items.map((i) => i.value))));
  render();
  return { el, focus: () => row.firstChild?.focus(),
    markWrong: () => { [...row.children].forEach((tile, i) => tile.classList.toggle('misplaced', items[i].value !== q.answer[i])); A.wiggle(row); },
    markCorrect: () => row.classList.add('correct'), reveal: () => { items = q.answer.map((v) => q.items.find((i) => i.value === v)); render(); row.classList.add('correct'); }, lock: () => el.classList.add('locked') };
}

function tapper(q, { onSubmit }) {
  const chosen = new Set();
  const grid = h('div', { class: 'tap-grid', role: 'group' });
  const tiles = q.items.map((it) => {
    const visual = it.shape ? svgWrap(shapeSVG(it.shape.kind, it.shape.color, { size: it.shape.size || 1, rot: it.shape.rot || 0 })) : '';
    const b = h('button', { class: `tap-tile ${visual ? 'has-visual' : ''}`, type: 'button', 'aria-pressed': 'false', 'aria-label': it.label, html: visual || rich(it.label) });
    b.addEventListener('click', () => { if (el.classList.contains('locked')) return; if (chosen.has(it.value)) chosen.delete(it.value); else chosen.add(it.value); b.classList.toggle('on', chosen.has(it.value)); b.setAttribute('aria-pressed', chosen.has(it.value)); b.classList.remove('wrong', 'missed'); tap(); });
    grid.append(b); return [it.value, b];
  });
  const el = h('div', { class: 'tap-input' }, grid, checkBtn(() => onSubmit([...chosen])));
  const want = new Set(q.answer);
  return { el, focus: () => tiles[0]?.[1].focus(),
    markWrong: () => { tiles.forEach(([v, b]) => { if (chosen.has(v) && !want.has(v)) b.classList.add('wrong'); }); A.wiggle(grid); },
    markCorrect: () => tiles.forEach(([v, b]) => want.has(v) && b.classList.add('correct')),
    reveal: () => tiles.forEach(([v, b]) => { b.classList.remove('wrong'); if (want.has(v)) b.classList.add('correct'); else b.classList.remove('on'); }), lock: () => el.classList.add('locked') };
}

const PAIR_COL = ['#7B4DFF', '#FF7A59', '#20B486', '#3BB3FF', '#FF5FA2'];
function match(q, { onSubmit }) {
  const left = shuf(q.pairs.map((p, i) => ({ ...p.l, id: i }))), right = shuf(q.pairs.map((p, i) => ({ ...p.r, id: i })));
  const links = new Map(); let pickL = null;
  const colL = h('div', { class: 'match-col' }), colR = h('div', { class: 'match-col' });
  const btnL = left.map((it) => { const b = h('button', { class: 'match-item', type: 'button', html: rich(it.label) }); b.addEventListener('click', () => { if (el.classList.contains('locked')) return; if (links.has(it.id)) links.delete(it.id); pickL = it.id; tap(); render(); }); colL.append(b); return [it, b]; });
  const btnR = right.map((it) => { const b = h('button', { class: 'match-item', type: 'button', html: rich(it.label) }); b.addEventListener('click', () => { if (el.classList.contains('locked') || pickL === null) return; for (const [k, v] of links) if (v === it.id) links.delete(k); links.set(pickL, it.id); pickL = null; audio.play('pop'); render(); }); colR.append(b); return [it, b]; });
  const go = checkBtn(() => onSubmit([...links].map(([l, r]) => [left.find((x) => x.id === l).value, right.find((x) => x.id === r).value])));
  function render() {
    const order = [...links.keys()];
    btnL.forEach(([it, b]) => { const k = order.indexOf(it.id); b.classList.toggle('picked', pickL === it.id); b.style.setProperty('--pc', k >= 0 ? PAIR_COL[k % 5] : ''); b.classList.toggle('linked', k >= 0); b.dataset.n = k >= 0 ? k + 1 : ''; });
    btnR.forEach(([it, b]) => { const entry = [...links].find(([, r]) => r === it.id); const k = entry ? order.indexOf(entry[0]) : -1; b.style.setProperty('--pc', k >= 0 ? PAIR_COL[k % 5] : ''); b.classList.toggle('linked', k >= 0); b.dataset.n = k >= 0 ? k + 1 : ''; b.classList.toggle('ready', pickL !== null); });
    go.disabled = links.size !== q.pairs.length;
  }
  const el = h('div', { class: 'match-input' }, h('p', { class: 'input-help', text: 'Tap an item on the left, then its partner on the right.' }), h('div', { class: 'match-cols' }, colL, h('div', { class: 'match-mid', html: '<i class="fa-solid fa-link"></i>' }), colR), go);
  render();
  return { el, focus: () => btnL[0]?.[1].focus(),
    markWrong: () => { for (const [l, r] of links) { const lv = left.find((x) => x.id === l).value, rv = right.find((x) => x.id === r).value; if (lv !== rv) { btnL.find(([x]) => x.id === l)[1].classList.add('wrong'); links.delete(l); } } render(); A.wiggle(colL); },
    markCorrect: () => el.classList.add('correct'),
    reveal: () => { links.clear(); left.forEach((l) => links.set(l.id, right.find((r) => r.value === l.value && ![...links.values()].includes(r.id)).id)); btnL.forEach(([, b]) => b.classList.remove('wrong')); render(); el.classList.add('correct'); }, lock: () => el.classList.add('locked') };
}

function build(q, { onSubmit }) {
  const slots = Array(q.slots).fill(null); const used = new Set();
  const slotRow = h('div', { class: 'build-slots' }), bank = h('div', { class: 'build-bank' });
  function render() {
    slotRow.innerHTML = ''; bank.innerHTML = '';
    slots.forEach((s, i) => { const b = h('button', { class: `build-slot ${s == null ? 'empty' : ''}`, type: 'button', 'aria-label': s == null ? `Empty slot ${i + 1}` : `Remove ${q.tiles[s]}`, text: s == null ? '' : q.tiles[s] }); b.addEventListener('click', () => { if (el.classList.contains('locked') || s == null) return; used.delete(s); slots[i] = null; tap(); render(); }); slotRow.append(b); });
    q.tiles.forEach((tl, k) => { const b = h('button', { class: `build-tile ${used.has(k) ? 'used' : ''}`, type: 'button', text: tl, disabled: used.has(k) }); b.addEventListener('click', () => { if (el.classList.contains('locked')) return; const i = slots.indexOf(null); if (i < 0) return; slots[i] = k; used.add(k); audio.play('pop'); render(); }); bank.append(b); });
  }
  const el = h('div', { class: 'build-input' }, slotRow, bank, h('div', { class: 'build-actions' }, h('button', { class: 'btn btn-ghost', type: 'button', onClick: () => { slots.fill(null); used.clear(); render(); } }, icon('eraser'), h('span', { text: 'Clear' })), checkBtn(() => { if (slots.includes(null)) { A.wiggle(slotRow); return; } onSubmit(slots.map((k) => q.tiles[k])); })));
  render();
  return { el, focus: () => bank.firstChild?.focus(), markWrong: () => { slotRow.classList.add('wrong'); A.wiggle(slotRow); setTimeout(() => slotRow.classList.remove('wrong'), 900); }, markCorrect: () => slotRow.classList.add('correct'),
    reveal: () => { const acc = q.accept[0]; used.clear(); acc.forEach((tk, i) => { const k = q.tiles.findIndex((x, j) => x === tk && !used.has(j)); slots[i] = k; used.add(k); }); render(); slotRow.classList.add('correct'); }, lock: () => el.classList.add('locked') };
}

function viz(q, { onSubmit, getVizValue, describe, resetViz }) {
  const read = h('div', { class: 'viz-answer-read', 'aria-live': 'polite' });
  const el = h('div', { class: 'viz-answer' }, h('p', { class: 'input-help', html: '<i class="fa-solid fa-hand-pointer"></i> Use the picture above to show your answer.' }), read,
    h('div', { class: 'build-actions' }, resetViz ? h('button', { class: 'btn btn-ghost', type: 'button', onClick: resetViz }, icon('rotate-left'), h('span', { text: 'Start over' })) : null, checkBtn(() => onSubmit(getVizValue()))));
  return { el, update: (v) => { read.textContent = describe ? describe(v) : ''; }, focus: () => el.querySelector('.btn-check')?.focus(), markWrong: () => A.wiggle(read), markCorrect: () => read.classList.add('correct'), reveal: () => {}, lock: () => el.classList.add('locked') };
}
