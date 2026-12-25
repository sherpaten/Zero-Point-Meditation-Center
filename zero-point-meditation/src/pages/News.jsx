import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import news1 from '../assets/News 1.webp';
import post3 from '../assets/Post 3.jpg';

const articles = [{
    id: 3, group: 'Current', title: 'Healing and Prayers for Nepal: Standing Together in Compassion',
    type: 'news', category: 'New News', date: 'August 2026',
    location: 'Global / Nepal', image: post3,
    description: 'With a deeply saddened heart, we offer our thoughts and prayers for Nepal and everyone impacted by this devastating natural disaster. May all those affected receive swift support, strength, and healing. Honoring lives lost, strength for families, safety and care, and a collective call to compassion through the blessings of the Three Jewels. Om Mani Padme Hum. 🙏🙏🙏'
  },
{
    id: 2, group: 'Poste&News', title: 'Manhattan Buddhist Prayer Gathering & Spiritual Class Partnership',
    type: 'news', category: 'News', date: 'January 13 (year to confirm)',
    location: 'Manhattan, New York', image: news1,
    description: 'Invited by the Amitabha Society of Philadelphia, Zero Point Meditation Center joined community prayers in Manhattan. H.E. Gegye Yongyal Rinpoche officially partnered with Mr. Shu Hong Liang of A&C Culture Center to offer free spiritual classes and meditation training to the public.'
  },];

export default function News() {
 return <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
 <Helmet><title>News &amp; Updates | Zero Point Meditation Center</title><meta name="description" content="Community news and updates from Zero Point Meditation Center."/><link rel="canonical" href="https://www.zeropointmeditationcenter.org/news"/></Helmet>
 <Link to="/events" className="text-sm font-semibold text-buddhist-burgundy">← Events &amp; programmes</Link>
 <h1 className="mt-5 font-serif text-4xl font-semibold text-buddhist-burgundy">News &amp; Updates</h1>
 <p className="mt-3 text-stone-600">Community news, spiritual activities and announcements from Zero Point Meditation Center.</p>
 <div className="mt-8 grid gap-6 md:grid-cols-2">{articles.map(article=><article key={article.id} className="overflow-hidden rounded-xl border border-stone-200 bg-white"><img src={article.image} alt="" loading="lazy" className="aspect-video w-full object-contain bg-buddhist-bg"/><div className="space-y-3 p-5"><p className="text-xs font-semibold text-buddhist-gold">{article.date} · {article.location}</p><h2 className="font-serif text-2xl font-semibold text-buddhist-burgundy">{article.title}</h2><p className="leading-relaxed text-stone-600">{article.description}</p></div></article>)}</div>
 </section>;
}
