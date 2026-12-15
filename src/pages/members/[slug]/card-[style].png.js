// One card image per style, so a member can pick the look they like. card.png stays the field guide default.
import members from '../../../data/members.json';
import { renderMember, STYLE_LIST } from '../../../lib/member-card/render.js';

export function getStaticPaths() {
  return members.filter((m) => m.visibility !== 'internal').flatMap((m) => STYLE_LIST.map((s) => ({ params: { slug: m.slug, style: s.id }, props: { m, style: s.id } })));
}
export async function GET({ props }) {
  return new Response(await renderMember(props.m, 'card', props.style), { headers: { 'Content-Type': 'image/png' } });
}
