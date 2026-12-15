import members from '../../../data/members.json';
import { renderMember } from '../../../lib/member-card/render.js';

// Zoom and Teams background (1920x1080), light and dark.
export function getStaticPaths() {
  return members.filter((m) => m.visibility !== 'internal').flatMap((m) =>
    ['light', 'dark'].map((theme) => ({ params: { slug: m.slug, theme }, props: { m, theme } })));
}
export async function GET({ props }) {
  return new Response(await renderMember(props.m, 'video', props.theme), { headers: { 'Content-Type': 'image/png' } });
}
