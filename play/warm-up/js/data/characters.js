// The LearnFun cast: SVG drawings + personality lines. Moods: happy, talk, cheer, think, oops.
export const CHARACTERS = {
  digit: { name: 'Digit', title: 'Number Buddy', color: '#7B4DFF',
    hello: ["Hi! I'm Digit. Let's wake up those number muscles!", 'Ready to count, compare and discover? Me too!'],
    correct: ['Number-tastic!', 'Digit-ally perfect!', 'You counted that like a champion!', 'Yes! Your brain is warming up nicely.'],
    wrong: ['Oops — numbers can be sneaky! Let\'s look again.', 'Almost! Let\'s count it together.', 'Good try! Every mistake helps your brain grow.'],
    hint: ['Psst… here\'s a clue!', 'Try this little trick:'], levelUp: ['Level up! Trickier numbers ahead!'], done: ['What a warm-up! Your brain is glowing!'] },
  professor: { name: 'Professor Multiplication', title: 'Arithmetic Expert', color: '#FF5FA2',
    hello: ['Greetings, young mathematician! Shall we multiply your brainpower?', 'Arrays, groups and clever tricks await!'],
    correct: ['Splendid! Top marks!', 'Exactly right — times a million!', 'Marvellous calculating!', 'Ha! You make it look easy.'],
    wrong: ['Interesting attempt! Let\'s check the steps.', 'Close! Every great mathematician makes mistakes.', 'Not quite — let\'s break it into smaller pieces.'],
    hint: ['A professor\'s secret:', 'Consider this, my friend:'], levelUp: ['Promotion! On to harder problems!'], done: ['Class dismissed — with honours!'] },
  chef: { name: 'Fraction Chef', title: 'Master of Slices', color: '#FF7A59',
    hello: ['Bonjour! Today\'s menu: delicious fractions!', 'Grab a slice — fractions are on the menu!'],
    correct: ['Magnifique! Perfectly sliced!', 'Chef\'s kiss! Delicious maths!', 'That answer is cooked to perfection!'],
    wrong: ['Hmm, the recipe needs another look!', 'Not quite — let\'s count the slices again.', 'A little more seasoning… try again!'],
    hint: ['The secret ingredient:', 'Chef\'s tip:'], levelUp: ['Upgrade! Fancier recipes now!'], done: ['What a feast of fractions!'] },
  captain: { name: 'Captain Integer', title: 'Hero of the Number Line', color: '#3BB3FF',
    hello: ['Captain Integer reporting for duty! Positive vibes and negative numbers welcome!', 'To the number line — let\'s jump!'],
    correct: ['Super-jump! Right on target!', 'Heroic maths!', 'Integer-credible!', 'Mission accomplished!'],
    wrong: ['Not quite, hero! Remember: moving right makes numbers bigger.', 'Even heroes take a second jump! Let\'s count together.', 'Close! Check which way we should move.'],
    hint: ['Hero tip:', 'Captain\'s clue:'], levelUp: ['Power up! Bigger jumps ahead!'], done: ['The number line is safe, thanks to you!'] },
  alien: { name: 'Algebra Alien', title: 'Visitor from Planet X', color: '#2ED9A3',
    hello: ['Greetings, Earthling! On my planet, x marks the fun.', 'Zorp! Let\'s find the mystery numbers!'],
    correct: ['Out of this world!', 'Zorp-tastic! Correct!', 'Your brain has warp speed!', 'Mystery solved, Earthling!'],
    wrong: ['Beep boop… not quite. Let\'s balance it again.', 'Even aliens recalculate! Try once more.', 'Hmm, the balance tipped. Let\'s fix it.'],
    hint: ['Transmission from Planet X:', 'Alien hint:'], levelUp: ['Hyperdrive engaged! Harder puzzles!'], done: ['Mission complete! Planet X salutes you!'] },
  bot: { name: 'Geometry Bot', title: 'Shape Scanner 3000', color: '#FFB020',
    hello: ['BEEP! Geometry Bot online. Scanning for shapes…', 'Angles, areas and awesome shapes ahead!'],
    correct: ['Calculation confirmed: AWESOME!', 'Angle-tastic!', 'Shape-shifting success!', 'Perfect geometry detected!'],
    wrong: ['Error: answer not found. Let\'s re-measure!', 'Re-scanning… let\'s look again.', 'Close! Let\'s check each side carefully.'],
    hint: ['Bot tip loading…', 'Scanner says:'], levelUp: ['Software update: Challenge mode!'], done: ['Shutting down… just kidding, you were brilliant!'] },
  dino: { name: 'Data Dino', title: 'Measurer of Everything', color: '#20B486',
    hello: ['RAWR! I\'m Data Dino. I measure, count and graph everything!', 'Clocks, rupees, graphs — let\'s stomp through them!'],
    correct: ['Dino-mite!', 'Roar-some answer!', 'Stomp-tastic!', 'You measured that perfectly!'],
    wrong: ['Hmm, let\'s check the data again!', 'Close! Let\'s measure once more.', 'Not quite — dinosaurs need two tries too!'],
    hint: ['Dino tip:', 'Here\'s a clue from the past:'], levelUp: ['Bigger footprints ahead — level up!'], done: ['What a stomping good session!'] },
};
export const pickLine = (charId, kind) => { const c = CHARACTERS[charId] || CHARACTERS.digit; const a = c[kind] || c.correct; return a[Math.floor(Math.random() * a.length)]; };

