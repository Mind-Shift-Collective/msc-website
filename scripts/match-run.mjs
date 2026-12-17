// Prints one month's match suggestions for review. Sends nothing.
//   node scripts/match-run.mjs                 suggestions for everyone who opted in
//   node scripts/match-run.mjs --all           also counts members who haven't opted in (a dry look only)
//   node scripts/match-run.mjs --skip a>b,c>d  leaves out pairs suggested in earlier months
// How the monthly email uses this is in docs/matching.md.
import { readFileSync } from 'node:fs';
import { monthlyRun } from '../src/lib/matching.js';

const members = JSON.parse(readFileSync(new URL('../src/data/members.json', import.meta.url), 'utf8'));
const args = process.argv.slice(2);
const all = args.includes('--all');
const skipAt = args.indexOf('--skip');
const alreadySuggested = new Set(skipAt >= 0 ? (args[skipAt + 1] || '').split(',').filter(Boolean) : []);
const pool = all ? members.map((m) => ({ ...m, matchOptIn: m.matchOptIn || 'members' })) : members;

const run = monthlyRun(pool, { limit: 3, alreadySuggested });
if (!run.length) {
  console.log(all ? 'No member has a "Looking for" answer that another member can help with yet.' : 'No suggestions: no opted-in member has a "Looking for" answer another opted-in member can help with. Try --all for a dry look.');
}
for (const r of run) {
  console.log(`\n${r.name} is looking for: ${r.lookingFor.join(', ')}`);
  for (const x of r.suggestions) console.log(`  ${x.name} (${x.slug}): ${x.why.map((w) => `${w.need}, ${w.because}`).join('; ')}${x.sameRegion ? '; same region' : ''}`);
}
