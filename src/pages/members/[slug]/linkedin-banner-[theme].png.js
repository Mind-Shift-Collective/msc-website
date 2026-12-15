import members from '../../../data/members.json';
import { renderMember } from '../../../lib/member-card/render.js';

// LinkedIn profile banner (1584x396) in a light and a dark version.
export function getStaticPaths() {
  return members.filter((m) => m.visibility !== 'internal').flatMap((m) =>
    ['light', 'dark'].map((theme) => ({ params: { slug: m.slug, theme }, props: { m, theme } })));
}
export async function GET({ props }) {
  return new Response(await renderMember(props.m, 'banner', props.theme), { headers: { 'Content-Type': 'image/png' } });
}
