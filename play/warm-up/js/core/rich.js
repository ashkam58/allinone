// Tiny "rich text" convention shared by the app and the static page builder (pure string code, no DOM).
//   [[f:3/4]]      -> stacked fraction
//   [[m:2 1/3]]    -> mixed number
//   [[box]]        -> mystery box
//   **bold**       -> strong
//   \n             -> line break
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

const fracHTML = (n, d) =>
  `<span class="frac" role="math" aria-label="${n} over ${d}"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;

export function rich(text) {
  let s = esc(text);
  s = s.replace(/\[\[m:(\S+) ([^/\]]+)\/([^\]]+)\]\]/g, (_, w, n, d) => `<span class="mixed">${w}${fracHTML(n, d)}</span>`);
  s = s.replace(/\[\[f:([^/\]]+)\/([^\]]+)\]\]/g, (_, n, d) => fracHTML(n, d));
  s = s.replace(/\[\[box\]\]/g, '<span class="mbox" aria-label="mystery box">?</span>');
  s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\n/g, '<br>');
  return s;
}

export function plain(text) {
  return String(text ?? '')
    .replace(/\[\[m:(\S+) ([^/\]]+)\/([^\]]+)\]\]/g, '$1 $2/$3')
    .replace(/\[\[f:([^/\]]+)\/([^\]]+)\]\]/g, '$1/$2')
    .replace(/\[\[box\]\]/g, '☐')
    .replace(/\*\*(.+?)\*\*/g, '$1');
}

export function spoken(text) {
  return plain(text)
    .replace(/(\d)\s*\/\s*(\d)/g, '$1 over $2')
    .replace(/−/g, ' minus ')
    .replace(/×/g, ' times ')
    .replace(/÷/g, ' divided by ')
    .replace(/☐/g, ' mystery box ')
    .replace(/≠/g, ' is not equal to ')
    .replace(/</g, ' is less than ')
    .replace(/>/g, ' is greater than ')
    .replace(/=/g, ' equals ')
    .replace(/²/g, ' squared ')
    .replace(/³/g, ' cubed ')
    .replace(/√/g, ' square root of ')
    .replace(/°/g, ' degrees ')
    .replace(/₹/g, ' rupees ')
    .replace(/\n/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();
}
