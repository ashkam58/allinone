/* Midge the mole — an original hand-inked SVG mascot who thinks everything is "close enough".
   Moods: happy, talk, wow, think, dance. Also draws the soil layers behind the app. */
(function () {
  'use strict';
  const K = '#2A0B26', F = '#34447F', { rnd, ink } = window.RCScenes;
  const paw = s => `<g class="paw ${s > 0 ? 'pr' : 'pl'}"><path d="M${100 + 50 * s} 150C${100 + 54 * s} 128 ${100 + 74 * s} 118 ${100 + 88 * s} 124C${100 + 98 * s} 130 ${100 + 96 * s} 150 ${100 + 84 * s} 158C${100 + 70 * s} 166 ${100 + 52 * s} 164 ${100 + 50 * s} 150Z" fill="#FF9DB4" stroke="${K}" stroke-width="5.5"/><path d="M${100 + 72 * s} 122l${5 * s}-11M${100 + 83 * s} 122l${9 * s}-9M${100 + 92 * s} 130l${11 * s}-5" stroke="${K}" stroke-width="6" stroke-linecap="round"/></g>`;
  const svg = `<svg viewBox="0 0 200 190" aria-hidden="true" focusable="false"><g class="mole-b">
    <path d="M42 176C34 92 62 44 100 44C138 44 166 92 158 176Z" fill="${F}" stroke="${K}" stroke-width="6"/><path d="M66 176C62 140 78 124 100 124C122 124 138 140 134 176Z" fill="#7A8CD0"/>
    <path d="M58 78C60 38 140 38 142 78Z" fill="#FFCB2E" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M48 80Q100 66 152 80" stroke="${K}" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="100" cy="52" r="12" fill="#fff" stroke="${K}" stroke-width="5"/><path class="ray" d="M100 33V22M117 38l8-8M83 38l-8-8" stroke="${K}" stroke-width="5" stroke-linecap="round"/>
    <g class="specs"><circle cx="78" cy="99" r="18" fill="#fff" stroke="${K}" stroke-width="5.5"/><circle cx="122" cy="99" r="18" fill="#fff" stroke="${K}" stroke-width="5.5"/><path d="M96 97q4-4 8 0" stroke="${K}" stroke-width="5" fill="none"/><g class="eyes"><circle cx="81" cy="101" r="6" fill="${K}"/><circle cx="119" cy="101" r="6" fill="${K}"/></g></g>
    <path class="snout" d="M100 108C110 108 116 116 113 123C110 129 90 129 87 123C84 116 90 108 100 108Z" fill="#FF6A8E" stroke="${K}" stroke-width="5"/>
    <g class="m m-happy"><path d="M86 137Q100 149 114 137" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/><path d="M96 142v9h8v-9" fill="#fff" stroke="${K}" stroke-width="3"/></g><g class="m m-talk"><ellipse cx="100" cy="142" rx="11" ry="9" fill="${K}"/></g><g class="m m-wow"><path d="M82 133H118Q116 160 100 160Q84 160 82 133Z" fill="${K}"/><path d="M94 134v10h12v-10Z" fill="#fff"/></g><g class="m m-think"><path d="M90 143q10-7 20 1" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/></g>
    ${paw(-1)}${paw(1)}</g><path d="M4 190C14 168 34 164 50 170C66 158 92 160 104 168C122 156 148 160 158 170C176 164 190 172 197 190Z" fill="#8A3B1E" stroke="${K}" stroke-width="5.5"/><path d="M40 182h.1M84 178h.1M132 182h.1M166 180h.1" stroke="${K}" stroke-width="6" stroke-linecap="round"/></svg>`;
  function make(cls) { const el = document.createElement('div'); el.className = 'mole ' + (cls || ''); el.innerHTML = svg; el.dataset.mood = 'happy'; let t; el.mood = (m, ms) => { clearTimeout(t); el.dataset.mood = m; if (ms) t = setTimeout(() => { el.dataset.mood = 'happy'; }, ms); }; return el; }

  /* things you might find underground */
  const FIND = [
    '<path d="M4 22C2 10 16 2 28 6C40 10 40 26 28 30C16 34 6 32 4 22Z" fill="F"/>',                                                             // stone
    '<path d="M2 18q8-14 16 0t16 0 12-6" fill="none" stroke-width="8" stroke-linecap="round"/><path d="M2 18q8-14 16 0t16 0 12-6" fill="none" style="stroke:#FF9DB4" stroke-width="4" stroke-linecap="round"/>',   // worm
    '<path d="M22 22m0-3a3 3 0 1 1-3 3a6 6 0 1 1 7 6a10 10 0 1 1 5-12a14 14 0 1 1-20 16" fill="none" stroke-width="3.5" stroke-linecap="round"/>',    // ammonite
    '<path d="M8 8a5 5 0 0 1 8 4l14 14a5 5 0 0 1 4 8a5 5 0 0 1-8-3l-14-14a5 5 0 0 1-8-3a5 5 0 0 1 4-6Z" fill="#fff"/>',                             // bone
    '<path d="M6 30L14 6L22 14L30 4L38 30Z" fill="F"/><path d="M14 6L18 30M30 4L26 30"/>',                                                        // crystal
    '<circle cx="18" cy="20" r="13" fill="F"/><path d="M14 14v12M14 14h5a3 3 0 0 1 0 6h-5"/>'                                                     // coin
  ];
  /* one full-height layer of soil, with a wavy top and buried finds around the edges */
  function stratum(color, dark, i) {
    const pts = Array.from({ length: 9 }, (_, k) => [k * 150, 26 + (rnd(i * 13 + k) - .5) * 34]); let wave = `M0 ${pts[0][1]}`; for (let k = 1; k < 9; k++) wave += `Q${pts[k][0] - 75} ${pts[k][1] + (k % 2 ? 20 : -16)} ${pts[k][0]} ${pts[k][1]}`;
    const finds = Array.from({ length: 11 }, (_, k) => { const side = k % 2, x = side ? 84 + rnd(i * 31 + k) * 14 : rnd(i * 31 + k) * 13, y = 8 + k * 8.4; return `<svg class="find" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;transform:rotate(${Math.round(rnd(i + k * 7) * 360)}deg) scale(${(.8 + rnd(k + i * 5) * 1.1).toFixed(2)})" viewBox="0 0 44 38" fill="none" stroke="${K}" stroke-width="3" stroke-linejoin="round">${FIND[(k * 5 + i) % FIND.length].replace(/F"/g, dark + '"')}</svg>`; }).join('');
    return `<div class="stratum" style="background:${color}"><svg class="wave" viewBox="0 0 1200 60" preserveAspectRatio="none"><path d="${wave}V62H0Z" fill="${color}"/><path d="${wave}" fill="none" stroke="${K}" stroke-width="5" vector-effect="non-scaling-stroke"/></svg>${finds}</div>`;
  }
  window.RCMole = { make, stratum, ink };
})();
