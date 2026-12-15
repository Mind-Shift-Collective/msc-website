import members from '../../../data/members.json';
import { qrPng } from '../../../lib/member-card/render.js';

// Plain QR code for the member's page, for name badges, slides and print.
export function getStaticPaths() {
  return members.filter((m) => m.visibility !== 'internal').map((m) => ({ params: { slug: m.slug }, props: { m } }));
}
export async function GET({ props }) {
  return new Response(await qrPng(props.m), { headers: { 'Content-Type': 'image/png' } });
}
