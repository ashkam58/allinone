// CodeQuest Kids without a server. This file replaces client/src/api.js when sync-codequest.mjs builds
// the copy for this site: same functions and same answers, but everything is kept in the student's browser.
const AVATARS = ['robot', 'cat', 'dog', 'fox', 'panda', 'frog', 'unicorn', 'dragon', 'owl', 'rocket', 'dino', 'octopus'];
const P = 'cqk:', MAX_CODE = 100000;

let store;
const memory = new Map();
const inMemory = {
  getItem: (k) => (memory.has(k) ? memory.get(k) : null),
  setItem: (k, v) => void memory.set(k, v),
  removeItem: (k) => void memory.delete(k),
  keys: () => [...memory.keys()],
};
try {
  if (window.cqNoStorage) throw new Error('blocked'); // set in index.html
  localStorage.setItem(P + 'test', '1');
  localStorage.removeItem(P + 'test');
  store = { getItem: (k) => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v), removeItem: (k) => localStorage.removeItem(k), keys: () => Object.keys(localStorage) };
} catch {
  store = inMemory;
}

function fail(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  throw err;
}

// Lessons save quietly in the background, so a student has to be told when saving stops working
let told = false;
function tell(text) {
  if (told || typeof document === 'undefined') return;
  told = true;
  const bar = document.createElement('div');
  bar.setAttribute('role', 'alert');
  bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:640px;margin:auto;padding:14px 16px;border-radius:14px;background:#7C2D12;color:#fff;font:700 1rem Nunito,sans-serif;display:flex;gap:12px;align-items:center';
  const msg = document.createElement('span'), ok = document.createElement('button');
  msg.textContent = text;
  msg.style.flex = '1';
  ok.type = 'button';
  ok.textContent = 'OK';
  ok.className = 'btn btn-soft btn-sm';
  ok.onclick = () => bar.remove();
  bar.append(msg, ok);
  document.body.append(bar);
}

function read(key, otherwise) {
  try {
    return JSON.parse(store.getItem(P + key)) ?? otherwise;
  } catch {
    return otherwise;
  }
}
function write(key, value) {
  try {
    store.setItem(P + key, JSON.stringify(value));
  } catch {
    const text = 'This browser has no room left to save your work. Copy your code somewhere safe.';
    tell(text);
    fail(text, 507);
  }
  if (store === inMemory) tell('This browser is not letting us save. Your work will be lost when you close this page.');
}

const players = () => read('players', []);
const current = () => players().find((p) => p.id === read('current', null)) || null;
const me = () => current() || fail('Please choose who is playing first.', 401);
const show = (p) => ({ id: p.id, username: p.displayName, displayName: p.displayName, avatar: p.avatar, createdAt: p.createdAt });
const now = () => new Date().toISOString();
const newest = (list) => list.reduce((n, x) => Math.max(n, x.id), 0) + 1;

function checkName(name) {
  const clean = String(name || '').trim();
  return clean && clean.length <= 30 ? clean : fail('Nickname must be between 1 and 30 characters.');
}
function cleanCode(body, old = {}) {
  const code = Object.fromEntries(['html', 'css', 'js'].map((t) => [t, typeof body?.[t] === 'string' ? body[t] : old[t] || '']));
  return Object.values(code).some((c) => c.length > MAX_CODE) ? fail('Code is too big to save (max 100,000 characters per tab).') : code;
}
function oneProject(id) {
  const list = read(`${me().id}:projects`, []), project = list.find((p) => p.id === Number(id));
  return project ? { list, project } : fail('Project not found.', 404);
}

export const api = {
  listPlayers: () => players().map(show),
  removePlayer: async (id) => {
    for (const k of store.keys()) if (k.startsWith(`${P}${id}:`)) store.removeItem(k);
    write('players', players().filter((p) => p.id !== id));
  },
  signup: async ({ displayName, avatar }) => {
    const list = players(), name = checkName(displayName);
    if (list.some((p) => p.displayName.toLowerCase() === name.toLowerCase())) fail('Someone on this device already uses that nickname. Try a fun new one!', 409);
    const player = { id: newest(list), displayName: name, avatar: AVATARS.includes(avatar) ? avatar : 'robot', createdAt: now() };
    write('players', [...list, player]);
    write('current', player.id);
    return { user: show(player) };
  },
  login: async ({ id }) => {
    const player = players().find((p) => p.id === id) || fail('That player is not on this device.', 401);
    write('current', player.id);
    return { user: show(player) };
  },
  logout: async () => {
    store.removeItem(P + 'current');
    return { ok: true };
  },
  me: async () => ({ user: show(me()) }),
  updateMe: async ({ displayName, avatar }) => {
    const id = me().id;
    const list = players().map((p) => (p.id !== id ? p : { ...p, displayName: displayName === undefined ? p.displayName : checkName(displayName), avatar: AVATARS.includes(avatar) ? avatar : p.avatar }));
    write('players', list);
    return { user: show(list.find((p) => p.id === id)) };
  },

  getProgress: async () => ({ progress: Object.entries(read(`${me().id}:progress`, {})).map(([id, p]) => ({ sessionId: Number(id), ...p })).sort((a, b) => a.sessionId - b.sessionId) }),
  saveProgress: async (sessionId, payload) => {
    const key = `${me().id}:progress`, all = read(key, {}), old = all[sessionId] || { completed: false, stars: 0 };
    all[sessionId] = {
      data: payload?.data && typeof payload.data === 'object' ? payload.data : {},
      completed: old.completed || Boolean(payload?.completed),
      stars: Math.max(old.stars, Math.min(4, Math.max(0, Number(payload?.stars) || 0))),
      updatedAt: now(),
    };
    write(key, all);
    return { sessionId: Number(sessionId), ...all[sessionId] };
  },

  getCode: async (key) => read(`${me().id}:code:${key}`, null) || fail('No saved code yet.', 404),
  saveCode: async (key, code) => {
    write(`${me().id}:code:${key}`, { key, ...cleanCode(code), updatedAt: now() });
    return { ok: true, key };
  },

  listProjects: async () => ({ projects: [...read(`${me().id}:projects`, [])].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)) }),
  getProject: async (id) => ({ project: oneProject(id).project }),
  createProject: async (body) => {
    const key = `${me().id}:projects`, list = read(key, []), title = String(body?.title || 'My Cool Creation').trim().slice(0, 60) || fail('Please give your project a title!');
    const project = { id: newest(list), title, ...cleanCode(body), createdAt: now(), updatedAt: now() };
    write(key, [...list, project]);
    return { project };
  },
  updateProject: async (id, body) => {
    const { list, project } = oneProject(id), title = body?.title === undefined ? project.title : String(body.title).trim().slice(0, 60) || fail('Project title cannot be empty.');
    const next = { ...project, title, ...cleanCode(body, project), updatedAt: now() };
    write(`${me().id}:projects`, list.map((p) => (p.id === next.id ? next : p)));
    return { project: next };
  },
  deleteProject: async (id) => {
    const { list, project } = oneProject(id);
    write(`${me().id}:projects`, list.filter((p) => p !== project));
    return { ok: true };
  },
};
