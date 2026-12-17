// The choice lists shared by the listing form (/directory/submit/) and the directory filters (/directory/),
// so the two never drift apart. Changing a list here changes both pages.
export const roles = ['Founder', 'Builder', 'Clinician', 'Therapist', 'Researcher', 'Funder', 'Consultant', 'Educator', 'Operator', 'Policy & legal', 'Pharma & drug development', 'Media', 'Other'];
// No substance or modality question anywhere, and none kept in the data (Nick, Dec 17).
// This list is only a guard: if one of these ever turns up in a listing, it is dropped before anything shows.
const substanceTags = ['Ketamine', 'Esketamine (Spravato)', 'Psilocybin', 'MDMA', 'Ibogaine', '5-MeO-DMT', 'LSD', 'Non-drug and breathwork', 'Not modality specific'];
export const publicFocus = (list) => (list || []).filter((f) => !substanceTags.includes(f));
export const expertise = ['Clinical care', 'Integration', 'Research', 'Clinical trials', 'Drug development', 'Clinic operations', 'Payers', 'Compounding', 'Regulatory', 'Policy', 'Training', 'Tech & AI', 'Investing', 'Fundraising', 'Marketing & growth', 'Veterans', 'Harm reduction', 'Indigenous & traditional practice'];
