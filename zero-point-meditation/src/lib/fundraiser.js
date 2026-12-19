export const fundraiser = {
  url: 'https://gofund.me/c6fd293db',
  title: '10,000 Lamps. One Shared Prayer.',
  subtitle: 'Lighting the way for remembrance, compassion and peace.',
  eventDate: 'December 19 & 26, 2026 (Nepal time)',
  eventLocation: 'Boudhanath Stupa, Nepal',
  description: 'Support a two-part collective offering of 10,000 butter lamps in remembrance of lives lost in the floods in Bhotekoshi, Rasuwa and near the Tibet border. The gathering also includes a sacred Jangchok prayer for Jacky Liang with 20 Sanghas, and prayers and offerings honoring Prof. Bob Thurman and Warren Buffett.',
  donationUse: 'Your donations support the sacred ceremony, spiritual offerings, event arrangements and essential ZPMC needs. Every contribution carries a light of hope.',
};

// Keep the campaign visible through New Year's Day in Nepal.
export function isFundraiserActive(now = new Date()) {
  return now.getTime() < Date.parse('2027-01-02T00:00:00+05:45');
}
