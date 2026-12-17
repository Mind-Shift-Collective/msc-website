// Groundwork for the monthly match email (docs/matching.md). Nothing here sends email.
//
// A match pairs what one member is looking for (lookingForTags) with what another offers:
// what they're open to (openTo), their roles and their expertise (focus). Every list is a
// fixed choice list from src/lib/directory-options.js, so the pairs compare cleanly.
// The free-text fields (lookingFor, helpWith) are left for the person who reviews the run.
import { publicFocus } from './directory-options.js';

// For each "Looking for" choice, the offers that answer it. A member who has any one of them
// can help. Edit here when a list in directory-options.js changes.
export const answers = {
  'Co-founder': { openTo: ['Collaborating'], roles: ['Founder', 'Builder', 'Operator'] },
  'Hiring': { openTo: ['Collaborating'], roles: ['Operator', 'Builder'] },
  'A new role': { openTo: ['Advising', 'Mentoring'], roles: ['Founder', 'Operator'] },
  'Advisors': { openTo: ['Advising'] },
  'Mentorship': { openTo: ['Mentoring'] },
  'Clinical partner': { openTo: ['Collaborating'], roles: ['Clinician', 'Therapist'], expertise: ['Clinical care', 'Integration'] },
  'Research partner': { openTo: ['Collaborating'], roles: ['Researcher'], expertise: ['Research', 'Clinical trials'] },
  'Referral partners': { openTo: ['Collaborating'], roles: ['Clinician', 'Therapist'], expertise: ['Clinical care', 'Clinic operations'] },
  'Customers or pilot sites': { openTo: ['Piloting new products'], expertise: ['Clinic operations'] },
  'Policy allies': { roles: ['Policy & legal'], expertise: ['Policy', 'Regulatory'] },
  'Grants': { openTo: ['Grant making'], roles: ['Funder'] },
  'Investors (VC or angel)': { openTo: ['Investing'], roles: ['Funder'], expertise: ['Investing'] },
  'Peer learning': { openTo: ['Peer learning'] },
  'Training and education': { openTo: ['Teaching or training'], roles: ['Educator'], expertise: ['Training'] },
  'Regulatory guidance': { roles: ['Policy & legal'], expertise: ['Regulatory', 'Compounding'] },
};
// Company "Looking for" uses plural names for a few of the same needs.
const alias = { 'Clinical partners': 'Clinical partner', 'Research partners': 'Research partner', 'Distribution partners': 'Referral partners' };

// Matching is opt in. The form's "Suggest matches for me" box sets match_opt_in to "members" or "anyone"
// (left unticked it is "none"). Only members who ticked it get suggestions or are suggested to others,
// and only approved, public cards count. Listings from before that box existed have no answer: ask first.
export const canMatch = (m) => m.visibility !== 'internal' && !m.draft && ['members', 'anyone'].includes(m.matchOptIn);

// Why helper h can help with need n, or null.
function reason(need, h) {
  const a = answers[alias[need] || need];
  if (!a) return null;
  const hit = (list, have) => (list || []).find((x) => (have || []).includes(x));
  const o = hit(a.openTo, h.openTo);
  if (o) return `open to ${o.toLowerCase()}`;
  const r = hit(a.roles, h.roles);
  if (r) return `works as ${r === 'Policy & legal' ? 'policy and legal' : r.toLowerCase()}`;
  const e = hit(a.expertise, publicFocus(h.focus));
  if (e) return `knows ${e.toLowerCase()}`;
  return null;
}

// Members who could help seeker s, best first: one point per need they answer, and a small
// bonus for the same region. Each result says which needs it answers and why, for the email.
export function matchesFor(s, members, { limit = 3 } = {}) {
  const needs = s.lookingForTags || [];
  if (!needs.length) return [];
  return members
    .filter((h) => h.slug !== s.slug && canMatch(h))
    .map((h) => {
      const why = needs.map((n) => ({ need: n, because: reason(n, h) })).filter((x) => x.because);
      const sameRegion = !!(s.regionGroup && s.regionGroup === h.regionGroup);
      return { slug: h.slug, name: h.name, why, score: why.length + (sameRegion ? 0.5 : 0), sameRegion };
    })
    .filter((x) => x.why.length > 0)
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, limit);
}

// One month's run: up to `limit` suggestions for every member who said what they're looking for.
// Pairs suggested in earlier months (keys like "a-slug>b-slug") are skipped so no one sees a repeat.
export function monthlyRun(members, { limit = 3, alreadySuggested = new Set() } = {}) {
  const pool = members.filter(canMatch);
  return pool
    .filter((s) => (s.lookingForTags || []).length)
    .map((s) => ({
      slug: s.slug,
      name: s.name,
      lookingFor: s.lookingForTags,
      suggestions: matchesFor(s, pool, { limit: limit + alreadySuggested.size }).filter((x) => !alreadySuggested.has(`${s.slug}>${x.slug}`)).slice(0, limit),
    }))
    .filter((r) => r.suggestions.length);
}
