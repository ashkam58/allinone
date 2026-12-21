// Tiny hash router: works on any static host, no server rewrites needed.
const routes = [];
let notFound = () => go('/');
export function route(pattern, handler) {
  const keys = [];
  const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '/?$');
  routes.push({ re, keys, handler });
}
export const fallback = (fn) => { notFound = fn; };
export function current() {
  const raw = decodeURI(location.hash.slice(1)) || '/';
  const [path, qs] = raw.split('?');
  return { path: path || '/', query: Object.fromEntries(new URLSearchParams(qs || '')) };
}
export function resolve() {
  const { path, query } = current();
  for (const r of routes) {
    const m = path.match(r.re);
    if (m) return r.handler({ params: Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])])), query, path });
  }
  notFound({ path, query });
}
export function go(path, { replace = false } = {}) {
  const target = '#' + path;
  if (location.hash === target) return resolve();
  if (replace) { history.replaceState(null, '', target); resolve(); } else location.hash = target;
}
export function start() { window.addEventListener('hashchange', resolve); resolve(); }
