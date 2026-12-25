// Programme-level commitments only; individual dates and teachers are unconfirmed.
export const programmes2027 = Object.freeze({
  members: { title: 'Members’ Meditation', sessionsPerMonth: 6, access: 'membership', dates: [] },
  public: { title: 'Free Monthly Community Meditation', sessionsPerMonth: 2, languages: ['Nepali', 'English'], access: 'public', dates: [] },
  live: { title: 'Monthly Live Discussion & Teaching', sessionsPerMonth: 1, host: 'Bini Bhattarai', platforms: ['Facebook', 'YouTube', 'Zoom'], topics: ['Emptiness', 'Six Prajnaparamita', 'Pramana Sutra', 'Prajnaparamita Sutra', 'Tantra and its classifications'], dates: [] },
});
export function plannedProgrammesForMonth(year, month) {
  if (year !== 2027 || !Number.isInteger(month) || month < 1 || month > 12) return [];
  return [programmes2027.members, programmes2027.public, ...(month <= 6 ? [programmes2027.live] : [])];
}
