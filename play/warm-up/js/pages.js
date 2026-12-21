// Small enhancement script for the static topic pages (sharing only; content is plain HTML).
import { shareApp, copyLink } from './ui/share.js';
const here = location.origin + location.pathname;
document.querySelectorAll('[data-share]').forEach((b) => b.addEventListener('click', () => shareApp({ text: 'Try these free interactive maths warm-ups on LearnFun!', url: here })));
document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => copyLink(here)));
