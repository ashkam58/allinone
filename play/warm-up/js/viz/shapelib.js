// SVG strings for shapes, solids, icons and line pairs (used in choices, tiles and visualisations)
const NAVY = '#1B1F4B';
export function polyPoints(kind) {
  const reg = (n, r = 40, rot = -90) => Array.from({ length: n }, (_, i) => { const a = ((rot + (360 / n) * i) * Math.PI) / 180; return [r * Math.cos(a), r * Math.sin(a)]; });
  switch (kind) {
    case 'triangle': case 'equilateral triangle': return reg(3, 44, -90).map(([x, y]) => [x, y + 8]);
    case 'isosceles triangle': return [[0, -40], [26, 36], [-26, 36]];
    case 'right triangle': return [[-34, -36], [-34, 36], [36, 36]];
    case 'scalene triangle': return [[-40, 34], [42, 34], [-6, -36]];
    case 'square': return [[-36, -36], [36, -36], [36, 36], [-36, 36]];
    case 'rectangle': return [[-46, -28], [46, -28], [46, 28], [-46, 28]];
    case 'rhombus': return [[0, -44], [32, 0], [0, 44], [-32, 0]];
    case 'kite': return [[0, -44], [28, -12], [0, 44], [-28, -12]];
    case 'trapezoid': return [[-24, -30], [24, -30], [46, 30], [-46, 30]];
    case 'parallelogram': return [[-28, -30], [46, -30], [28, 30], [-46, 30]];
    case 'pentagon': case 'regular pentagon': return reg(5, 42);
    case 'hexagon': case 'regular hexagon': return reg(6, 42, 0);
    case 'heptagon': return reg(7, 42);
    case 'octagon': case 'regular octagon': return reg(8, 42, 22.5);
    default: return null;
  }
}
export function shapeSVG(kind, color = '#7B4DFF', { size = 1, rot = 0, stroke = NAVY } = {}) {
  const tr = `rotate(${rot}) scale(${size})`;
  const pts = polyPoints(kind);
  let body;
  if (pts) body = `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="${color}" stroke="${stroke}" stroke-width="4" stroke-linejoin="round"/>`;
  else if (kind === 'circle') body = `<circle r="40" fill="${color}" stroke="${stroke}" stroke-width="4"/>`;
  else if (kind === 'oval') body = `<ellipse rx="48" ry="30" fill="${color}" stroke="${stroke}" stroke-width="4"/>`;
  else if (kind === 'star') body = `<path d="M0 -44 l12.5 25.5 28 4 -20.3 19.8 4.8 28 -25-13.2 -25 13.2 4.8-28 -20.3-19.8 28-4z" fill="${color}" stroke="${stroke}" stroke-width="4" stroke-linejoin="round"/>`;
  else if (kind === 'heart') body = `<path d="M0 38 C-50 6 -44 -40 -14 -38 C-4 -38 0 -28 0 -22 C0 -28 4 -38 14 -38 C44 -40 50 6 0 38Z" fill="${color}" stroke="${stroke}" stroke-width="4"/>`;
  else body = solidSVG(kind, color);
  return `<g transform="${tr}">${body}</g>`;
}
export function solidSVG(kind, color = '#3BB3FF') {
  const dark = shade(color, -0.22), light = shade(color, 0.25);
  switch (kind) {
    case 'cube': return `<g stroke="${NAVY}" stroke-width="3.5" stroke-linejoin="round"><path d="M-30 -14 L0 -30 L30 -14 L0 2Z" fill="${light}"/><path d="M-30 -14 L0 2 L0 38 L-30 22Z" fill="${color}"/><path d="M30 -14 L0 2 L0 38 L30 22Z" fill="${dark}"/></g>`;
    case 'cuboid': return `<g stroke="${NAVY}" stroke-width="3.5" stroke-linejoin="round"><path d="M-44 -10 L-10 -26 L44 -10 L10 6Z" fill="${light}"/><path d="M-44 -10 L10 6 L10 34 L-44 18Z" fill="${color}"/><path d="M44 -10 L10 6 L10 34 L44 18Z" fill="${dark}"/></g>`;
    case 'sphere': return `<defs><radialGradient id="sg${color.slice(1)}" cx="35%" cy="30%"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></radialGradient></defs><circle r="38" fill="url(#sg${color.slice(1)})" stroke="${NAVY}" stroke-width="3.5"/>`;
    case 'cylinder': return `<g stroke="${NAVY}" stroke-width="3.5"><path d="M-30 -26 V26 A30 10 0 0 0 30 26 V-26" fill="${color}"/><ellipse cy="-26" rx="30" ry="10" fill="${light}"/></g>`;
    case 'cone': return `<g stroke="${NAVY}" stroke-width="3.5" stroke-linejoin="round"><path d="M0 -40 L32 28 A32 10 0 0 1 -32 28Z" fill="${color}"/><ellipse cy="28" rx="32" ry="10" fill="${dark}"/></g>`;
    case 'pyramid': return `<g stroke="${NAVY}" stroke-width="3.5" stroke-linejoin="round"><path d="M0 -40 L-38 24 L4 36Z" fill="${color}"/><path d="M0 -40 L4 36 L38 20Z" fill="${dark}"/></g>`;
    default: return `<circle r="30" fill="${color}"/>`;
  }
}
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
  return '#' + [f(r), f(g), f(b)].map((c) => c.toString(16).padStart(2, '0')).join('');
}
export function linePairSVG(kind) {
  const L = (x1, y1, x2, y2, c = NAVY) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
  switch (kind) {
    case 'parallel': return L(-44, -18, 44, -30, '#7B4DFF') + L(-44, 22, 44, 10, '#FF7A59');
    case 'perpendicular': return L(-44, 0, 44, 0, '#7B4DFF') + L(0, -40, 0, 40, '#FF7A59') + `<path d="M0 -12 H12 V0" fill="none" stroke="${NAVY}" stroke-width="3"/>`;
    case 'intersecting': return L(-44, -26, 44, 26, '#7B4DFF') + L(-44, 14, 44, -14, '#FF7A59');
    case 'ray': return L(-40, 0, 36, 0) + `<circle cx="-40" cy="0" r="6" fill="${NAVY}"/><path d="M46 0 l-14 -9 v18z" fill="${NAVY}"/>`;
    default: return L(-40, 0, 40, 0);
  }
}
export const ICON = {
  apple: (c = '#FF5A5A') => `<circle cx="0" cy="3" r="15" fill="${c}" stroke="${NAVY}" stroke-width="2.5"/><path d="M0 -11 Q2 -18 6 -20" stroke="${NAVY}" stroke-width="2.5" fill="none"/><ellipse cx="7" cy="-15" rx="6" ry="3.2" fill="#2ED9A3" transform="rotate(-25 7 -15)"/><ellipse cx="-6" cy="-2" rx="3" ry="5" fill="#fff" opacity=".55"/>`,
  star: (c = '#FFD93D') => `<path d="M0 -17 l5 10.5 11.5 1.6 -8.3 8 2 11.4 -10.2-5.4 -10.2 5.4 2-11.4 -8.3-8 11.5-1.6z" fill="${c}" stroke="${NAVY}" stroke-width="2.5" stroke-linejoin="round"/>`,
  heart: (c = '#FF5FA2') => `<path d="M0 14 C-20 2 -18 -15 -7 -14 C-2 -14 0 -10 0 -8 C0 -10 2 -14 7 -14 C18 -15 20 2 0 14Z" fill="${c}" stroke="${NAVY}" stroke-width="2.5"/>`,
  ball: (c = '#3BB3FF') => `<circle r="15" fill="${c}" stroke="${NAVY}" stroke-width="2.5"/><path d="M-14 -3 Q0 -10 14 -3 M-14 5 Q0 -2 14 5" stroke="#fff" stroke-width="2.5" fill="none" opacity=".8"/>`,
  fish: (c = '#FF7A59') => `<path d="M10 0 L20 -10 L20 10Z" fill="${c}" stroke="${NAVY}" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="-3" cy="0" rx="14" ry="10" fill="${c}" stroke="${NAVY}" stroke-width="2.5"/><circle cx="-9" cy="-2" r="2.6" fill="${NAVY}"/>`,
  flower: (c = '#FF5FA2') => [0, 72, 144, 216, 288].map((a) => `<circle cx="${(9 * Math.cos((a * Math.PI) / 180)).toFixed(1)}" cy="${(9 * Math.sin((a * Math.PI) / 180)).toFixed(1)}" r="7" fill="${c}" stroke="${NAVY}" stroke-width="2"/>`).join('') + `<circle r="6" fill="#FFD93D" stroke="${NAVY}" stroke-width="2"/>`,
  candy: (c = '#7B4DFF') => `<path d="M-11 0 L-20 -8 L-20 8Z M11 0 L20 -8 L20 8Z" fill="${c}" stroke="${NAVY}" stroke-width="2" stroke-linejoin="round"/><circle r="11" fill="${c}" stroke="${NAVY}" stroke-width="2.5"/><path d="M-6 -4 Q0 4 6 -4" stroke="#fff" stroke-width="2" fill="none"/>`,
  block: (c = '#7B4DFF') => `<rect x="-14" y="-14" width="28" height="28" rx="6" fill="${c}" stroke="${NAVY}" stroke-width="2.5"/><rect x="-9" y="-9" width="8" height="5" rx="2" fill="#fff" opacity=".6"/>`,
  cookie: (c = '#D9A066') => `<circle r="15" fill="${c}" stroke="${NAVY}" stroke-width="2.5"/><circle cx="-5" cy="-4" r="2.6" fill="${NAVY}"/><circle cx="6" cy="2" r="2.6" fill="${NAVY}"/><circle cx="-2" cy="7" r="2.2" fill="${NAVY}"/>`,
};
export const iconSVG = (name, color) => (ICON[name] || ICON.star)(color);
