import members from '../../../data/members.json';
import { renderMember } from '../../../lib/member-card/render.js';

// Event card with a QR code that opens the member's page (3.5 x 2 inches at 300 dpi).
export function getStaticPaths() {
  return members.filter((m) => m.visibility !== 'internal').map((m) => ({ params: { slug: m.slug }, props: { m } }));
}
export async function GET({ props }) {
  return new Response(await renderMember(props.m, 'qrcard'), { headers: { 'Content-Type': 'image/png' } });
}
