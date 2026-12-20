// Sharing (native share, copy link, WhatsApp) + downloadable achievement card + LearnFun contact card
import { h, icon } from '../core/dom.js';
import { SITE, waLink } from '../data/curriculum.js';
import { characterSVG } from '../data/characters.js';
import { toast } from './fx.js';

export const SHARE_TEXT = 'I\'m practising maths on LearnFun Math Warm-Up — puzzles, number lines and pizzas! Come and play:';
export const shareUrl = () => 'https://learnfunlive.com/play/warm-up/';
export const waShareLink = (text = SHARE_TEXT, url = shareUrl()) => `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`;

export async function copyLink(url = shareUrl()) {
  try { await navigator.clipboard.writeText(url); toast('Link copied! Paste it to a friend.', { icon: 'copy' }); }
  catch { const ta = h('textarea', { style: { position: 'fixed', opacity: 0 } }); ta.value = url; document.body.append(ta); ta.select(); try { document.execCommand('copy'); toast('Link copied!', { icon: 'copy' }); } catch { toast(url); } ta.remove(); }
}
export async function shareApp({ text = SHARE_TEXT, url = shareUrl() } = {}) {
  if (navigator.share) { try { await navigator.share({ title: 'LearnFun Math Warm-Up', text, url }); return; } catch (e) { if (e?.name === 'AbortError') return; } }
  copyLink(url);
}

export function shareCard() {
  return h('section', { class: 'share-card card', 'aria-labelledby': 'share-h' },
    h('div', { class: 'share-art', 'aria-hidden': 'true', html: characterSVG('digit', 'cheer', { title: false }) }),
    h('div', {}, h('h3', { id: 'share-h', text: 'Having fun with mathematics?' }), h('p', { text: 'Invite your friends to LearnFun!' }),
      h('div', { class: 'share-actions' },
        h('button', { class: 'btn btn-primary', type: 'button', onClick: () => shareApp() }, icon('share-nodes'), h('span', { text: 'Share' })),
        h('a', { class: 'btn btn-whatsapp', href: waShareLink(), target: '_blank', rel: 'noopener' }, h('i', { class: 'fa-brands fa-whatsapp', 'aria-hidden': 'true' }), h('span', { text: 'WhatsApp' })),
        h('button', { class: 'btn btn-ghost', type: 'button', onClick: () => copyLink() }, icon('link'), h('span', { text: 'Copy link' })))));
}

export function contactCard() {
  return h('section', { class: 'contact-card', 'aria-labelledby': 'contact-h' },
    h('div', { class: 'contact-art', 'aria-hidden': 'true', html: characterSVG('professor', 'happy', { title: false }) }),
    h('div', { class: 'contact-body' },
      h('p', { class: 'contact-brand', text: 'LearnFun' }), h('h3', { id: 'contact-h', text: 'Learn. Explore. Play.' }),
      h('p', { text: 'Interactive learning in Mathematics, Coding, and more.' }),
      h('ul', { class: 'contact-list' },
        h('li', {}, icon('globe'), h('a', { href: SITE.url, text: 'learnfun.in' })),
        h('li', {}, h('i', { class: 'fa-brands fa-whatsapp', 'aria-hidden': 'true' }), h('a', { href: `https://wa.me/${SITE.whatsapp}`, text: SITE.whatsappDisplay, target: '_blank', rel: 'noopener' }))),
      h('a', { class: 'btn btn-whatsapp btn-lg', href: waLink(), target: '_blank', rel: 'noopener' }, h('i', { class: 'fa-brands fa-whatsapp', 'aria-hidden': 'true' }), h('span', { text: 'Chat with LearnFun on WhatsApp' }))));
}

