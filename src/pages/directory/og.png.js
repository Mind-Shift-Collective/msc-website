// The link preview picture for the directory page, drawn at build time from listed members with approved cards.
import allMembers from '../../data/members.json';
import { renderDirectoryOg } from '../../lib/member-card/render.js';

export async function GET() {
  const list = allMembers.filter((m) => m.visibility !== 'internal' && !m.draft && m.photo);
  return new Response(await renderDirectoryOg(list), { headers: { 'Content-Type': 'image/png' } });
}
