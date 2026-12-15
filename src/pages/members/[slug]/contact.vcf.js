import members from '../../../data/members.json';
import { memberLink } from '../../../lib/member-card/render.js';

// Save-contact file for people who scan a member's QR code. No email or phone: those stay private,
// and introductions go through MSC.
export function getStaticPaths() {
  return members.filter((m) => m.visibility !== 'internal').map((m) => ({ params: { slug: m.slug }, props: { m } }));
}
const esc = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
export function GET({ props: { m } }) {
  const [first, ...rest] = m.name.split(' ');
  const roles = (m.roles || []).map((r) => (r === 'Other' ? m.otherRole : r)).filter(Boolean);
  const company = m.companies?.[0];
  const lines = [
    'BEGIN:VCARD', 'VERSION:3.0',
    `N:${esc(rest.join(' '))};${esc(first)};;;${esc(m.credentials)}`,
    `FN:${esc(m.name)}${m.credentials ? `\\, ${esc(m.credentials)}` : ''}`,
    roles.length ? `TITLE:${esc(roles.join(', '))}` : '',
    company ? `ORG:${esc(company.name)}` : '',
    m.city ? `ADR;TYPE=WORK:;;;${esc(m.city)};;;` : '',
    `URL;TYPE=Mind Shift Collective:${memberLink(m, 'vcard', 'contact')}`,
    m.website ? `URL;TYPE=Website:${m.website}` : '',
    m.linkedin ? `URL;TYPE=LinkedIn:${m.linkedin}` : '',
    m.headline ? `NOTE:${esc(m.headline)} Member of Mind Shift Collective.` : 'NOTE:Member of Mind Shift Collective.',
    'END:VCARD',
  ].filter(Boolean);
  return new Response(lines.join('\r\n') + '\r\n', { headers: { 'Content-Type': 'text/vcard; charset=utf-8' } });
}
