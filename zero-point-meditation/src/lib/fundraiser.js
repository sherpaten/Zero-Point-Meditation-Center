export const fundraiser = {
  url: 'https://gofund.me/c6fd293db',
  title: '10,000 Lamps. One Shared Prayer.',
  subtitle: 'Lighting the way for remembrance, compassion and peace.',
  eventDate: 'December 18, 2026',
  eventLocation: 'Boudhanath Stupa, Nepal',
  description: 'Join a collective offering of 10,000 butter lamps in remembrance of lives lost in the floods in Bhotekoshi, Rasuwa and near the Tibet border. The gathering also includes a sacred Jangchok prayer for Jacky Liang with 20 Sanghas, and prayers and offerings honoring Prof. Bob Thurman and Warren Buffett.',
  donationUse: 'Your donations support the sacred ceremony, spiritual offerings, event arrangements and essential ZPMC needs. Every contribution carries a light of hope.',
};

// Hide the event-specific promotion after December 18 in Nepal.
// The campaign URL remains available in the separate donation page for reference.
export function isFundraiserActive(now = new Date()) {
  const dateInNepal = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kathmandu',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  return dateInNepal <= '2026-12-18';
}
