// Achievement badges. test(data, store, ctx) → boolean
export const BADGES = [
  { id: 'first-step', name: 'First Step', icon: 'shoe-prints', color: '#3BB3FF', desc: 'Answer your first question', test: (d) => d.totals.attempted >= 1 },
  { id: 'ten-correct', name: 'Ten Tally', icon: 'star', color: '#FFB020', desc: 'Get 10 answers right', test: (d) => d.totals.correct >= 10 },
  { id: 'fifty-correct', name: 'Half Century', icon: 'medal', color: '#FF7A59', desc: 'Get 50 answers right', test: (d) => d.totals.correct >= 50 },
  { id: 'hundred-correct', name: 'Century Star', icon: 'trophy', color: '#7B4DFF', desc: 'Get 100 answers right', test: (d) => d.totals.correct >= 100 },
  { id: 'five-run', name: 'On a Roll', icon: 'fire', color: '#FF5FA2', desc: 'Answer 5 in a row first time', test: (d) => d.totals.bestRun >= 5 },
  { id: 'ten-run', name: 'Unstoppable', icon: 'bolt', color: '#FFB020', desc: 'Answer 10 in a row first time', test: (d) => d.totals.bestRun >= 10 },
  { id: 'warmed-up', name: 'Warmed Up', icon: 'mug-hot', color: '#FF7A59', desc: 'Finish your first warm-up session', test: (d) => d.totals.sessions >= 1 },
  { id: 'daily', name: 'Daily Dynamo', icon: 'calendar-check', color: '#2ED9A3', desc: 'Complete a Daily Math Challenge', test: (d) => Object.keys(d.daily).length >= 1 },
  { id: 'streak-3', name: '3-Day Streak', icon: 'calendar-days', color: '#3BB3FF', desc: 'Practise on 3 days in a row', test: (d, s) => s.dayStreak() >= 3 },
  { id: 'streak-7', name: 'Week Warrior', icon: 'crown', color: '#7B4DFF', desc: 'Practise on 7 days in a row', test: (d, s) => s.dayStreak() >= 7 },
  { id: 'explorer', name: 'Topic Explorer', icon: 'compass', color: '#2ED9A3', desc: 'Practise 5 different topics', test: (d) => Object.keys(d.skills).length >= 5 },
  { id: 'challenger', name: 'Challenge Accepted', icon: 'mountain', color: '#FF5FA2', desc: 'Reach Challenge level in any topic', test: (d) => Object.values(d.skills).some((s) => (s.levelMax || 1) >= 3) },
  { id: 'master', name: 'Skill Master', icon: 'graduation-cap', color: '#7B4DFF', desc: 'Reach 80% mastery in a topic', test: (d, s) => Object.keys(d.skills).some((id) => s.mastery(id) >= 80) },
  { id: 'brain-15', name: 'Brain Activated', icon: 'brain', color: '#FF7A59', desc: 'Practise for 15 minutes in total', test: (d) => d.totals.timeMs >= 15 * 60 * 1000 },
  { id: 'curious', name: 'Curious Mind', icon: 'lightbulb', color: '#FFB020', desc: 'Use a hint and then get it right', test: (d) => d.totals.hintWins >= 1 },
  { id: 'perfect', name: 'Perfect Session', icon: 'gem', color: '#3BB3FF', desc: 'Finish a session of 5+ questions with every answer right', test: (d, s, ctx) => ctx.perfect === true },
];
export const badgeById = (id) => BADGES.find((b) => b.id === id);
