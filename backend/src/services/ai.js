const rules = [
  { category: 'IT & Network', words: ['wifi','internet','network','computer','portal','login','password','printer','lab pc'] },
  { category: 'Facilities', words: ['classroom','fan','air conditioner','ac','light','water','washroom','clean','building','desk'] },
  { category: 'Academics', words: ['teacher','course','marks','result','exam','lecture','timetable','attendance','assignment'] },
  { category: 'Transport', words: ['bus','transport','route','driver','parking','shuttle'] },
  { category: 'Security', words: ['security','harassment','theft','lost','unsafe','guard','emergency'] }
];
export function analyzeComplaint(title, description) {
  const text = `${title} ${description}`.toLowerCase();
  let best = { category: 'Other', score: 0 };
  for (const rule of rules) {
    const score = rule.words.reduce((n, word) => n + (text.includes(word) ? 1 : 0), 0);
    if (score > best.score) best = { category: rule.category, score };
  }
  const urgentWords = ['fire','injury','threat','danger','emergency','electric shock'];
  const highWords = ['broken','not working','no access','leak','blocked','security'];
  const priority = urgentWords.some(w => text.includes(w)) ? 'Urgent'
    : highWords.some(w => text.includes(w)) ? 'High'
    : best.score > 0 ? 'Medium' : 'Low';
  return { category: best.category, priority, aiSummary: `Local rule-based analysis: ${best.category} category, ${priority} priority.` };
}
function tokens(s) { return new Set(s.toLowerCase().match(/[a-z0-9]+/g) || []); }
export function similarity(a, b) {
  const A = tokens(a), B = tokens(b);
  if (!A.size || !B.size) return 0;
  let common = 0; for (const t of A) if (B.has(t)) common++;
  return Math.round((common / new Set([...A, ...B]).size) * 100);
}
