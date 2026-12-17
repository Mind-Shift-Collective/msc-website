// The link preview picture for a company page, drawn at build time.
import { companies, companyLine, monogram } from '../../../../lib/companies.js';
import { renderCompanyOg } from '../../../../lib/member-card/render.js';

export function getStaticPaths() {
  return companies.map((c) => ({ params: { slug: c.slug }, props: { c } }));
}
export async function GET({ props }) {
  const c = props.c;
  return new Response(await renderCompanyOg(c, [c.type, companyLine(c)].filter(Boolean).join(' · '), monogram(c.name)), { headers: { 'Content-Type': 'image/png' } });
}