// ---------- achievement card (canvas) ----------
function svgImage(svg) { return new Promise((res) => { const img = new Image(); img.onload = () => res(img); img.onerror = () => res(null); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="420" height="440" ')); }); }
function round(ctx, x, y, w, hh, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + hh, r); ctx.arcTo(x + w, y + hh, x, y + hh, r); ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
export async function drawAchievementCard({ name, grade, solved, accuracy, stars, streak, topics, badges, date, charId = 'digit' }) {
  await document.fonts?.ready;
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1080; const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 1080, 1080); g.addColorStop(0, '#7B4DFF'); g.addColorStop(0.55, '#FF5FA2'); g.addColorStop(1, '#FF7A59');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1080);
  ctx.globalAlpha = 0.12; ctx.fillStyle = '#fff'; for (let y = 0; y < 1080; y += 28) for (let x = (y / 28) % 2 ? 14 : 0; x < 1080; x += 28) { ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
  ctx.font = '700 64px Fredoka, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.18)'; ['+', '÷', '×', 'π', '7', '½', '%', '=', '3'].forEach((s2, i) => ctx.fillText(s2, 60 + (i * 137) % 980, 120 + ((i * 263) % 880)));
  ctx.fillStyle = '#FFF8EC'; round(ctx, 70, 230, 940, 760, 48); ctx.fill(); ctx.strokeStyle = '#1B1F4B'; ctx.lineWidth = 8; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '700 46px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('LearnFun Math Warm-Up', 540, 100);
  ctx.font = '800 66px Fredoka, sans-serif'; ctx.fillText('Math Adventure Complete!', 540, 180);
  const img = await svgImage(characterSVG(charId, 'cheer', { title: false })); if (img) ctx.drawImage(img, 690, 250, 300, 314);
  ctx.textAlign = 'left'; ctx.fillStyle = '#1B1F4B'; ctx.font = '700 52px Fredoka, sans-serif'; ctx.fillText(name ? `Well done, ${name}!` : 'Well done, superstar!', 120, 320);
  ctx.font = '600 34px Nunito, sans-serif'; ctx.fillStyle = '#5A5680'; ctx.fillText(`${grade} · ${date}`, 120, 372);
  const tiles = [['Questions solved', solved, '#7B4DFF'], ['Accuracy', `${accuracy}%`, '#20B486'], ['Stars earned', stars, '#FFB020'], ['Day streak', streak, '#FF7A59']];
  tiles.forEach(([label, val, col], i) => { const x = 120 + (i % 2) * 290, y = 420 + Math.floor(i / 2) * 190; ctx.fillStyle = '#fff'; round(ctx, x, y, 260, 160, 28); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = col; ctx.font = '800 64px Fredoka, sans-serif'; ctx.fillText(String(val), x + 28, y + 88); ctx.fillStyle = '#5A5680'; ctx.font = '700 26px Nunito, sans-serif'; ctx.fillText(label, x + 28, y + 132); });
  ctx.fillStyle = '#1B1F4B'; ctx.font = '700 30px Nunito, sans-serif'; ctx.fillText('Topics explored:', 120, 840);
  ctx.font = '600 28px Nunito, sans-serif'; ctx.fillStyle = '#5A5680'; const tl = (topics || []).slice(0, 4).join(' · ') || 'Maths warm-up'; ctx.fillText(tl.length > 60 ? tl.slice(0, 58) + '…' : tl, 120, 882);
  if (badges?.length) { ctx.fillStyle = '#7B4DFF'; ctx.font = '700 28px Nunito, sans-serif'; ctx.fillText(`New badges: ${badges.slice(0, 3).join(', ')}`, 120, 932); }
  ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '700 34px Fredoka, sans-serif'; ctx.fillText('learnfun.in  ·  Learn. Explore. Play.', 540, 1045);
  return c;
}
export async function downloadCard(data) {
  const c = await drawAchievementCard(data);
  c.toBlob((blob) => { const a = h('a', { href: URL.createObjectURL(blob), download: 'learnfun-achievement.png' }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast('Achievement card downloaded!', { icon: 'download' }); }, 'image/png');
}
export async function shareCardImage(data) {
  const c = await drawAchievementCard(data);
  c.toBlob(async (blob) => {
    const file = new File([blob], 'learnfun-achievement.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: 'My LearnFun achievement', text: `${SHARE_TEXT} ${shareUrl()}` }); return; } catch (e) { if (e?.name === 'AbortError') return; } }
    downloadCard(data);
  }, 'image/png');
}
