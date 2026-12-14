// Psychedelic Science 2027 (MAPS, Denver, May 3 to 7, 2027) hub at /events/psychedelic-science-2027/.
// Side events are not hand-listed: any event in events.json held in Denver during the conference
// week (the weekend before through the closing day) shows on the hub automatically.
export const PS27_ID = 'psychedelic-science-2027-2027';
export const PS27_HUB = '/events/psychedelic-science-2027/';
export const WEEK_START = '2027-05-01';
export const WEEK_END = '2027-05-07';

export const isPs27Side = (e) =>
  e.id !== PS27_ID && !!e.start && /denver/i.test(e.city || '') && e.start <= WEEK_END && (e.end || e.start) >= WEEK_START;
