import members from '../../../data/members.json';
import { renderMember } from '../../../lib/member-card/render.js';

export function getStaticPaths() {
  return members.filter((m) => m.visibility !== 'internal').map((m) => ({ params: { slug: m.slug }, props: { m } }));
}
export async function GET({ props }) {
  return new Response(await renderMember(props.m, 'card'), { headers: { 'Content-Type': 'image/png' } });
}
