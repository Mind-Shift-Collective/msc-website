// The companies that show in the directory (/directory/?view=companies) and get their own profile page
// (/directory/companies/<slug>/) and badge page (/directory/companies/<slug>/badge/).
//
// An organization is listed only when someone authorized to act for it has signed the Company Listing
// Consent (consentDate set in companies.json), and never when it is internal (members only).
// A member naming their workplace on their own card does not, by itself, list the company.
// sample-companies.json holds one made-up company, marked Sample, that shows every option a listing can have.
// Delete it, or empty it, once real companies are confirmed.
import allMembers from '../data/members.json';
import companyData from '../data/companies.json';
import sampleCompanyData from '../data/sample-companies.json';

// Choices on the company form (/directory/submit/company/). Kept here so the form and the pages match.
export const companyTypes = ['Clinic or practice', 'Startup or company', 'Pharma or biotech', 'Research group or university', 'Funder or investor', 'Nonprofit or advocacy', 'Training or education', 'Services or consulting', 'Media', 'Other'];
export const companyStructures = ['For-profit', 'Nonprofit'];
export const fundingStages = ['Pre-seed', 'Seed', 'Series A', 'Series B', 'Series C or later', 'Bootstrapped or revenue funded', 'Public company'];
// Grouped so founders (customers, investors), nonprofits (grants) and clinics (training, approvals) find theirs fast.
export const companyLookingForGroups = [
  { label: 'Customers and partners', items: ['Customers or pilot sites', 'Clinical partners', 'Research partners', 'Referral partners', 'Distribution partners', 'Policy allies'] },
  { label: 'Funding', items: ['Grants', 'Investors (VC or angel)'] },
  { label: 'Team', items: ['Hiring', 'Advisors'] },
  { label: 'Learning', items: ['Peer learning', 'Training and education', 'Regulatory guidance'] },
];
export const companyLookingFor = companyLookingForGroups.flatMap((g) => g.items);

// Company Listing Consent terms, used by both forms. Same terms as the Company Listing Consent page
// (/companies/consent). Change both together.
export const companyTermsVersion = '2026-11-15';
export const companyTerms = [
  ['Permission.', 'You allow Mind Shift Health, Inc., which operates Mind Shift Collective ("MSC"), to show the items you select on mindshiftcollective.net, including the directory, the Companies Represented page and member cards, to the audience you choose.'],
  ['Authority.', 'You confirm you are authorized to grant this permission for the organization named.'],
  ['No endorsement.', 'A listing means a member works with or at the organization. It is not an endorsement by MSC or by the organization, and it does not make the organization a partner or sponsor.'],
  ['Marks.', "You grant MSC a non-exclusive, royalty-free, revocable license to display the organization's name and logo for this listing only. The organization keeps all rights to its marks. MSC will not alter the logo except to resize it."],
  ['Accuracy.', 'You will tell us if anything changes. We may edit descriptions for length and clarity and will check major changes with you.'],
  ['Withdrawal.', 'You can withdraw consent at any time with "Remove" on this form or by emailing hello@mindshiftcollective.net. We will remove the listing within 10 business days.'],
  ['Privacy.', 'Your information is handled under our Privacy Policy. We keep a record of this consent while the listing is live and for two years after it is removed.'],
];

const norm = (s) => (s || '').trim().toLowerCase();
export const slugify = (s) => norm(s).replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
export const monogram = (name) => name.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

const members = allMembers.filter((m) => m.visibility !== 'internal');
const confirmed = companyData.filter((c) => c.consentDate && c.visibility !== 'internal').map((c) => ({ ...c, sample: false }));
const samples = sampleCompanyData.map((c) => ({ ...c, sample: true }));
const seen = new Set();

export const companies = [...confirmed, ...samples]
  .filter((c) => { const k = norm(c.name); if (!k || seen.has(k)) return false; seen.add(k); return true; })
  .map((c) => ({
    ...c,
    slug: c.slug || slugify(c.name),
    // Funding stage applies to for-profits only.
    stage: c.structure === 'For-profit' ? c.stage || '' : '',
    // Introductions are on unless the organization turned them off.
    intro: c.intro !== false,
    people: members.filter((m) => m.companies.some((x) => norm(x.name) === norm(c.name)) || (c.members || []).some((x) => x.slug === m.slug)),
  }))
  .sort((a, b) => (a.sample - b.sample) || a.name.localeCompare(b.name));

// The short line under a company's name: structure, stage and city.
export const companyLine = (c) => [c.structure, c.stage, c.city].filter(Boolean).join(' · ');

// YouTube or Vimeo link to an embeddable player address, or '' when it isn't one.
export const videoEmbed = (url) => {
  if (!url) return '';
  const yt = url.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0`;
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return '';
};
