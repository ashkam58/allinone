/* Dot Disco — teacher page: results, misconceptions and full solutions. */
(function () {
  'use strict';
  const D = window.DD, $ = s => document.querySelector(s), KEY = 'nn-night03';
  let st = {}; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* none yet */ }
  const log = st.log || [], esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '–', mins = s => s < 60 ? `${s} s` : `${Math.round(s / 60)} min`;
  const cap = s => s[0].toUpperCase() + s.slice(1), rounds = st.rounds || { easy: 1, medium: 1, hard: 1 };

  if (!log.length) { $('#sum').innerHTML = '<p>No answers yet. Results appear here after the first question.</p>'; $('#mis').hidden = $('#logS').hidden = true; } else {
    const sum = (a, f) => a.reduce((t, x) => t + f(x), 0), tracks = Object.entries(st.tracks || {}).filter(([, t]) => t.done).length;
    $('#sum').innerHTML = `<div class="nums"><div><b>${log.length}</b>questions answered</div><div><b>${pct(log.filter(l => l.ok).length, log.length)}</b>right on the first try</div><div><b>${sum(log, l => l.h)}</b>hints used</div><div><b>${mins(sum(log, l => l.sec))}</b>on questions</div><div><b>${tracks}/6</b>tracks finished</div></div>`;
    const rows = Object.keys(D.SKILLS).map(k => {
      const a = log.filter(l => l.s === k), last = a.slice(-6), good = last.filter(l => l.ok && !l.h && !l.seen).length;
      const state = !a.length ? 'Not started' : a.length < 4 ? 'Needs more answers' : good >= 5 ? 'Mastered' : good >= 3 ? 'Getting there' : 'Needs revision';
      const track = D.TRACKS.findIndex(t => t.id === k), todo = state === 'Mastered' ? 'Move on to hard and boss' : state === 'Needs revision' ? `Replay track ${track + 1}, ${D.TRACKS[track].name}` : state === 'Getting there' ? 'One more medium round' : `Track ${track + 1}, ${D.TRACKS[track].name}`;
      return `<tr><td><b>${D.SKILLS[k]}</b></td><td class="n">${a.length}</td><td class="n">${pct(a.filter(l => l.ok).length, a.length)}</td><td class="n">${sum(a, l => l.h)}</td><td>${state}</td><td>${todo}</td></tr>`;
    });
    $('#skills').innerHTML = `<table style="margin-top:26px"><thead><tr><th>Skill</th><th>Answered</th><th>First try</th><th>Hints</th><th>Status</th><th>Do next</th></tr></thead><tbody>${rows.join('')}</tbody></table><p>“Mastered” means at least 5 of the last 6 were right first time with no hints.</p>`;
    const tags = {}; log.forEach(l => (l.tags || []).forEach(t => { (tags[t] = tags[t] || { n: 0, ex: l }).n++; tags[t].ex = l; })); const T = Object.entries(tags).sort((a, b) => b[1].n - a[1].n);
    $('#tags').innerHTML = T.length ? `<div class="tw"><table><thead><tr><th>Pattern seen</th><th>Times</th><th>Latest example</th></tr></thead><tbody>${T.map(([t, v]) => `<tr><td><b>${esc(t)}</b></td><td class="n">${v.n}</td><td>${esc(v.ex.p)}<br>Answered: ${esc(v.ex.g[0])}. Correct: ${esc(v.ex.a)}</td></tr>`).join('')}</tbody></table></div>` : '<p>No repeated mistakes so far.</p>';
    $('#log').innerHTML = `<table><thead><tr><th>When</th><th>Question</th><th>Answers given</th><th>Correct answer</th><th>Hints</th><th>Time</th></tr></thead><tbody>${log.slice(-150).reverse().map(l => `<tr><td class="n">${new Date(l.t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</td><td>${esc(l.p)}</td><td>${l.g.length ? l.g.map(esc).join('<br>') : 'None'}${l.seen ? '<br>Asked to see the solution' : ''}</td><td>${esc(l.a)}</td><td class="n">${l.h}</td><td class="n">${mins(l.sec)}</td></tr>`).join('')}</tbody></table>`;
  }

  const set = $('#set'), round = $('#round');
  [...D.TRACKS.map((t, i) => ['t:' + t.id, `Track ${i + 1}: ${t.name}`]), ...D.LEVELS.map(l => ['l:' + l, cap(l) + ' practice']), ['b', 'Boss']].forEach(([v, t]) => set.add(new Option(t, v)));
  const now = v => v === 'b' ? 1 : v[0] === 't' ? ((st.tracks || {})[v.slice(2)] || {}).visit || 1 : rounds[v.slice(2)];
  const fill = () => { const n = set.value === 'b' ? 1 : Math.max(12, now(set.value) + 3); round.innerHTML = ''; for (let i = 1; i <= n; i++) round.add(new Option(i + (i === now(set.value) && n > 1 ? ' (current)' : ''), i)); round.value = now(set.value); round.disabled = n === 1; show(); };
  const show = () => {
    const v = set.value, r = +round.value, qs = v === 'b' ? D.BOSS : v[0] === 't' ? D.trackSet(v.slice(2), r) : D.levelSet(v.slice(2), r);
    $('#sol').innerHTML = qs.map((q, i) => `<li><div><h3>${i + 1}. ${esc(q.title)}</h3>${esc(D.plain(q.prompt))}${['choice', 'multi', 'pair'].includes(q.kind) ? `<div class="opt">${q.kind === 'pair' ? 'Shelf' : 'Choices'}: ${q.options.map(esc).join(' | ')}</div>` : ''}</div><div><span class="a">Answer: ${esc(D.answerText(q))}${q.kind === 'pair' ? ' (one possible way)' : ''}</span><ul>${q.steps.map(s => `<li>${esc(D.plain(s))}</li>`).join('')}</ul></div></li>`).join('');
  };
  set.onchange = fill; round.onchange = show; fill(); $('#print').onclick = () => print();
  $('#reset').onclick = () => { if (confirm('Clear all stars, progress and answers on this device? This cannot be undone.')) { localStorage.removeItem(KEY); location.reload(); } };
})();