const NAVY = '#1B1F4B';
function eyes(cx, cy, mood, gap = 22, r = 12, screen = false) {
  const L = cx - gap, R = cx + gap;
  if (mood === 'cheer') return [L, R].map((x) => `<path d="M${x - 9} ${cy + 4} Q${x} ${cy - 8} ${x + 9} ${cy + 4}" stroke="${screen ? '#7CF7FF' : NAVY}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`).join('');
  if (screen) return [L, R].map((x) => `<rect x="${x - 7}" y="${cy - 9 + (mood === 'think' ? -3 : 0)}" width="14" height="${mood === 'oops' ? 20 : 17}" rx="5" fill="#7CF7FF"/>`).join('');
  const px = mood === 'think' ? 4 : 0, py = mood === 'think' ? -5 : mood === 'oops' ? -1 : 1;
  return [L, R].map((x) => `<ellipse cx="${x}" cy="${cy}" rx="${r}" ry="${r * 1.12}" fill="#fff" stroke="${NAVY}" stroke-width="3"/><circle cx="${x + px}" cy="${cy + py}" r="${r * 0.5}" fill="${NAVY}"/><circle cx="${x + px - 2.5}" cy="${cy + py - 3}" r="${r * 0.18}" fill="#fff"/>`).join('');
}
function brows(cx, cy, mood, gap = 22) {
  if (mood !== 'oops' && mood !== 'think') return '';
  const lift = mood === 'oops' ? -24 : -20;
  return `<path d="M${cx - gap - 9} ${cy + lift + 2} Q${cx - gap} ${cy + lift - 5} ${cx - gap + 9} ${cy + lift + (mood === 'think' ? 3 : 0)}" stroke="${NAVY}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M${cx + gap - 9} ${cy + lift + (mood === 'think' ? -2 : 0)} Q${cx + gap} ${cy + lift - 6} ${cx + gap + 9} ${cy + lift + 2}" stroke="${NAVY}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
}
function mouth(cx, cy, mood, col = NAVY) {
  const y = cy + 26;
  switch (mood) {
    case 'talk': return `<ellipse cx="${cx}" cy="${y + 2}" rx="10" ry="8" fill="${col}"/><ellipse cx="${cx}" cy="${y + 6}" rx="6" ry="3" fill="#FF8FB1"/>`;
    case 'cheer': return `<path d="M${cx - 18} ${y - 3} Q${cx} ${y + 26} ${cx + 18} ${y - 3} Z" fill="${col}"/><ellipse cx="${cx}" cy="${y + 9}" rx="8" ry="4" fill="#FF8FB1"/>`;
    case 'think': return `<path d="M${cx - 8} ${y + 2} Q${cx + 2} ${y - 3} ${cx + 11} ${y + 2}" stroke="${col}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case 'oops': return `<ellipse cx="${cx}" cy="${y + 2}" rx="6" ry="7" fill="${col}"/>`;
    default: return `<path d="M${cx - 15} ${y - 2} Q${cx} ${y + 14} ${cx + 15} ${y - 2}" stroke="${col}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  }
}
const cheeks = (cx, cy, gap = 32) => `<ellipse cx="${cx - gap}" cy="${cy + 20}" rx="8" ry="5" fill="#FF8FB1" opacity=".55"/><ellipse cx="${cx + gap}" cy="${cy + 20}" rx="8" ry="5" fill="#FF8FB1" opacity=".55"/>`;
const face = (cx, cy, mood, o = {}) => brows(cx, cy, mood, o.gap) + eyes(cx, cy, mood, o.gap, o.r) + (o.noCheeks ? '' : cheeks(cx, cy, (o.gap || 22) + 10)) + mouth(cx, cy, mood);
function arms(color, mood, y = 150, spread = 72) {
  const up = mood === 'cheer';
  const a = (side) => { const x = 100 + side * spread; return up ? `<path d="M${100 + side * (spread - 14)} ${y} Q${x + side * 10} ${y - 30} ${x + side * 4} ${y - 58}" stroke="${color}" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="${x + side * 4}" cy="${y - 60}" r="10" fill="${color}" stroke="${NAVY}" stroke-width="3"/>`
    : `<path d="M${100 + side * (spread - 14)} ${y - 8} Q${x + side * 12} ${y + 10} ${x + side * 4} ${y + 30}" stroke="${color}" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="${x + side * 4}" cy="${y + 32}" r="10" fill="${color}" stroke="${NAVY}" stroke-width="3"/>`; };
  return a(-1) + a(1);
}
const shadow = '<ellipse cx="100" cy="212" rx="58" ry="7" fill="#1B1F4B" opacity=".12"/>';

const DRAW = {
  digit: (m) => `${shadow}${arms('#6A3BF0', m)}
    <path d="M100 44 C152 44 172 86 170 132 C168 182 140 206 100 206 C60 206 32 182 30 132 C28 86 48 44 100 44Z" fill="#7B4DFF" stroke="${NAVY}" stroke-width="4"/>
    <ellipse cx="100" cy="168" rx="44" ry="30" fill="#A98BFF"/>
    <text x="100" y="178" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="24" fill="#fff">123</text>
    <path d="M100 46 Q96 26 104 14" stroke="${NAVY}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M104 2 l4.5 9 10 1.4 -7.2 7 1.7 10 -9-4.7 -9 4.7 1.7-10 -7.2-7 10-1.4z" fill="#FFD93D" stroke="${NAVY}" stroke-width="3" stroke-linejoin="round"/>
    ${face(100, 104, m)}`,
  captain: (m) => `${shadow}<path d="M42 110 Q20 170 40 206 L160 206 Q180 170 158 110 Z" fill="#FF7A59" stroke="${NAVY}" stroke-width="4"/>${arms('#2A9EE8', m, 150, 70)}
    <circle cx="100" cy="128" r="72" fill="#3BB3FF" stroke="${NAVY}" stroke-width="4"/>
    <rect x="52" y="90" width="96" height="30" rx="15" fill="${NAVY}"/>
    <circle cx="100" cy="176" r="19" fill="#FFD93D" stroke="${NAVY}" stroke-width="3.5"/><text x="100" y="186" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="26" fill="${NAVY}">±</text>
    ${face(100, 105, m, { noCheeks: true })}${cheeks(100, 108, 34)}`,
  chef: (m) => `${shadow}${arms('#F0643F', m)}
    <path d="M100 66 C150 66 168 100 166 140 C164 184 138 206 100 206 C62 206 36 184 34 140 C32 100 50 66 100 66Z" fill="#FF7A59" stroke="${NAVY}" stroke-width="4"/>
    <g stroke="${NAVY}" stroke-width="3.5" fill="#fff"><rect x="62" y="52" width="76" height="26" rx="6"/><circle cx="74" cy="40" r="18"/><circle cx="100" cy="30" r="22"/><circle cx="126" cy="40" r="18"/></g>
    <rect x="64" y="56" width="72" height="18" fill="#fff"/>
    ${face(100, 116, m)}
    <path d="M78 140 Q90 132 100 140 Q110 132 122 140 Q112 150 100 144 Q88 150 78 140Z" fill="${NAVY}"/>
    <g transform="translate(150 150) rotate(15)"><path d="M0 0 L32 -14 L28 20Z" fill="#FFD93D" stroke="${NAVY}" stroke-width="3" stroke-linejoin="round"/><circle cx="22" cy="-4" r="3.5" fill="#FF5A5A"/><circle cx="20" cy="8" r="3" fill="#FF5A5A"/></g>`,
  professor: (m) => `${shadow}${arms('#F0458F', m)}
    <path d="M100 58 C152 58 170 96 168 138 C166 184 138 206 100 206 C62 206 34 184 32 138 C30 96 48 58 100 58Z" fill="#FF5FA2" stroke="${NAVY}" stroke-width="4"/>
    <path d="M100 26 L156 46 L100 66 L44 46Z" fill="${NAVY}"/><rect x="74" y="52" width="52" height="16" fill="${NAVY}"/><path d="M150 48 L152 80" stroke="#FFD93D" stroke-width="4"/><circle cx="152" cy="84" r="6" fill="#FFD93D"/>
    ${face(100, 112, m)}
    <circle cx="78" cy="112" r="17" fill="none" stroke="${NAVY}" stroke-width="3.5"/><circle cx="122" cy="112" r="17" fill="none" stroke="${NAVY}" stroke-width="3.5"/><path d="M95 110 Q100 106 105 110" stroke="${NAVY}" stroke-width="3.5" fill="none"/>
    <path d="M84 168 L100 176 L116 168 L116 186 L100 178 L84 186Z" fill="#FFD93D" stroke="${NAVY}" stroke-width="3" stroke-linejoin="round"/>`,
  alien: (m) => `${shadow}${arms('#1FC48F', m)}
    <path d="M70 60 Q60 30 50 22" stroke="${NAVY}" stroke-width="4" fill="none"/><circle cx="48" cy="20" r="9" fill="#FF5FA2" stroke="${NAVY}" stroke-width="3"/>
    <path d="M130 60 Q140 30 150 22" stroke="${NAVY}" stroke-width="4" fill="none"/><circle cx="152" cy="20" r="9" fill="#FF5FA2" stroke="${NAVY}" stroke-width="3"/>
    <path d="M100 50 C158 50 172 100 166 146 C160 190 134 206 100 206 C66 206 40 190 34 146 C28 100 42 50 100 50Z" fill="#2ED9A3" stroke="${NAVY}" stroke-width="4"/>
    <circle cx="62" cy="150" r="6" fill="#1FB582"/><circle cx="142" cy="160" r="8" fill="#1FB582"/><circle cx="130" cy="72" r="5" fill="#1FB582"/>
    <text x="100" y="190" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="30" fill="#7B4DFF">x</text>
    ${face(100, 112, m, { gap: 24, r: 14 })}`,
  bot: (m) => `${shadow}${arms('#9AA3C7', m, 160, 66)}
    <line x1="100" y1="34" x2="100" y2="16" stroke="${NAVY}" stroke-width="4"/><circle cx="100" cy="12" r="8" fill="#FF5A5A" stroke="${NAVY}" stroke-width="3"/>
    <rect x="44" y="34" width="112" height="98" rx="26" fill="#FFD93D" stroke="${NAVY}" stroke-width="4"/>
    <rect x="58" y="50" width="84" height="66" rx="16" fill="${NAVY}"/>
    ${eyes(100, 78, m, 20, 12, true)}${mouth(100, 74, m, '#7CF7FF')}
    <rect x="56" y="138" width="88" height="66" rx="18" fill="#FFD93D" stroke="${NAVY}" stroke-width="4"/>
    <path d="M70 188 L80 168 L90 188Z" fill="#FF7A59"/><circle cx="105" cy="178" r="10" fill="#3BB3FF"/><rect x="120" y="168" width="18" height="18" rx="3" fill="#2ED9A3"/>`,
  dino: (m) => `${shadow}<path d="M150 180 Q196 176 192 140 Q180 168 150 162Z" fill="#20B486" stroke="${NAVY}" stroke-width="4" stroke-linejoin="round"/>
    <g fill="#FFD93D" stroke="${NAVY}" stroke-width="3" stroke-linejoin="round"><path d="M62 62 L72 38 L84 58Z"/><path d="M84 52 L98 26 L110 50Z"/><path d="M110 52 L126 32 L134 60Z"/><path d="M134 66 L152 52 L154 80Z"/></g>
    ${arms('#1A9E74', m, 150, 68)}
    <path d="M100 52 C154 52 170 96 168 140 C166 186 138 206 100 206 C62 206 34 186 32 140 C30 96 46 52 100 52Z" fill="#20B486" stroke="${NAVY}" stroke-width="4"/>
    <ellipse cx="100" cy="170" rx="40" ry="28" fill="#7FE3C0"/>
    <g fill="#fff" stroke="${NAVY}" stroke-width="2.5"><rect x="80" y="170" width="9" height="16"/><rect x="94" y="160" width="9" height="26"/><rect x="108" y="166" width="9" height="20"/></g>
    ${face(100, 108, m)}`,
};
export function characterSVG(id, mood = 'happy', { title = true } = {}) {
  const c = CHARACTERS[id] || CHARACTERS.digit; const draw = DRAW[id] || DRAW.digit;
  return `<svg viewBox="-6 -4 212 224" class="char-svg" role="img" aria-label="${c.name}${mood === 'cheer' ? ' cheering' : ''}">${title ? `<title>${c.name}</title>` : ''}<g class="char-body">${draw(mood)}</g></svg>`;
}
