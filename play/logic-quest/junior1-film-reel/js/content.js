/* All words, stories and questions.
   A story has 5 moments. Each moment: t = what happens, y = why it must come after the moment before,
   fx = comic sound word, x = extra things on the screen: [key, picture, x%, bottom%, width%, turn, enters from]. */
(function (root) {
  const L = typeof module !== 'undefined' ? require('./logic.js') : root.Logic;
  const FRIENDS = { pip: { name: 'Pip', color: '#3567d6' }, momo: { name: 'Momo', color: '#ff8126' }, tuff: { name: 'Tuff', color: '#63c65a' }, lulu: { name: 'Lulu', color: '#f58abf' } };
  const pal = (who, mood, x = 17) => ['pal', who + '-' + mood, x, 7, 36, 0, 'b'], sun = (x = 82, b = 66, w = 30) => ['sun', 'sun', x, b, w, 0, 't'];

  const STORIES = {
    egg: { name: 'The egg', bg: 'garden', f: [
      { t: 'An egg sits in the nest.' },
      { t: 'The egg cracks.', y: 'The egg is whole before it cracks.', fx: 'CRACK!' },
      { t: 'A chick peeks out.', y: 'The shell must crack before the chick can peek out.', fx: 'PEEP!' },
      { t: 'The chick is out.', y: 'It peeks out first. Then it gets all the way out.', fx: 'TA-DA!' },
      { t: 'The chick can fly.', y: 'The chick must leave the egg before it can fly.', fx: 'FLAP!', x: [['fly', 'flychick', 68, 56, 42, 8, 'c']] }] },
    flower: { name: 'The flower', bg: 'garden', f: [
      { t: 'We plant a seed.' },
      { t: 'A green shoot pops up.', y: 'The seed goes in the soil before a shoot can grow.', fx: 'POP!', x: [sun(84, 70, 24)] },
      { t: 'The leaves get big.', y: 'The shoot is small before it grows big leaves.', x: [sun(84, 70, 24)] },
      { t: 'A bud grows on top.', y: 'The stem must grow before it can hold a bud.', x: [sun(84, 70, 24)] },
      { t: 'The flower opens.', y: 'A bud must grow before the flower can open.', fx: 'BLOOM!', x: [sun(84, 70, 24)] }] },
    cake: { name: 'The cake', bg: 'kitchen', f: [
      { t: 'The cake is plain.' },
      { t: 'We put icing on.', y: 'The cake is plain before the icing goes on.', fx: 'SPLOP!' },
      { t: 'We light the candles.', y: 'The icing goes on before the candles.', fx: 'FIZZ!' },
      { t: 'Lulu blows them out.', y: 'The candles must be lit before Lulu can blow them out.', fx: 'PUFF!', x: [pal('lulu', 'joy', 15)] },
      { t: 'We eat a slice.', y: 'We blow out the candles before we cut the cake.', fx: 'YUM!', x: [pal('lulu', 'joy', 15)] }] },
    snow: { name: 'The snowman', bg: 'snow', f: [
      { t: 'We roll a big snowball.' },
      { t: 'We put a ball on top.', y: 'The big ball goes down first. It holds the next one up.', fx: 'PLOP!' },
      { t: 'We add a face and arms.', y: 'The body must be there before the head and face.' },
      { t: 'He gets a hat.', y: 'He needs a head before he can wear a hat.', fx: 'TA-DA!' },
      { t: 'The sun melts him.', y: 'We must make the snowman before he can melt.', fx: 'DRIP!', x: [sun(78, 58, 38)] }] },
    apple: { name: 'The apple', bg: 'garden', f: [
      { t: 'Here is a big red apple.' },
      { t: 'Momo takes a bite.', y: 'The apple is whole before the first bite.', fx: 'CHOMP!', x: [pal('momo', 'joy', 15)] },
      { t: 'Half of it is gone.', y: 'One bite comes before lots of bites.', fx: 'MUNCH!', x: [pal('momo', 'joy', 15)] },
      { t: 'Just the core is left.', y: 'Momo eats the apple before just the core is left.', x: [pal('momo', 'happy', 15)] },
      { t: 'The core goes in the bin.', y: 'It must be a core before Momo throws it away.', fx: 'PLONK!', x: [pal('momo', 'happy', 15)] }] },
    ice: { name: 'The ice cream', bg: 'beach', f: [
      { t: 'Here is an empty cone.' },
      { t: 'We add one scoop.', y: 'The cone is empty before the first scoop.', fx: 'PLOP!' },
      { t: 'Two scoops and a cherry.', y: 'One scoop comes before two scoops.', fx: 'YUM!' },
      { t: 'It starts to drip.', y: 'There must be ice cream before it can drip.', fx: 'DRIP!', x: [sun(80, 62, 34)] },
      { t: 'It falls on the sand.', y: 'It drips a little before it falls.', fx: 'SPLAT!', x: [sun(80, 62, 34)] }] },
    sand: { name: 'The sandcastle', bg: 'beach', f: [
      { t: 'Here is a heap of sand.' },
      { t: 'We build a castle.', y: 'We need the sand before we can build.', fx: 'PAT PAT!' },
      { t: 'We put a flag on top.', y: 'The tower must be there before the flag goes on.', fx: 'TA-DA!' },
      { t: 'A big wave comes.', y: 'We put the flag up before the wave came.', fx: 'WHOOSH!', x: [['wave', 'wave', 86, 2, 62, 0, 'r']] },
      { t: 'The castle is washed away.', y: 'The wave must come before the castle is washed away.', fx: 'SPLOSH!' }] },
    toast: { name: 'The toast', bg: 'kitchen', f: [
      { t: 'Here is a slice of bread.' },
      { t: 'The bread goes in.', y: 'It is soft bread before it goes in the toaster.' },
      { t: 'Up pops the toast!', y: 'The bread must go in before toast can pop up.', fx: 'POP!' },
      { t: 'We put jam on.', y: 'We make the toast before we put jam on.', fx: 'SPLOP!' },
      { t: 'Pip takes a bite.', y: 'The jam goes on before Pip takes a bite.', fx: 'CRUNCH!', x: [pal('pip', 'joy', 15)] }] },
    rocket: { name: 'The rocket', bg: 'garden', f: [
      { t: 'The rocket is in bits.' },
      { t: 'We build the rocket.', y: 'The parts are in bits before we build.', fx: 'CLINK!' },
      { t: 'Blast off!', y: 'We must build the rocket before it can blast off.', fx: 'WHOOSH!' },
      { t: 'It zooms past the stars.', y: 'It must leave the ground before it gets to the stars.', fx: 'ZOOM!', bg: 'space' },
      { t: 'It lands on the moon.', y: 'It must fly up into space before it can land on the moon.', fx: 'THUD!', bg: 'moon', x: [['flag', 'flagbig', 82, 9, 34, 0, 'b']] }] },
    cater: { name: 'The caterpillar', bg: 'garden', f: [
      { t: 'A tiny caterpillar sits on a leaf.' },
      { t: 'It eats and gets big.', y: 'It is tiny before it eats and grows.', fx: 'MUNCH!' },
      { t: 'It sleeps in a cocoon.', y: 'It must eat and grow before it makes a cocoon.', fx: 'ZZZ!' },
      { t: 'The cocoon opens.', y: 'It sleeps in the cocoon before the cocoon opens.', fx: 'CRACK!' },
      { t: 'A butterfly flies out.', y: 'The cocoon must open before the butterfly can fly out.', fx: 'FLUTTER!', x: [['fly', 'butterfly', 76, 30, 46, 6, 'c']] }] },
    boat: { name: 'The boat', bg: 'garden', f: [
      { t: 'Here is a tall tree.' },
      { t: 'We chop it into logs.', y: 'It is a tree before it is logs.', fx: 'CHOP!' },
      { t: 'We build a boat.', y: 'We need the wood before we can build.', fx: 'TAP TAP!' },
      { t: 'We add the sails.', y: 'The boat must be there before the sails go on.', fx: 'SWISH!' },
      { t: 'The boat sails away.', y: 'The sails go on before the boat sails away.', fx: 'SPLASH!', bg: 'sea' }] },
    pop: { name: 'The balloon', bg: 'kitchen', f: [
      { t: 'The balloon is flat.' },
      { t: 'Tuff blows some air in.', y: 'The balloon is flat before Tuff blows.', fx: 'PUFF!', x: [pal('tuff', 'joy', 15)] },
      { t: 'It gets very big.', y: 'It is small before it gets big.', fx: 'PUFF!', x: [pal('tuff', 'joy', 12)] },
      { t: 'The balloon pops!', y: 'It must be full of air before it can pop.', fx: 'BANG!', x: [pal('tuff', 'no', 12)] },
      { t: 'Just bits are left.', y: 'It must pop before it is in bits.', x: [pal('tuff', 'no', 15)] }] },
    vase: { name: 'The vase', bg: 'kitchen', f: [
      { t: 'A vase sits on the table.' },
      { t: 'A ball hits the vase.', y: 'The vase stands still before the ball hits it.', fx: 'BOING!', x: [['ball', 'ball', 20, 34, 24, 0, 'l']] },
      { t: 'The vase breaks.', y: 'The ball must hit it before it breaks.', fx: 'CRASH!', x: [['ball', 'ball', 84, 6, 24, 200, 'l']] },
      { t: 'We stick it together.', y: 'It must break before we can mend it.', fx: 'STICK!' },
      { t: 'We put flowers in.', y: 'We mend it before we put the flowers in.', fx: 'TA-DA!' }] },
    house: { name: 'The house', bg: 'garden', f: [
      { t: 'Here is a heap of bricks.' },
      { t: 'We build the walls.', y: 'We need the bricks before we can build walls.', fx: 'CLONK!' },
      { t: 'We put the roof on.', y: 'The walls hold up the roof, so the walls come first.', fx: 'THUD!' },
      { t: 'We add a door and windows.', y: 'The walls and roof are up before the door goes in.', fx: 'TAP TAP!' },
      { t: 'Momo moves in.', y: 'The house must be ready before Momo moves in.', fx: 'HOORAY!', x: [['pal', 'momo-joy', 14, 5, 34, 0, 'l']] }] }
  };
  const part = (k, img, x = 50, b = 4, w = 84, r = 0, from = 'c') => ({ k, img, x, b, w, r, from });
  const at = f => STORIES[L.story(f)].f[L.moment(f)];
  const spec = f => { const s = STORIES[L.story(f)], m = at(f); if (m.parts) return { bg: s.bg, parts: m.parts }; return { bg: m.bg || s.bg, parts: [part('main', f), ...(m.x || []).map(a => part(...a))] }; };
  const text = f => at(f).t, title = f => STORIES[L.story(f)].name;

  /* ---------- question makers ---------- */
  const SAY = {
    order: 'Put the film in order. What happened first?', next: 'What comes next?', gap: 'A picture is missing. Which one fits?', odd: 'One picture is from another film. Leave it out!',
    fix: 'Two pictures swapped places. Can you fix the film?', back: 'This film runs backwards! Start with the end.', two: 'Two films got mixed up. Make one film on each strip.'
  };
  const SKILL = { order: ['First, next, last', 'Order 4 pictures', 'Order 5 pictures'], next: 'What comes next', gap: 'Find what is missing', odd: 'Spot what does not belong', fix: 'Find and fix a mistake', back: 'Think backwards', two: 'Sort two stories' };
  const f = (s, list) => list.map(n => s + n), none = n => Array(n).fill(null);
  const make = (type, strips, tray, o = {}) => ({ type, dir: 1, strips, tray, say: o.say || SAY[type], skill: type === 'order' ? SKILL.order[Math.min(2, tray.length - 3)] : SKILL[type], ...o });
  const order = (s, m) => make('order', [none(m.length)], f(s, m));
  const back = (s, m) => make('back', [none(m.length)], f(s, m), { dir: -1 });
  const odd = (s, m, extra) => make('odd', [none(m.length)], [...f(s, m), extra]);
  const hole = (type, s, shown, tray) => make(type, [shown.map(n => n === null ? null : s + n)], tray, shown.filter(n => n === null).length > 1 ? { say: 'Two pictures are missing. Which ones fit?' } : {});
  const fix = (s, m) => make('fix', [none(m.length)], f(s, m), { pre: [f(s, m)] });
  const two = (a, am, b, bm, o = {}) => make('two', o.lock ? [[a + am[0], ...none(am.length - 1)], [b + bm[0], ...none(bm.length - 1)]] : [none(am.length), none(bm.length)], [...f(a, o.lock ? am.slice(1) : am), ...f(b, o.lock ? bm.slice(1) : bm), ...(o.extra ? [o.extra] : [])], o.extra ? { say: 'Two films and one extra picture. Leave the extra one out!' } : {});

  const LEVELS = {
    easy: { name: 'Small Screen', tag: 'Easy', qs: [
      order('snow', [0, 1, 3]), order('apple', [0, 1, 3]), hole('next', 'egg', [0, 1, null], ['egg2', 'cake1', 'snow3']), order('cake', [0, 2, 4]),
      hole('gap', 'flower', [0, null, 4], ['flower2', 'apple1', 'ice1']), order('toast', [0, 2, 4]), order('pop', [0, 2, 4]), hole('next', 'sand', [1, 2, null], ['sand3', 'sand0', 'boat4']),
      order('house', [0, 1, 2]), hole('gap', 'vase', [0, null, 3], ['vase2', 'vase4', 'pop4']), order('rocket', [1, 2, 4]), order('cater', [0, 2, 4])] },
    medium: { name: 'Big Screen', tag: 'Medium', qs: [
      order('egg', [0, 1, 2, 3]), order('ice', [0, 1, 2, 4]), odd('cake', [0, 1, 3], 'toast3'), fix('snow', [0, 2, 1, 3]),
      order('boat', [0, 1, 2, 3]), hole('gap', 'rocket', [0, 1, null, 4], ['rocket2', 'pop3', 'sand3']), odd('flower', [1, 3, 4], 'cater1'), order('sand', [0, 1, 2, 4]),
      hole('next', 'pop', [0, 1, 2, null], ['pop3', 'vase2', 'ice4']), fix('vase', [0, 3, 2, 4]), odd('house', [1, 2, 4], 'boat2'), order('toast', [0, 1, 2, 3])] },
    hard: { name: 'Giant Screen', tag: 'Hard', qs: [
      order('flower', [0, 1, 2, 3, 4]), back('apple', [0, 1, 3]), two('snow', [1, 3, 4], 'sand', [1, 2, 4], { lock: true }), order('cake', [0, 1, 2, 3, 4]),
      fix('egg', [0, 1, 3, 2, 4]), odd('boat', [0, 1, 2, 3], 'rocket0'), back('ice', [0, 1, 2, 4]), two('pop', [0, 1, 3], 'vase', [0, 2, 4], { lock: true }),
      order('cater', [0, 1, 2, 3, 4]), hole('gap', 'toast', [null, 1, null, 3, 4], ['toast0', 'toast2', 'cake0', 'pop3']), back('rocket', [0, 1, 2, 4]), two('egg', [0, 1, 3], 'toast', [0, 2, 4])] },
    boss: { name: 'Grand Show', tag: 'Boss', qs: [
      odd('vase', [0, 1, 2, 3, 4], 'pop4'), back('house', [0, 1, 2, 3, 4]), two('cake', [0, 1, 2, 4], 'ice', [0, 1, 2, 4]), two('flower', [0, 2, 4], 'boat', [1, 3, 4], { extra: 'cater0' })] }
  };
  Object.entries(LEVELS).forEach(([id, l], n) => { l.id = id; l.qs.forEach((q, k) => { q.id = id + '-' + (k + 1); if (!q.pre) q.tray = L.mixUp(q.tray, L.maker((n + 1) * 97 + k * 13)); }); });

  /* ---------- fresh puzzles ---------- */
  const SPECS = { easy: ['order3', 'next', 'gap'], medium: ['order4', 'odd3', 'fix4', 'gap4'], hard: ['order5', 'two', 'back4', 'odd4', 'fix5'] };
  let last = [];
  function makePuzzle(lv, seed) {
    const rnd = L.maker(seed), all = Object.keys(STORIES).filter(s => s !== 'my'), pick = list => list[Math.floor(rnd() * list.length)], fresh = all.filter(s => !last.includes(s));
    const [s, s2, s3] = L.shuffle(fresh, rnd), some = n => L.shuffle([0, 1, 2, 3, 4], rnd).slice(0, n).sort(), kind = pick(SPECS[lv]), n = +kind.slice(-1) || 3; last = [...last, s].slice(-5); let q;
    if (kind.startsWith('order')) q = order(s, some(n)); if (kind.startsWith('back')) q = back(s, some(n)); if (kind.startsWith('odd')) q = odd(s, some(n), s2 + Math.floor(rnd() * 5));
    if (kind.startsWith('fix')) { const m = some(n), i = Math.floor(rnd() * (n - 1)); [m[i], m[i + 1]] = [m[i + 1], m[i]]; q = fix(s, m); }
    if (kind === 'two') q = two(s, some(3), s2, some(3));
    if (kind === 'next') { const m = some(3); q = hole('next', s, [m[0], m[1], null], [s + m[2], s2 + Math.floor(rnd() * 5), s3 + Math.floor(rnd() * 5)]); }
    if (kind.startsWith('gap')) { const m = some(n), i = 1 + Math.floor(rnd() * (n - 2)); q = hole('gap', s, m.map((v, k) => k === i ? null : v), [s + m[i], s2 + Math.floor(rnd() * 5), s3 + Math.floor(rnd() * 5)]); }
    if (!q.pre) q.tray = L.mixUp(q.tray, rnd); q.id = 'new'; return q;
  }

  /* ---------- worked solutions ---------- */
  function solution(q) {
    const strips = L.solutions(q)[0], used = strips.flat(), steps = [];
    strips.forEach((s, r) => {
      const time = q.dir === -1 ? s.slice().reverse() : s; if (strips.length > 1) steps.push(`Strip ${r + 1} is “${title(s[0])}”.`);
      time.forEach((x, i) => steps.push(`${i === 0 ? 'First' : i === time.length - 1 ? 'Last' : 'Then'}: ${text(x)}${i && at(x).y ? ' Why? ' + at(x).y : ''}`));
      if (q.dir === -1) steps.push('The film runs backwards, so the last picture goes in the first box.');
    });
    const spare = q.tray.filter(x => !used.includes(x)); if (spare.length) steps.push(`Leave out: ${spare.map(x => `“${text(x)}”`).join(', ')}`);
    return { strips, steps, spare, answer: strips.map(s => s.map(text).join(' → ')).join('  |  ') };
  }

  const LESSON = {
    silly: order('cake', [0, 2, 4]), pairs: [['snow3', 'snow4'], ['vase0', 'vase2'], ['toast0', 'toast2'], ['boat1', 'boat3'], ['pop2', 'pop4']],
    iDo: order('egg', [0, 2, 4]), weDo: order('ice', [0, 2, 4]), youDo: order('sand', [0, 1, 4]), check: order('cater', [0, 1, 2, 4])
  };
  LESSON.silly.tray = f('cake', [2, 4, 0]); LESSON.iDo.tray = f('egg', [4, 0, 2]); LESSON.weDo.tray = f('ice', [2, 4, 0]); LESSON.youDo.tray = f('sand', [4, 0, 1]); LESSON.check.tray = f('cater', [2, 0, 4, 1]);
  ['silly', 'iDo', 'weDo', 'youDo', 'check'].forEach(k => { LESSON[k].id = k; });

  const WORDS = [
    { w: 'first', say: 'First means at the start.', tip: 'The letters i and r team up to say er.' }, { w: 'next', say: 'Next means right after this one.', tip: 'Blend the end: x, t.' },
    { w: 'then', say: 'We cook. Then we eat.', tip: 'The letters t and h team up to say th.' }, { w: 'last', say: 'Last means at the very end.', tip: 'Blend s and t at the end: st.' },
    { w: 'before', say: 'Socks go on before shoes.', tip: 'Two parts: be and fore.' }, { w: 'after', say: 'We clean up after we play.', tip: 'Two parts: af and ter.' },
    { w: 'end', say: 'The end! The story is over.', tip: 'Three quick sounds: e, n, d.' }, { w: 'film', say: 'A film is a story with moving pictures.', tip: 'Listen for l and m at the end.' }
  ];
  const BGS = ['garden', 'kitchen', 'snow', 'beach', 'sea', 'space', 'moon'], THINGS = ['ball', 'car', 'kite', 'balloon', 'crown', 'party', 'drum', 'sun', 'butterfly', 'rocket1', 'cake2', 'apple0'];

  const C = { FRIENDS, STORIES, LEVELS, LESSON, WORDS, SPECS, BGS, THINGS, part, spec, text, title, at, solution, makePuzzle, order };
  if (typeof module !== 'undefined') module.exports = C; else root.Content = C;
})(typeof window !== 'undefined' ? window : globalThis);
