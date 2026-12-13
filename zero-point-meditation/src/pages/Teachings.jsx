import boardPortrait0 from '../assets/Teams/Aerin.jpeg';
import boardPortrait1 from '../assets/Teams/Dorji Sherpa.jpeg';
import boardPortrait2 from '../assets/Teams/Ellie.jpeg';
import boardPortrait3 from '../assets/Teams/Lodoe Lama.jpeg';
import boardPortrait4 from '../assets/Teams/Subodh Rijal.jpeg';
import React, { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { BookOpen, GraduationCap, CalendarDays, ArrowRight, X, Users } from 'lucide-react';
import BookingModal from '../components/BookingModal.jsx';
import karmaGyatsoPhoto from '../assets/Teams/Teachers/karma Gyatso lopon la .jpeg';
import jamyangThuptenPhoto from '../assets/Teams/Teachers/Jamyang Thupten.jpeg';
import tashiDorjeePhoto from '../assets/Teams/Teachers/Tashi Dorjee.jpeg';
import thuptenSherapPhoto from '../assets/Teams/Teachers/Thupten Sherap.jpeg';
import gegyeYongyalRinpoche from "../assets/Teams/Gegye Yongyal Rinpoche's.png";
import mayaKarmaJinpaPhoto from "../assets/Teams/Maya Karma Jinpa.jpeg";
import ugenSherpaPhoto from '../assets/Teams/Ugen Sherpa.jpeg';
import gyanBahadurLamaPhoto from '../assets/Teams/Gyan Bahadur Lama .jpeg';
import tenzingNorkaySherpa from '../assets/Teams/Tenzing Norkay Sherpa.webp';
import smrityPhoto from '../assets/Teams/Smty.jpeg';
import mimiLamaPhoto from '../assets/Teams/Mimi Lama.jpeg';
import zoeLiangPhoto from '../assets/Teams/Zoe Liang.jpeg';
import shirleyHuangPhoto from '../assets/Teams/Shirley Huang.jpeg';
import tashiLhamoPhoto from '../assets/Teams/Tashi Lhamo.jpeg';
import joselynChenPhoto from '../assets/Teams/JOSELYN.CHEN.jpeg';

export default function Teachings() {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [selectedBio, setSelectedBio] = useState(null);

  const bioDialogRef = useRef(null);

  useEffect(() => {
    if (!selectedBio) return;
    const dialog = bioDialogRef.current;
    if (!dialog) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const buttons = dialog.querySelectorAll('button:not([disabled])');
    buttons[0]?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setSelectedBio(null);
      } else if (event.key === 'Tab' && buttons.length) {
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (!dialog.contains(document.activeElement) ||
            (event.shiftKey && document.activeElement === first) ||
            (!event.shiftKey && document.activeElement === last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, [selectedBio]);

  return (
    <div className="mx-auto max-w-7xl space-y-20 px-5 py-12 sm:px-10 sm:py-16">
      <Helmet>
        <title>Our People | Zero Point Meditation Center</title>
        <meta name="description" content="Meet the Board of Directors, Advisory Board, spiritual teachers, and community members of Zero Point Meditation Center." />
        <link rel="canonical" href="https://www.zeropointmeditationcenter.org/our-people" />
        <meta property="og:title" content="Our People | Zero Point Meditation Center" />
        <meta property="og:description" content="Meet the teachers, advisors, team and members of Zero Point Meditation Center." />
      
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Zero Point Meditation Center" />
        <meta property="og:url" content="https://www.zeropointmeditationcenter.org/our-people" />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Our People | Zero Point Meditation Center" />
        <meta name="twitter:description" content="Meet the leadership, spiritual teachers and community of Zero Point Meditation Center." />
      </Helmet>

      <motion.header
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative overflow-hidden border-y border-amber-200 bg-[#f6f0e6] px-6 py-14 text-center sm:py-20"
      >
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-buddhist-gold">
          <BookOpen size={15} /> Leadership & community
        </span>
        <h1 className="font-serif text-5xl font-medium tracking-tight text-buddhist-burgundy sm:text-7xl">Our People</h1>
        <p className="mx-auto max-w-2xl leading-relaxed text-stone-600">
          Meet the people who steward our mission through governance, spiritual education, guidance and community service.
        </p>
      </motion.header>

      <nav aria-label="People sections" className="flex flex-wrap justify-center gap-x-6 gap-y-3 border-b border-stone-200 pb-5">
        {[['president','President'],['board','Board of Directors'],['officers','Executive Officers'],['technology','Technology & Marketing'],['development','Development Team'],['spiritual-teachers','Teachers'],['advisors','Advisory Board'],['community','Community']].map(([id,label]) => <a key={id} href={'#'+id} className="border-b border-transparent py-2 text-xs font-semibold uppercase tracking-wider text-buddhist-burgundy hover:border-buddhist-gold">{label}</a>)}
      </nav>
      <section id="president" className="scroll-mt-28 overflow-hidden bg-[#f2e9da] p-6 sm:p-12" aria-labelledby="president-heading">
        <div className="grid items-center gap-10 md:grid-cols-[0.85fr_1.15fr]">
          <img decoding="async" src={gegyeYongyalRinpoche} alt="Gegye Yongyal Rinpoche" className="mx-auto max-h-[460px] w-full object-contain" />
          <div className="space-y-5"><span className="text-xs font-bold uppercase tracking-[0.25em] text-buddhist-burgundy">Office of the President</span><h2 id="president-heading" className="font-serif text-4xl font-medium text-buddhist-burgundy sm:text-5xl">Gegye Yongyal Rinpoche</h2><p className="font-semibold text-buddhist-burgundy">President · Founder &amp; Spiritual Guide</p><div className="space-y-3 text-sm leading-relaxed text-stone-700 sm:text-base"><p>His Eminence Gegye Yongyal Tulku Rinpoche is a Tibetan Buddhist master and scholar of the Kagyu and Nyingma traditions. The third seat holder of Gegye Tashi Choling Monastery near Mount Kailash, he holds a master’s degree in Buddhist philosophy and has undertaken extensive monastic and meditation training.</p><p>As President and Founder of Zero Point Meditation Center, Rinpoche brings Buddhist wisdom into contemporary life through meditation, compassionate service and interfaith understanding. His wider humanitarian work supports education and environmental stewardship.</p></div><a href="/about#founder" className="font-semibold text-buddhist-burgundy underline underline-offset-4">Read full biography</a></div>
        </div>
      </section>
      <section id="board" aria-labelledby="board-list-heading" className="scroll-mt-28 space-y-6">
        <div className="border-b border-amber-200 pb-5">
          <h2 id="board-list-heading" className="font-serif text-2xl font-semibold text-buddhist-burgundy sm:text-3xl">Board of Directors</h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-stone-600">
            The Board of Directors provides organizational governance, strategic oversight, and accountability, helping ensure that the center’s work remains aligned with its mission and values.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
          {[{name:'Aerin',image:boardPortrait0},{name:'Dorji Sherpa',image:boardPortrait1},{name:'Ellie',image:boardPortrait2,profession:'Mental Health Counselor & Psychiatrist'},{name:'Lodoe Lama',image:boardPortrait3},{name:'Subodh Rijal',image:boardPortrait4}].map(person => (
            <article key={person.name} className="overflow-hidden border-b border-stone-200">
              <div className="aspect-[4/5] overflow-hidden bg-[#eee8de]">
                <img src={person.image} alt={person.name} loading="lazy" decoding="async" className="h-full w-full object-contain" style={{ filter: "contrast(1.035) saturate(1.025)" }} />
              </div>
              <div className="px-1 py-4"><h3 className="font-serif text-lg font-semibold text-buddhist-burgundy">{person.name}</h3><p className="mt-1 text-xs uppercase tracking-wider text-stone-600">Board Member</p>{person.profession && <p className="mt-2 text-sm leading-relaxed text-stone-600">{person.profession}</p>}</div>
            </article>
          ))}
        </div>
      </section>

      <section id="officers" className="scroll-mt-28 space-y-6" aria-labelledby="officers-heading">
        <h2 id="officers-heading" className="border-b border-amber-200 pb-5 font-serif text-3xl font-semibold text-buddhist-burgundy">Executive Officers</h2>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {[{name:'Mimi Lama',role:'Secretary',image:mimiLamaPhoto},{name:'Nima Lama',role:'Treasurer'}].map(person => (
            <article key={person.name} className="overflow-hidden border-b border-stone-200 bg-transparent">
              <div className="flex aspect-[5/4] items-center justify-center overflow-hidden bg-[#eee8de]">
                {person.image ? <img decoding="async" src={person.image} alt={person.name} loading="lazy" className="h-full w-full object-contain" /> : <Users size={40} aria-hidden="true" className="text-buddhist-burgundy/60" />}
              </div>
              <div className="px-1 py-5 text-left"><h3 className="font-serif text-xl font-bold text-buddhist-burgundy">{person.name}</h3><p className="mt-2 text-sm font-semibold text-buddhist-burgundy">{person.role}</p></div>
            </article>
          ))}
        </div>
      </section>
      <section id="technology" className="scroll-mt-28 space-y-6" aria-labelledby="technology-heading">
        <h2 id="technology-heading" className="border-b border-amber-200 pb-5 font-serif text-3xl font-semibold text-buddhist-burgundy">Technology & Marketing</h2>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {[{name:'Tenzin Norkay Sherpa',role:'IT Head & Marketing Analytics',image:tenzingNorkaySherpa}].map(person => (
            <article key={person.name} className="overflow-hidden border-b border-stone-200 bg-transparent">
              <div className="flex aspect-[5/4] items-center justify-center overflow-hidden bg-[#eee8de]">
                {person.image ? <img decoding="async" src={person.image} alt={person.name} loading="lazy" className="h-full w-full object-contain" /> : <Users size={40} aria-hidden="true" className="text-buddhist-burgundy/60" />}
              </div>
              <div className="px-1 py-5 text-left"><h3 className="font-serif text-xl font-bold text-buddhist-burgundy">{person.name}</h3><p className="mt-2 text-sm font-semibold text-buddhist-burgundy">{person.role}</p></div>
            </article>
          ))}
        </div>
      </section>
      <section id="development" className="scroll-mt-28 space-y-6" aria-labelledby="development-heading">
        <h2 id="development-heading" className="border-b border-amber-200 pb-5 font-serif text-3xl font-semibold text-buddhist-burgundy">Development Team</h2>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {[{name:'Sumiran',role:'Development Team'},{name:'Smriti',role:'Development Team',image:smrityPhoto}].map(person => (
            <article key={person.name} className="overflow-hidden border-b border-stone-200 bg-transparent">
              <div className="flex aspect-[5/4] items-center justify-center overflow-hidden bg-[#eee8de]">
                {person.image ? <img decoding="async" src={person.image} alt={person.name} loading="lazy" className="h-full w-full object-contain" /> : <Users size={40} aria-hidden="true" className="text-buddhist-burgundy/60" />}
              </div>
              <div className="px-1 py-5 text-left"><h3 className="font-serif text-xl font-bold text-buddhist-burgundy">{person.name}</h3><p className="mt-2 text-sm font-semibold text-buddhist-burgundy">{person.role}</p></div>
            </article>
          ))}
        </div>
      </section>
      <section id="spiritual-teachers" aria-labelledby="teacher-list-heading" className="scroll-mt-28 space-y-6">
        <div className="border-b border-amber-200 pb-5">
          <h2 id="teacher-list-heading" className="font-serif text-2xl font-semibold text-buddhist-burgundy sm:text-3xl">Spiritual Teachers & Guides</h2>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <motion.article initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex flex-col overflow-hidden border-b border-stone-200 bg-transparent">
            <div className="aspect-[4/3] overflow-hidden bg-stone-100">
              <img decoding="async" src={karmaGyatsoPhoto} alt="Venerable Karma Gyatso Lopon La" className="h-full w-full object-cover object-top" loading="lazy" />
            </div>
            <div className="flex flex-1 flex-col gap-3 p-5">
              <div className="space-y-1 text-center">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-buddhist-gold"><GraduationCap size={14} /> Teacher</span>
                <h3 className="font-serif text-xl font-bold text-buddhist-burgundy">Venerable Karma Gyatso Lopon La</h3>
              </div>
              <p className="text-sm leading-relaxed text-stone-600">A Buddhist teacher and student researcher at Emory University, with more than ten years of study in the Buddhist sutra tradition.</p>
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-amber-50 px-3 py-2 text-xs font-medium text-buddhist-burgundy"><CalendarDays size={14} /> Future programs planned for 2027</span>
              <button type="button" onClick={() => setSelectedBio({ name: 'Venerable Karma Gyatso Lopon La', image: karmaGyatsoPhoto, biography: 'Venerable Karma Gyatso Lopon La completed his Grade 12 education in India and spent more than ten years studying the Buddhist sutra tradition at Bokar Shedra. He is currently a student researcher at Emory University. At Zero Point Meditation Center, he will teach meditation and facilitate online Buddhist prayer programs planned for 2027. Program details and dates will be shared when they are confirmed.' })} className="w-fit text-sm font-semibold text-buddhist-burgundy underline decoration-amber-400 underline-offset-4 hover:text-amber-700">Read full bio</button>
              <button type="button" onClick={() => { setSelectedTeacher('Venerable Karma Gyatso Lopon La'); setBookingOpen(true); }} className="mt-auto inline-flex w-fit items-center justify-center gap-2 rounded-full bg-buddhist-burgundy px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-buddhist-burgundy-hover">Book a lecture <ArrowRight size={16} /></button>
            </div>
          </motion.article>

          <motion.article initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex flex-col overflow-hidden border-b border-stone-200 bg-transparent">
            <div className="aspect-[4/3] overflow-hidden bg-stone-100">
              <img decoding="async" src={gegyeYongyalRinpoche} alt="H.E. Gegye Yongyal Rinpoche" className="h-full w-full object-cover object-top" loading="lazy" />
            </div>
            <div className="flex flex-1 flex-col gap-3 p-5">
              <div className="space-y-1 text-center">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-buddhist-gold"><GraduationCap size={14} /> Teacher &amp; Spiritual Guide</span>
                <h3 className="font-serif text-xl font-bold text-buddhist-burgundy">H.E. Gegye Yongyal Rinpoche</h3>
              </div>
              <p className="text-sm leading-relaxed text-stone-600">Offers Buddhist spiritual guidance and traditional prayer services through Zero Point Meditation Center.</p>
              <button type="button" onClick={() => setSelectedBio({ name: 'H.E. Gegye Yongyal Rinpoche', image: gegyeYongyalRinpoche, biography: 'H.E. Gegye Yongyal Rinpoche offers Buddhist spiritual guidance and traditional prayer services through Zero Point Meditation Center. Learn more about his spiritual guidance and enquire about opportunities for Buddhist practice through the centre.' })} className="w-fit text-sm font-semibold text-buddhist-burgundy underline decoration-amber-400 underline-offset-4 hover:text-amber-700">Read full bio</button>
              <button type="button" onClick={() => { setSelectedTeacher('H.E. Gegye Yongyal Rinpoche'); setBookingOpen(true); }} className="mt-auto inline-flex w-fit items-center justify-center gap-2 rounded-full bg-buddhist-burgundy px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-buddhist-burgundy-hover">Book a lecture <ArrowRight size={16} /></button>
            </div>
          </motion.article>
          {[
            {
              name: 'Venerable Geshe Jamyang Thupten',
              image: jamyangThuptenPhoto,
              summary: 'A Tibetan monastic scholar from Sera Mey Monastery, with 25 years of Buddhist philosophical study and a Geshe Lharampa degree completed in 2024.',
              biography: 'Venerable Geshe Jamyang Thupten is a Tibetan monastic scholar from Sera Mey Monastery and is currently studying at Emory University. He has 25 years of experience studying Buddhist philosophy and tradition. In 2024, he completed the prestigious Geshe Lharampa degree, the highest academic distinction in traditional Buddhist studies in the Gelug tradition.'
            },
            {
              name: 'Venerable Tashi Dorjee',
              image: tashiDorjeePhoto,
              summary: 'A Tibetan monastic scholar from Tashi Lhunpo Monastery, exploring connections between Buddhist philosophy, science, compassion, and mental well-being.',
              biography: 'Venerable Tashi Dorjee is a Tibetan monastic scholar from Tashi Lhunpo Monastery. He has completed 18 years of extensive monastic study in Buddhist philosophy and is currently part of the eighth cohort of the Tenzin Gyatso Science Scholars at Emory University. Through his study of science, he seeks to integrate scientific knowledge with Buddhist philosophy to promote human values, scientific education, mental well-being, compassion, and ethical values in society.'
            },
            {
              name: 'Zoe Liang',
              image: zoeLiangPhoto,
              summary: 'Psychotherapist, advisor, and teacher at Zero Point Meditation Center.',
              biography: 'Zoe Liang is a psychotherapist who serves as an advisor and teacher at Zero Point Meditation Center.'
            },
            {
              name: 'Venerable Thupten Sherap',
              image: thuptenSherapPhoto,
              summary: 'A Tibetan Buddhist monk, researcher, and educator whose work connects traditional Buddhist philosophy, Tibetan culture, and modern science.',
              biography: 'Venerable Thupten Sherap is a Tibetan Buddhist monk from Drepung Loseling Monastery, a researcher, and an educator with extensive training in traditional Buddhist philosophy, equivalent to a master’s-level education. He has studied the Five Major Texts of Buddhist Philosophy and is currently pursuing his Geshe Lharampa degree, a doctoral-level qualification in the Geluk tradition, at Gelukpa University in India. He is also studying at Emory University as a member of the eighth cohort of the Tenzin Gyatso Science Scholar Program, exploring the intersection of Buddhist philosophy and modern science.',
              additional: 'Since 2019, Sherap has been involved in the International Tukdam Research Project, which investigates long-term meditation practitioners and the post-death meditative state known as Tukdam. His work also encompasses Tibetan language education, translation, editing, and teaching Buddhist philosophy and the relationship between Buddhism and science. Through his diverse experience, Sherap is committed to preserving Tibetan language and culture and fostering dialogue between Buddhist wisdom, scientific inquiry, and human compassion.'
            },
          ].map((teacher) => (
            <motion.article key={teacher.name} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex flex-col overflow-hidden border-b border-stone-200 bg-transparent">
              <div className="aspect-[4/3] overflow-hidden bg-stone-100">
                <img decoding="async" src={teacher.image} alt={teacher.name} className="h-full w-full object-cover object-top" loading="lazy" />
              </div>
              <div className="flex flex-1 flex-col gap-3 p-5">
                <div className="space-y-1 text-center">
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-buddhist-gold"><GraduationCap size={14} /> Teacher</span>
                  <h3 className="font-serif text-xl font-bold text-buddhist-burgundy">{teacher.name}</h3>
                </div>
                <p className="text-sm leading-relaxed text-stone-600">{teacher.summary}</p>
                <button type="button" onClick={() => setSelectedBio({ name: teacher.name, image: teacher.image, biography: [teacher.biography, teacher.additional].filter(Boolean).join('\n\n') })} className="w-fit text-sm font-semibold text-buddhist-burgundy underline decoration-amber-400 underline-offset-4 hover:text-amber-700">Read full bio</button>
                <button type="button" onClick={() => { setSelectedTeacher(teacher.name); setBookingOpen(true); }} className="mt-auto inline-flex w-fit items-center justify-center gap-2 rounded-full bg-buddhist-burgundy px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-buddhist-burgundy-hover">Book a lecture <ArrowRight size={16} /></button>
              </div>
            </motion.article>
          ))}
      </div>
      </section>

      <section id="advisors" aria-labelledby="advisor-list-heading" className="scroll-mt-28 space-y-6">
        <div className="border-b border-amber-200 pb-5">
          <h2 id="advisor-list-heading" className="font-serif text-2xl font-semibold text-buddhist-burgundy sm:text-3xl">Advisory Board</h2>
          <p className="mt-2 text-sm text-stone-600">Experienced individuals who offer guidance, perspective, and support for the center’s mission and activities.</p>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { name: 'Maya Karma Jinpa', image: mayaKarmaJinpaPhoto },
            { name: 'Shirley Huang', image: shirleyHuangPhoto },
            { name: 'Ugen Sherpa', image: ugenSherpaPhoto },
            { name: 'Gyan Bahadur Lama', image: gyanBahadurLamaPhoto },
          ].map((advisor) => (
            <article key={advisor.name} className="overflow-hidden border-b border-stone-200 bg-transparent">
              <div className="flex items-center justify-center overflow-hidden bg-stone-100">
                {advisor.image ? (
                  <img decoding="async" src={advisor.image} alt={advisor.name} loading="lazy" className="block h-auto max-h-[420px] w-full object-contain object-center" />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-buddhist-burgundy/70">
                    <Users size={36} strokeWidth={1.4} />
                    <span className="text-[10px] font-semibold uppercase tracking-wider">Photo coming soon</span>
                  </div>
                )}
              </div>
              <div className="px-1 py-5 text-left">
                <span className="text-xs font-bold uppercase tracking-widest text-buddhist-gold">{advisor.role || 'Advisor'}</span>
                <h3 className="mt-1 font-serif text-lg font-bold text-buddhist-burgundy">{advisor.name}</h3>
              </div>
            </article>
          ))}
        </div>
      </section>


      <section id="community" aria-labelledby="member-list-heading" className="scroll-mt-28 space-y-6">
        <div className="border-b border-amber-200 pb-5">
          <h2 id="member-list-heading" className="font-serif text-2xl font-semibold text-buddhist-burgundy sm:text-3xl">Members & Community</h2>
          <p className="mt-2 text-sm text-stone-600">Our community members contribute their time, encouragement, and participation to support the center’s activities.</p>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { name: 'Jessica' },
            { name: 'Dawa Dorje Sherpa' },
            { name: 'Tashi Lhamo', image: tashiLhamoPhoto },
            { name: 'JOSELYN.CHEN', image: joselynChenPhoto },
          ].map((member) => (
            <article key={member.name} className="overflow-hidden border-b border-stone-200 bg-transparent">
              <div className="flex min-h-44 items-center justify-center overflow-hidden bg-stone-100">
                {member.image ? (
                  <img decoding="async" src={member.image} alt={member.name} loading="lazy" className="block max-h-[420px] w-full object-contain object-center" />
                ) : (
                  <Users size={36} strokeWidth={1.4} className="text-buddhist-burgundy/70" />
                )}
              </div>
              <div className="px-1 py-5 text-left">
                <h3 className="font-serif text-lg font-bold text-buddhist-burgundy">{member.name}</h3>
                <span className="mt-1 block text-xs font-bold uppercase tracking-widest text-buddhist-gold">Member</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {selectedBio && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-950/70 p-4 sm:p-6" onClick={() => setSelectedBio(null)}>
          <section ref={bioDialogRef} role="dialog" aria-modal="true" aria-labelledby="teacher-bio-title" className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <button type="button" onClick={() => setSelectedBio(null)} aria-label="Close biography" className="absolute right-4 top-4 z-10 rounded-full bg-white/95 p-2 text-stone-700 shadow hover:bg-amber-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700">
              <X size={20} />
            </button>
            <div className="grid md:grid-cols-[minmax(220px,0.8fr)_1.2fr]">
              <div className="max-h-[320px] min-h-[240px] bg-stone-100 md:max-h-none md:min-h-[440px]">
                <img decoding="async" src={selectedBio.image} alt={selectedBio.name} className="h-full w-full object-cover object-top" />
              </div>
              <div className="space-y-4 p-6 sm:p-8">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-buddhist-gold"><GraduationCap size={15} /> Teacher biography</span>
                <h2 id="teacher-bio-title" className="pr-8 font-serif text-2xl font-semibold text-buddhist-burgundy sm:text-3xl">{selectedBio.name}</h2>
                <div className="space-y-4 text-sm leading-relaxed text-stone-600">
                  {selectedBio.biography.split('\n\n').map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                </div>
                <button type="button" onClick={() => setSelectedBio(null)} className="rounded-full border border-amber-200 px-5 py-2.5 text-sm font-semibold text-buddhist-burgundy transition hover:bg-amber-50">Close</button>
              </div>
            </div>
          </section>
        </div>
      )}

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        initialType="service"
        initialService="Meditation & Buddhist Practices"
        initialTeacher={selectedTeacher}
        fixedSelection
      />
    </div>
  );
}
