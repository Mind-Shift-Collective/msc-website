// Sample feed for the directory preview, built from src/data/members.json.
// It has the same shape as the live feed (the Apps Script web app) and
// only the public fields, so the preview page looks the way the real one will.
import members from '../data/members.json';
import { publicFocus } from '../lib/directory-options.js';

const pick = (m) => ({
  name: m.name,
  title: (m.roles || []).join(', '),
  org: (m.companies || []).map((c) => c.name).join(', '),
  city: m.city || '',
  headline: m.headline || '',
  roles: m.roles || [],
  focus: publicFocus(m.focus),
  website: m.website || '',
  linkedin: m.linkedin || '',
  memberSince: m.memberSince || '',
});

export function GET() {
  return new Response(JSON.stringify({ sample: true, members: members.filter((m) => m.visibility !== 'internal').map(pick) }), {
    headers: { 'Content-Type': 'application/json' },
  });
}
