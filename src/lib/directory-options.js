// The choice lists shared by the listing form (/directory/submit/) and the directory filters (/directory/),
// so the two never drift apart. Changing a list here changes both pages.
export const roles = ['Founder', 'Builder', 'Clinician', 'Therapist', 'Researcher', 'Funder', 'Consultant', 'Educator', 'Operator', 'Policy & legal', 'Pharma & drug development', 'Media', 'Other'];
// No substance or modality question anywhere, and none kept in the data (Nick, Dec 17).
// This list is only a guard: if one of these ever turns up in a listing, it is dropped before anything shows.
const substanceTags = ['Ketamine', 'Esketamine (Spravato)', 'Psilocybin', 'MDMA', 'Ibogaine', '5-MeO-DMT', 'LSD', 'Non-drug and breathwork', 'Not modality specific'];
export const publicFocus = (list) => (list || []).filter((f) => !substanceTags.includes(f));
export const expertise = ['Clinical care', 'Integration', 'Research', 'Clinical trials', 'Drug development', 'Clinic operations', 'Payers', 'Compounding', 'Regulatory', 'Policy', 'Training', 'Tech & AI', 'Investing', 'Fundraising', 'Marketing & growth', 'Veterans', 'Harm reduction', 'Indigenous & traditional practice'];

// Where a member or company is based, and what a member is open to. The listing form asks both;
// the directory filters on both. Companies can also pick "Global".
export const regions = ['US and Canada', 'Latin America', 'UK and Ireland', 'Europe', 'Africa', 'Middle East', 'Asia', 'Australia and New Zealand'];
export const companyRegions = [...regions, 'Global'];
export const openTo = ['Advising', 'Collaborating', 'Speaking', 'Mentoring', 'Peer learning', 'Teaching or training', 'Piloting new products', 'Investing', 'Grant making', 'Press and media', 'Other'];
// What a member is looking for, grouped so each kind of member finds theirs fast: founders (customers, investors),
// nonprofits (grants), clinics (training, approvals) and peer groups (learning together).
export const lookingForGroups = [
  { label: 'People', items: ['Co-founder', 'Hiring', 'A new role', 'Advisors', 'Mentorship'] },
  { label: 'Partners and customers', items: ['Clinical partner', 'Research partner', 'Referral partners', 'Customers or pilot sites', 'Policy allies'] },
  { label: 'Funding', items: ['Grants', 'Investors (VC or angel)'] },
  { label: 'Learning', items: ['Peer learning', 'Training and education', 'Regulatory guidance'] },
];
export const lookingFor = lookingForGroups.flatMap((g) => g.items);
