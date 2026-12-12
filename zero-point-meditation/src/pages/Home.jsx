import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useLocation } from 'react-router-dom';
import { fundraiser, isFundraiserActive } from '../lib/fundraiser.js';
import butterLamp from '../assets/Merchandise/Butter lamp.jpg';
import FundraisingBanner from '../components/FundraisingBanner.jsx';
const HomeEventsCalendar = lazy(() => import('./HomeEventsCalendar'));

function DeferredHomeEventsCalendar({ forceLoad = false }) {
  const containerRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(forceLoad);

  useEffect(() => {
    if (forceLoad) {
      setShouldLoad(true);
      return undefined;
    }

    const target = containerRef.current;
    if (!target) return undefined;

    if (!('IntersectionObserver' in window)) {
      setShouldLoad(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '1200px 0px' }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [forceLoad]);

  return (
    <div id="home-calendar-heading" ref={containerRef} className="min-h-[700px]">
      {shouldLoad ? (
        <Suspense fallback={<div className="min-h-[700px]" aria-hidden="true" />}>
          <HomeEventsCalendar />
        </Suspense>
      ) : (
        <div className="min-h-[700px]" aria-hidden="true" />
      )}
    </div>
  );
}
import { Calendar, MapPin, ArrowRight, Sparkles, Compass, HeartHandshake, ShieldCheck, Flame, Users, BookOpen, Award, Quote } from 'lucide-react';

// Assets (Convert heavy images to .webp in src/assets for maximum speed on Vercel)
import buddhaLotus from "../assets/buddha-lotus-optimized.webp";
import introductionVideo from "../assets/Introduction.mp4"; 
import rinpocheProfile from '../assets/profile.jpg';
import worldPeacePrayerDay from '../assets/Events/2025/2025 World Peace Prayer Day.jpg';
import weeklyMeditationMorning from '../assets/Events/2025/2025 Mindfulness Meditation.jpg';
import currentEventImage from '../assets/Event 3.jpeg';
import bardoPoster1 from '../assets/poster-1.jpg';
import bardoPoster2 from '../assets/poster-2.jpg';
import bardoPoster3 from '../assets/poster-3.jpg';
import bardoPoster4 from '../assets/poster-4.jpg';
import taraPrayerPoster from '../assets/poste/2026 the sacred Zabtik Dolma (Green Tara) Prayer.jpg';
import caipaFoundationLogo from '../assets/Partners Logo/CAIPA-Foundation_fus.png';
import chhayaLogo from '../assets/Partners Logo/Chhaya.png';
import nassauCountyLogo from '../assets/Partners Logo/Nassau County _0.jpg';
import ophcIfcLogo from '../assets/Partners Logo/OPHC-IFC_Clean1-01.jpg';
import plantingFieldsLogo from '../assets/Partners Logo/Planting Fields Foundation.png';
import rotaryQueensLogo from '../assets/Partners Logo/Rotary Queens.png';
import rubinLogo from '../assets/Partners Logo/Rubin.jpg';
import tibetHouseUsLogo from '../assets/Partners Logo/Tibet House US.jpg';
import cretoStudioLogo from '../assets/Partners Logo/CretoStudio.jpeg';
import seedsOfCompassionLogo from '../assets/Partners Logo/Seedf of compassion.png';
import hamiNepaliLogo from '../assets/Partners Logo/Hami Nepali.png';

const eventGallery = [
  {
    id: 1,
    category: 'Upcoming Event',
    title: 'Bardo: After Life & Reincarnation',
    location: 'Tibet House US',
    date: 'Nov 20 · 6 PM ET',
    image: currentEventImage,
    externalUrl: 'https://shop.thus.org/products/bardo-after-life-reincarnation-with-gegye-yongyal-rinpoche',
    description: 'A four-session teaching series with Gegye Yongyal Rinpoche, beginning November 20 at Tibet House US and online.'
  },
  {
    id: 2,
    category: 'Meditation Practice',
    title: 'Weekly Morning Meditation',
    location: 'Zero Point Meditation Center',
    date: 'Launching January 2027',
    image: weeklyMeditationMorning,
    description: 'Free online sessions launching January 2027: Nepali on Saturday and English on Sunday, 6:30–7:15 AM Eastern Time. Exact starting dates will be announced soon.'
  },
  {
    id: 3,
    category: 'Upcoming Event',
    title: 'The Three Principal Stages of the Buddhist Path: Lam Rim',
    location: 'Tibet House US, New York & Online',
    date: 'Nov 19 · 6:30 PM ET',
    image: 'https://shop.thus.org/cdn/shop/files/LAMRIM2-SQUARE_6cc2170b-5412-480c-ba7a-1cc6a5eeca7a_1024x1024.png?v=1793219873',
    externalUrl: 'https://shop.thus.org/products/the-three-principle-stages-of-the-buddhist-path-lam-rim',
    description: 'A four-session Lam Rim course exploring renunciation, compassion, and wisdom, offered in person and online.'
  }
];

const testimonials = [
  { name: 'Maya Karma Jinpa', quote: "Rinpoche's teachings are deeply inspiring. His explanations of Buddhist philosophy make difficult subjects easy to understand and apply in everyday life." },
  { name: 'Maya Chen', quote: 'I found the meditation session incredibly peaceful. Rinpoche has a wonderful way of helping people reconnect with themselves and develop compassion.' },
  { name: 'Anjali Sharma', quote: 'The teachings on compassion and mindfulness touched my heart. I left feeling peaceful, encouraged, and motivated to become a kinder person.' }
];

const features = [
  {
    icon: <Flame className="text-buddhist-gold" size={24} />,
    title: "Make Space for Stillness",
    desc: "Take a breath, settle your attention, and explore practices that help you meet everyday life with greater clarity, patience, and kindness."
  },
  {
    icon: <Users className="text-buddhist-burgundy" size={24} />,
    title: "Grow Together",
    desc: "You do not need to have it all figured out. Come as you are and connect with others through shared practice, thoughtful conversation, and kindness."
  },
  {
    icon: <Compass className="text-emerald-600" size={24} />,
    title: "Bring Calm Into Daily Life",
    desc: "Carry the feeling of practice beyond the meditation space—with simple ways to nurture steadiness, compassion, and awareness in everyday moments."
  }
];

export default function Home() {
  const location = useLocation();
  const [featuredIndex,setFeaturedIndex] = useState(0);
  const featuredEvents = [
    ...(isFundraiserActive() ? [{label:'World Peace Prayer',title:'7th World Peace Prayer',date:fundraiser.eventDate,image:butterLamp,description:'Lighting 10,000 butter lamps for remembrance, compassion and world peace.',location:fundraiser.eventLocation,url:fundraiser.url,cta:'Discover & Support'},{label:'Bardo Teaching',title:'Bardo: Butterlamp Offering',date:'December 18, 2026',image:bardoPoster4,description:'The final session of the four-part Bardo teaching series with Gegye Yongyal Rinpoche.',location:'Tibet House US & Online',url:eventGallery[0].externalUrl,cta:'View Details & Tickets'}] : []),
    {label:'Morning Meditation',title:'Weekly Morning Meditation',date:'Launching January 2027',image:weeklyMeditationMorning,description:eventGallery[1].description,location:'Online',cta:'Explore Programmes'}
  ];
  const featured = featuredEvents[featuredIndex] || featuredEvents[0];
  useEffect(() => {
    if (location.hash === '#home-calendar-heading') {
      requestAnimationFrame(() => {
        document.getElementById('home-calendar-heading')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, [location.hash]);

  return (
      <div className="w-full space-y-16 pb-16">
      <Helmet>
        <title>Meditation & Buddhist Community | Zero Point Meditation Center</title>
        <meta name="description" content="Explore free meditation sessions, Tibetan Buddhist teachings, community events and compassionate spiritual support at Zero Point Meditation Center."/>
        <link rel="canonical" href="https://www.zeropointmeditationcenter.org/home"/>
        <meta property="og:type" content="website"/>
        <meta property="og:site_name" content="Zero Point Meditation Center"/>
        <meta property="og:url" content="https://www.zeropointmeditationcenter.org/home"/>
        <meta property="og:title" content="Meditation & Buddhist Community | Zero Point Meditation Center"/>
        <meta property="og:description" content="Explore free meditation sessions, Tibetan Buddhist teachings, community events and compassionate spiritual support at Zero Point Meditation Center."/>
        <meta name="twitter:card" content="summary"/>
        <meta name="twitter:title" content="Meditation & Buddhist Community | Zero Point Meditation Center"/>
        <meta name="twitter:description" content="Explore free meditation sessions, Tibetan Buddhist teachings, community events and compassionate spiritual support at Zero Point Meditation Center."/>
      </Helmet>
      
      <div className="px-4 pt-5 sm:px-6"><FundraisingBanner compact /></div>

      {/* Split Hero: keep the Buddha image and existing introduction text together, with featured events alongside */}
      <section className="relative w-full overflow-hidden bg-[#ded4c3]">
        <div className="grid lg:grid-cols-2 lg:min-h-[620px]">
          {/* Buddha image with the original hero copy and calls to action */}
          <div className="relative flex min-h-[480px] lg:min-h-[620px] items-center justify-center overflow-hidden">
            <div className="absolute inset-0 z-0">
              <img
                src={buddhaLotus}
                alt="Buddha seated on a lotus"
                width="1440"
                height="960"
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#fbf8f3]/95 via-[#fbf8f3]/65 to-[#fbf8f3]/45" />
              <div className="absolute inset-y-0 right-0 z-10 hidden w-28 bg-gradient-to-r from-transparent to-[#fbf8f3] lg:block" />
            </div>

            <div className="relative z-20 mx-auto w-full max-w-3xl px-5 py-12 sm:py-16 text-center sm:px-10 lg:px-12">
              <div className="space-y-6">
                <span className="inline-flex items-center justify-center gap-1.5 rounded-full border border-amber-300/80 bg-white/90 px-5 py-2 text-xs font-bold uppercase tracking-widest text-buddhist-gold shadow-md backdrop-blur-md">
                  <Sparkles size={14} /> Pause. Breathe. Find Your Center.
                </span>

                <h1 className="font-serif text-4xl font-semibold leading-tight text-buddhist-burgundy sm:text-6xl">
                  A Place to Pause, Reconnect & Find Peace
                </h1>

                <p className="mx-auto max-w-3xl text-base font-medium leading-relaxed text-stone-800 drop-shadow-sm sm:text-lg">
                  Life can feel busy, noisy, and overwhelming. Zero Point Meditation Center is an invitation to slow down, breathe, and reconnect with what matters. Through meditation, Buddhist wisdom, shared learning, and compassionate community, we create space for greater awareness, inner balance, and peace—one moment at a time.
                </p>

                <div className="flex flex-wrap justify-center gap-4 pt-4">
                  <Link
                    to="/home#home-calendar-heading"
                    className="flex items-center gap-2 rounded-xl bg-buddhist-burgundy px-8 py-3.5 text-xs font-bold uppercase tracking-wider text-amber-50 shadow-xl transition-all hover:scale-105 hover:bg-red-900"
                  >
                    Explore Our Events <ArrowRight size={14} />
                  </Link>
                  <Link
                    to="/membership-registration"
                    className="rounded-xl border border-amber-300/80 bg-white px-8 py-3.5 text-xs font-bold uppercase tracking-wider text-buddhist-burgundy shadow-md transition-all hover:scale-105 hover:bg-amber-50"
                  >
                    Become a Member
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center gap-5 bg-[#fbf8f3] px-5 py-10 sm:px-10">
            <div className="flex items-center justify-between gap-3"><span className="text-xs font-bold uppercase tracking-widest text-buddhist-gold">Featured Events &amp; Programmes</span><Link to="/events" className="text-sm font-semibold text-buddhist-burgundy">All events →</Link></div>
            <article className="overflow-hidden rounded-xl border border-amber-200 bg-white shadow-sm">
              <img src={featured.image} alt={featured.title} width="800" height="450" className="h-56 w-full bg-stone-100 object-contain sm:h-64" decoding="async"/>
              <div className="space-y-3 p-5 sm:p-7"><p className="text-xs font-bold uppercase tracking-wider text-buddhist-gold">{featured.date}</p><h2 className="font-serif text-3xl font-semibold text-buddhist-burgundy">{featured.title}</h2><p className="text-sm leading-relaxed text-stone-600">{featured.description}</p><p className="flex items-center gap-2 text-sm text-stone-600"><MapPin size={15}/>{featured.location}</p>{featured.url ? <a href={featured.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-buddhist-burgundy px-5 py-3 text-sm font-semibold text-white">{featured.cta}<ArrowRight size={15}/></a> : <Link to="/events" className="inline-flex items-center gap-2 rounded-lg bg-buddhist-burgundy px-5 py-3 text-sm font-semibold text-white">{featured.cta}<ArrowRight size={15}/></Link>}</div>
            </article>
            <div className="flex flex-wrap gap-2" aria-label="Select featured event">{featuredEvents.map((event,index)=><button key={event.title} type="button" aria-pressed={featured===event} onClick={()=>setFeaturedIndex(index)} className={`rounded-full border px-3 py-2 text-xs font-semibold ${featuredIndex===index?'border-buddhist-burgundy bg-buddhist-burgundy text-white':'border-amber-200 text-buddhist-burgundy'}`}>{event.label}</button>)}</div>
          </div>
        </div>
      </section>

      {/* Main Content Body */}
      <div className="max-w-6xl mx-auto px-6 space-y-20">
        
        {/* Featured teaching promotion placed directly below community reflections */}
        <section
          aria-labelledby="bardo-teaching-promo-heading"
          className="mx-auto grid w-full max-w-5xl gap-4 rounded-xl border border-amber-200/80 bg-amber-50/70 px-5 py-5 shadow-sm sm:px-7 md:grid-cols-[1fr_auto] md:items-center"
        >
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-buddhist-gold">
              <Calendar size={13} /> Featured Teaching Series
            </span>
            <h2 id="bardo-teaching-promo-heading" className="font-serif text-xl font-semibold text-buddhist-burgundy sm:text-2xl">
              Bardo: After Life & Reincarnation
            </h2>
            <p className="text-sm leading-relaxed text-stone-600">
              Join Gegye Yongyal Rinpoche for a four-session exploration of the art of dying, the Bardo, Phowa, and the Butterlamp Offering.
            </p>
            <p className="text-xs font-semibold text-stone-500">
              November 20, December 4, 11 & 18, 2026 · Tibet House US & Online
            </p>
          </div>
          <a
            href="https://shop.thus.org/products/bardo-after-life-reincarnation-with-gegye-yongyal-rinpoche"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-buddhist-burgundy px-5 py-3 text-xs font-bold uppercase tracking-wider text-amber-50 shadow-md transition-colors hover:bg-red-900"
          >
            View Details & Tickets <ArrowRight size={14} />
          </a>
        </section>

        {/* Four individual Bardo teaching posters — also featured on the Events page */}
        <section aria-labelledby="home-bardo-posters-heading" className="space-y-7">
          <div className="mx-auto max-w-3xl space-y-3 text-center">
            <span className="inline-flex items-center gap-2 text-buddhist-gold text-xs font-bold uppercase tracking-widest">
              <Calendar size={14} /> November–December 2026
            </span>
            <h2 id="home-bardo-posters-heading" className="font-serif text-3xl font-semibold text-buddhist-burgundy sm:text-4xl">
              Bardo Teaching Series — Event Posters
            </h2>
            <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
              Explore each session in the four-part teaching series with Gegye Yongyal Rinpoche. Select a poster to view tickets and event details.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { image: bardoPoster1, title: 'Art of Dying & Reincarnation', date: 'November 20, 2026' },
              { image: bardoPoster2, title: 'Bardo and Its Stages', date: 'December 4, 2026' },
              { image: bardoPoster3, title: 'Understanding Phowa', date: 'December 11, 2026' },
              { image: bardoPoster4, title: 'Butterlamp Offering', date: 'December 18, 2026' }
            ].map((poster) => (
              <a
                key={poster.date}
                href="https://shop.thus.org/products/bardo-after-life-reincarnation-with-gegye-yongyal-rinpoche"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View tickets for ${poster.title} on ${poster.date}`}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-amber-200/80 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-buddhist-gold"
              >
                <div className="aspect-[3/4] overflow-hidden bg-stone-100">
                  <img
                    src={poster.image}
                    alt={`${poster.title} event poster`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <h3 className="font-serif text-base font-bold text-buddhist-burgundy">{poster.title}</h3>
                  <p className="text-xs font-semibold text-stone-500">{poster.date}</p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-2 text-[10px] font-bold uppercase tracking-wider text-buddhist-gold">
                    View Details & Tickets <ArrowRight size={13} />
                  </span>
                </div>
              </a>
            ))}
          </div>
        </section>

        <DeferredHomeEventsCalendar forceLoad={location.hash === '#home-calendar-heading'} />



        <section className="border-y border-amber-200 bg-[#fbf8f3] px-6 py-10 text-center"><h2 className="font-serif text-3xl font-semibold text-buddhist-burgundy">Become Part of Our Community</h2><p className="mx-auto mt-3 max-w-xl text-stone-600">Join our community of shared practice, learning and compassionate service.</p><Link to="/membership-registration" className="mt-5 inline-flex rounded-lg bg-buddhist-burgundy px-6 py-3 font-semibold text-white">Become a Member</Link></section>
        <section aria-labelledby="discover-center-heading" className="grid items-center gap-8 border-y border-amber-200 py-10 lg:grid-cols-2">
          <div className="space-y-4"><h2 id="discover-center-heading" className="font-serif text-3xl font-semibold text-buddhist-burgundy sm:text-4xl">Discover Our Center</h2><p className="leading-relaxed text-stone-600">Get to know our community, teachings, and vision. Explore how meditation and compassionate service bring us together.</p><Link to="/about" className="inline-flex items-center gap-2 font-semibold text-buddhist-burgundy">About the Center <ArrowRight size={16}/></Link></div>
          <video src={introductionVideo} controls playsInline preload="none" aria-label="Introduction to Zero Point Meditation Center" className="aspect-video w-full rounded-xl border border-amber-200 bg-stone-900 object-contain"/>
        </section>
        {/* Focused path from the homepage into the center's services */}
        <section
          aria-labelledby="explore-services-heading"
          className="rounded-xl border border-amber-200/70 bg-amber-50/70 px-6 py-8 sm:px-10 sm:py-9 text-center"
        >
          <h2 id="explore-services-heading" className="font-serif text-2xl sm:text-3xl font-semibold text-buddhist-burgundy">
            Explore Our Services
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-stone-600">
            Discover meditation, Buddhist learning, retreats, prayer services, and remote teacher-led programmes.
          </p>
          <Link to="/services" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-buddhist-burgundy px-6 py-3 text-xs font-bold uppercase tracking-wider text-amber-50 shadow-md transition-colors hover:bg-red-900">
            Explore Services <ArrowRight size={14} />
          </Link>
        </section>


        {/* Community reflections */}
        <section
          aria-labelledby="community-reflections-heading"
          className="space-y-8"
        >
          <div className="mx-auto max-w-3xl space-y-3 text-center">
            <span className="inline-flex items-center justify-center gap-2 text-buddhist-gold text-xs font-bold uppercase tracking-widest">
              <HeartHandshake size={15} /> Shared Experiences
            </span>
            <h2 id="community-reflections-heading" className="font-serif text-3xl font-semibold text-buddhist-burgundy sm:text-4xl">
              Words from Our Community
            </h2>
            <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
              Reflections shared by people who have joined our teachings, meditation sessions, and community gatherings.
            </p>
          </div>

          <div id="community-testimonials-grid" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((review) => (
              <article
                key={review.name}
                className="flex h-full flex-col rounded-xl border border-amber-200/70 bg-white p-6 shadow-sm transition-shadow hover:shadow-sm"
              >
                <Quote size={23} aria-hidden="true" className="mb-3 text-buddhist-gold/80" />
                <p className="flex-1 text-sm leading-relaxed text-stone-700">“{review.quote}”</p>
                <div className="mt-5 border-t border-stone-100 pt-4">
                  <p className="font-serif text-base font-bold text-buddhist-burgundy">{review.name}</p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-stone-500">Community reflection</p>
                </div>
              </article>
            ))}
          </div>

        </section>

        {/* Event & Practice Gallery */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-buddhist-gold font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-1.5">
              <BookOpen size={14} /> Global Sangha Highlights
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-buddhist-burgundy">
              Event & Practice Gallery
            </h2>
            <p className="text-stone-600 text-xs sm:text-sm">
              A glimpse of the moments we share: prayer, learning, community, and the quiet intention to bring more compassion and peace into the world.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {eventGallery.map((item, index) => (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-sm transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <span className="absolute top-3 left-3 bg-stone-950/80 backdrop-blur-md text-amber-50 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider border border-white/10">
                      {item.category}
                    </span>
                  </div>

                  <div className="p-6 space-y-3">
                    <h3 className="font-serif font-bold text-xl text-buddhist-burgundy group-hover:text-amber-700 transition-colors leading-snug">
                      {item.title}
                    </h3>

                    <div className="flex items-center justify-between text-xs text-stone-500 font-medium">
                      <span className="flex items-center gap-1">
                        <MapPin size={13} className="text-buddhist-gold shrink-0" /> {item.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar size={13} className="text-buddhist-gold shrink-0" /> {item.date}
                      </span>
                    </div>

                    <p className="text-stone-600 text-xs leading-relaxed pt-1">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="p-6 pt-0">
                  {item.externalUrl ? (
                    <a
                      href={item.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-buddhist-burgundy group-hover:underline group-hover:translate-x-1 transition-all"
                    >
                      View Event Details <ArrowRight size={13} />
                    </a>
                  ) : (
                    <Link
                      to="/events"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-buddhist-burgundy group-hover:underline group-hover:translate-x-1 transition-all"
                    >
                      View Event Details <ArrowRight size={13} />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="text-center pt-4">
            <Link
              to="/events"
              className="inline-flex items-center gap-2 px-8 py-4 bg-buddhist-burgundy hover:bg-red-900 text-amber-50 font-bold rounded-xl text-xs uppercase tracking-wider shadow-lg transition-all hover:scale-105"
            >
              Learn More on Events & Programs Page <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        {/* Community partners */}
        <section
          aria-labelledby="community-partners-heading"
          className="space-y-8 rounded-xl border border-amber-200/70 bg-amber-50/60 px-6 py-10 sm:px-10 sm:py-12"
        >
          <div className="mx-auto max-w-3xl space-y-3 text-center">
            <span className="inline-flex items-center justify-center gap-2 text-buddhist-gold text-xs font-bold uppercase tracking-widest">
              <HeartHandshake size={16} /> Working Together
            </span>
            <h2 id="community-partners-heading" className="font-serif text-3xl font-semibold text-buddhist-burgundy sm:text-4xl">
              Our Partners & Community Supporters
            </h2>
            <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
              We are grateful to the organizations and community partners whose support helps bring people together through learning, compassion, and service.
            </p>
          </div>
          <div className="grid grid-cols-2 items-center gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {[
              { name: 'CAIPA Foundation', image: caipaFoundationLogo, website: 'https://www.caipafoundation.org/' },
              { name: 'Chhaya', image: chhayaLogo, website: 'https://chhayacdc.org/' },
              { name: 'Nassau County', image: nassauCountyLogo, website: 'https://www.nassaucountyny.gov/' },
              { name: 'OPHC-IFC', image: ophcIfcLogo, website: 'https://home4.nyc.gov/site/stophate/initiatives/interfaith-council.page' },
              { name: 'Planting Fields Foundation', image: plantingFieldsLogo, website: 'https://plantingfields.org/' },
              { name: 'Rotary Queens', image: rotaryQueensLogo, website: 'https://rotarynyqueens.org/' },
              { name: 'Rubin', image: rubinLogo, website: 'https://rubinmuseum.org/' },
              { name: 'Tibet House US', image: tibetHouseUsLogo, website: 'https://thus.org/' },
              { name: 'Creto Studio', image: cretoStudioLogo, website: 'https://cretostudio.com/' },
              { name: 'Seeds of Compassion', image: seedsOfCompassionLogo },
              { name: 'Hami Nepali', image: hamiNepaliLogo, website: 'https://haminepali.global/' },
            ].map((partner) => {
              const logo = (
                <img
                  src={partner.image}
                  alt={partner.name}
                  loading="lazy"
                  decoding="async"
                  className="max-h-full max-w-full object-contain"
                />
              );
              const cardClass = "flex h-32 items-center justify-center rounded-2xl border border-stone-200/80 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-buddhist-gold sm:h-36 sm:p-5";
              return partner.website ? (
                <a
                  key={partner.name}
                  href={partner.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit ${partner.name} website (opens in a new tab)`}
                  className={cardClass}
                >
                  {logo}
                </a>
              ) : (
                <div key={partner.name} className={cardClass}>
                  {logo}
                </div>
              );
            })}
          </div>
        </section>

        {/* Donation invitation — final section of the homepage */}
        <section aria-labelledby="home-donate-heading" className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white px-6 py-10 text-center shadow-sm sm:px-10 sm:py-12">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-buddhist-gold"><HeartHandshake size={16} /> Support Our Mission</span>
          <h2 id="home-donate-heading" className="mt-3 font-serif text-3xl font-semibold text-buddhist-burgundy sm:text-4xl">Help Us Share Peace and Compassion</h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-base">Your generosity supports meditation programs, Buddhist teachings, community gatherings, and compassionate service. Every contribution helps us make these offerings accessible to more people.</p>
          <Link to="/donate" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-buddhist-burgundy px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-amber-50 shadow-md transition-all hover:scale-105 hover:bg-red-900">Donate / Support Us <ArrowRight size={15} /></Link>
        </section>

      </div>

      </div>
  );
}