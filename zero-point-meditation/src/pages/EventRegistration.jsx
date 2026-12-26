import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Flower2, Globe2, Users } from 'lucide-react';
import BookingModal from '../components/BookingModal.jsx';

const registrationOptions = [
  {
    service: 'Members Weekly Morning Meditation',
    eyebrow: 'Members only · Monthly',
    title: 'Members’ Meditation',
    description: 'Members have access to six guided meditation sessions per month.',
    details: ['Dates and times to be announced', 'Online via Zoom', 'Starts January 2027 · dates to be announced'],
    icon: Flower2,
    action: 'Member access',
    memberOnly: true,
  },
  {
    service: 'Free Monthly Community Meditation',
    eyebrow: 'Non-members · Monthly',
    title: 'Free Monthly Community Class',
    description: 'Non-members are welcome to two free online meditation sessions each month, in Nepali and English.',
    details: ['Two sessions monthly · Nepali and English', 'Starts January 2027', 'Date and time confirmed by ZPMC'],
    icon: Users,
    action: 'Register interest',
  },
  {
    service: '2027 Monthly Live Teaching Interest',
    eyebrow: 'January–June 2027 · Monthly',
    title: 'Monthly Live Discussion & Teaching',
    description: 'Register interest in the separate monthly live teaching series hosted by Bini Bhattarai.',
    details: ['Facebook, YouTube and Zoom', 'Dates, speakers and joining details to be confirmed', 'No payment collected at this stage'],
    icon: Globe2,
    action: 'Register interest',
  },
  {
    service: 'Special Events',
    eyebrow: 'Special teachings',
    title: 'Special Events & Teaching Series',
    description: 'View confirmed upcoming special teachings and event announcements on the Events page.',
    details: ['Dates announced as confirmed', 'Registration details provided for each new event', 'See the event archive for past teachings'],
    icon: Globe2,
    action: 'Explore events',
    eventsArchive: true,
  },
];

export default function EventRegistration() {
  const [activeService, setActiveService] = useState('');
  const [bookingOpen, setBookingOpen] = useState(false);

  const openRegistration = (service) => {
    setActiveService(service);
    setBookingOpen(true);
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-10 px-5 py-12 sm:px-6 sm:py-16">
      <Helmet>
        <title>Event & Session Registration | Zero Point Meditation Center</title>
        <meta name="description" content="Register for free meditation sessions, community classes, Buddhist teachings and special events with Zero Point Meditation Center." />
        <link rel="canonical" href="https://www.zeropointmeditationcenter.org/event-registration" />
        <meta property="og:title" content="Event & Session Registration | Zero Point Meditation Center" />
        <meta property="og:description" content="Find registration information for meditation sessions, community classes and special teachings." />
      
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Zero Point Meditation Center" />
        <meta property="og:url" content="https://www.zeropointmeditationcenter.org/event-registration" />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Event & Session Registration | Zero Point Meditation Center" />
        <meta name="twitter:description" content="Register for meditation sessions, community classes and Buddhist teachings." />
      </Helmet>

      <header className="border-y border-amber-200 bg-buddhist-card px-6 py-10 sm:px-12 sm:py-14 space-y-4">
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-buddhist-gold">
          <CalendarDays size={15} /> Join a gathering
        </span>
        <h1 className="font-serif text-4xl font-semibold text-buddhist-burgundy sm:text-5xl">Event & Session Registration</h1>
        <p className="max-w-3xl text-sm leading-7 text-stone-600 sm:text-base">
          Find a meditation session, community class, or special teaching and register in one place. Choose an option below to begin.
        </p>
      </header>

      <section aria-label="Registration options" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {registrationOptions.map((option) => {
          const Icon = option.icon;
          return (
            <article key={option.service} className="flex flex-col rounded-2xl border border-amber-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-buddhist-gold">
                <Icon size={23} />
              </div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-buddhist-gold">{option.eyebrow}</p>
              <h2 className="mt-2 font-serif text-2xl font-semibold leading-snug text-buddhist-burgundy">{option.title}</h2>
              <p className="mt-3 text-sm leading-6 text-stone-600">{option.description}</p>
              <ul className="mt-5 mb-6 space-y-2 text-sm text-stone-600">
                {option.details.map((detail) => (
                  <li key={detail} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-buddhist-gold" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
              {option.memberOnly ? (
                <div className="mt-auto space-y-2">
                  <Link to="/membership" className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-buddhist-burgundy px-4 py-3 text-sm font-bold text-amber-50 hover:bg-red-900">{option.action} <ArrowRight size={15}/></Link>
                  <Link to="/membership-registration" className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-buddhist-burgundy px-4 py-3 text-sm font-bold text-buddhist-burgundy hover:bg-amber-50">Become a member</Link>
                </div>
              ) : option.eventsArchive ? (
                <Link to="/events" className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-xl bg-buddhist-burgundy px-4 py-3 text-sm font-bold text-amber-50 hover:bg-red-900">{option.action} <ArrowRight size={15}/></Link>
              ) : (
                <button
                  type="button"
                  onClick={() => openRegistration(option.service)}
                  className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-xl bg-buddhist-burgundy px-4 py-3 text-sm font-bold text-amber-50 transition-colors hover:bg-red-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
                >
                  {option.action} <ArrowRight size={15} />
                </button>
              )}
            </article>
          );
        })}
      </section>

      <section className="rounded-xl border border-amber-200/80 bg-amber-50/70 px-6 py-7 text-center sm:px-9">
        <h2 className="font-serif text-2xl font-semibold text-buddhist-burgundy">Looking for event details first?</h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-stone-600">
          Browse upcoming announcements, event highlights, photographs, and community news on our Events page.
        </p>
        <Link to="/events" className="mt-4 inline-flex items-center gap-2 rounded-xl border border-buddhist-burgundy px-5 py-2.5 text-sm font-bold text-buddhist-burgundy transition-colors hover:bg-white">
          Explore events <ArrowRight size={15} />
        </Link>
      </section>

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        initialType="event"
        initialService={activeService}
        fixedSelection
      />
    </div>
  );
}
