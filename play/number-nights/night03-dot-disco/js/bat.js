/* Nox the bat DJ — an original animated SVG mascot. Moods: happy, talk, wow, think, dance. */
(function () {
  'use strict';
  const K = '#140C2E';
  const wing = side => `<g class="wing ${side > 0 ? 'wr' : 'wl'}"><path d="M${100 + 34 * side} 104 C${100 + 62 * side} 62 ${100 + 92 * side} 66 ${100 + 96 * side} 100 C${100 + 88 * side} 96 ${100 + 80 * side} 102 ${100 + 78 * side} 116 C${100 + 70 * side} 108 ${100 + 60 * side} 114 ${100 + 58 * side} 128 C${100 + 50 * side} 120 ${100 + 40 * side} 126 ${100 + 34 * side} 134Z" fill="#FF5C8F" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M${100 + 40 * side} 108 Q${100 + 66 * side} 88 ${100 + 88 * side} 92" fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/></g>`;
  const ear = s => `<g class="ear ${s > 0 ? 'er' : 'el'}"><path d="M${100 + 12 * s} 66 C${100 + 14 * s} 30 ${100 + 34 * s} 8 ${100 + 50 * s} 10 C${100 + 60 * s} 34 ${100 + 54 * s} 62 ${100 + 42 * s} 82Z" fill="#6A4BFF" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M${100 + 24 * s} 62 C${100 + 26 * s} 42 ${100 + 36 * s} 28 ${100 + 44 * s} 26 C${100 + 48 * s} 44 ${100 + 44 * s} 58 ${100 + 37 * s} 70Z" fill="#FFB3CB"/></g>`;
  const eye = s => `<g class="eye"><ellipse cx="${100 + 18 * s}" cy="98" rx="15" ry="17" fill="#fff" stroke="${K}" stroke-width="5"/><g class="pupil"><circle cx="${100 + 15 * s}" cy="100" r="7.5" fill="${K}"/><circle cx="${100 + 15 * s + 3}" cy="97" r="2.6" fill="#fff"/></g></g>`;
  const svg = `<svg viewBox="0 0 200 190" aria-hidden="true" focusable="false"><g class="body">${wing(-1)}${wing(1)}${ear(-1)}${ear(1)}
    <path d="M84 160 q-2 14 -10 14 M116 160 q2 14 10 14" fill="none" stroke="${K}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="100" cy="112" r="50" fill="#6A4BFF" stroke="${K}" stroke-width="6"/><ellipse cx="100" cy="136" rx="27" ry="20" fill="#A58BFF"/>
    <path d="M48 104 C46 48 154 48 152 104" fill="none" stroke="${K}" stroke-width="13"/><path d="M48 104 C46 48 154 48 152 104" fill="none" stroke="#FFD02E" stroke-width="6"/>
    <rect x="38" y="92" width="19" height="34" rx="9" fill="#FFD02E" stroke="${K}" stroke-width="5"/><rect x="143" y="92" width="19" height="34" rx="9" fill="#FFD02E" stroke="${K}" stroke-width="5"/>
    ${eye(-1)}${eye(1)}<g class="brows" stroke="${K}" stroke-width="5" stroke-linecap="round"><path d="M70 76 L88 72"/><path d="M112 68 L130 74"/></g>
    <g class="m m-happy"><path d="M84 124 Q100 140 116 124" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/><path d="M90 128 l3 8 4 -5Z M110 128 l-3 8 -4 -5Z" fill="#fff" stroke="${K}" stroke-width="2"/></g>
    <g class="m m-talk"><ellipse cx="100" cy="130" rx="11" ry="9" fill="${K}"/><ellipse cx="100" cy="134" rx="6" ry="4" fill="#FF5C8F"/></g>
    <g class="m m-wow"><path d="M80 121 H120 Q118 148 100 148 Q82 148 80 121Z" fill="${K}"/><path d="M90 141 Q100 133 110 141 Q106 147 100 147 Q94 147 90 141Z" fill="#FF5C8F"/><path d="M87 122 l4 9 5 -9Z M113 122 l-4 9 -5 -9Z" fill="#fff"/></g>
    <g class="m m-think"><path d="M90 130 Q98 124 112 131" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/></g></g></svg>`;
  function make(cls) {
    const el = document.createElement('div'); el.className = 'nox ' + (cls || ''); el.innerHTML = svg; el.dataset.mood = 'happy'; let t;
    el.mood = (m, ms) => { clearTimeout(t); el.dataset.mood = m; if (ms) t = setTimeout(() => { el.dataset.mood = 'happy'; }, ms); };
    return el;
  }
  window.DDBat = { make };
})();
