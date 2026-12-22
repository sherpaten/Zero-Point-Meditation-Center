import React, { useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { monasteryCampaign } from '../lib/monasteryCampaign.js';
import logo from '../assets/LOGO.svg';

export default function FundraisingBanner({ compact = false }) {
  const [imageAvailable, setImageAvailable] = useState(true);
  return (
    <section aria-labelledby="fundraising-campaign-heading" className="mx-auto w-full max-w-6xl overflow-hidden rounded-2xl border border-[#d9b579] bg-[#fff8ec] shadow-sm">
      <div className="grid items-center md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <figure className="m-0 min-w-0 px-4 pt-4 md:p-6">
          <div className="flex aspect-[1024/491] w-full items-center justify-center overflow-hidden rounded-lg border border-amber-100 bg-[#f4ebda]">
            {imageAvailable ? (
              <img src={monasteryCampaign.image} alt="Architectural rendering of the proposed Gegye Yongyal Peace Land Monastery" width="1024" height="491" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setImageAvailable(false)} className="h-full w-full object-contain" />
            ) : (
              <img src={logo} alt="Zero Point Meditation Center" className="max-h-24 max-w-[70%] object-contain" />
            )}
          </div>
          {imageAvailable && <figcaption className="mt-2 text-xs leading-relaxed text-stone-500">{monasteryCampaign.imageCredit}</figcaption>}
        </figure>
        <div className={compact ? 'space-y-3 p-5 sm:p-6' : 'space-y-4 p-5 sm:p-8'}>
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#825922]"><MapPin size={15} aria-hidden="true"/> {monasteryCampaign.location}</p>
          <h2 id="fundraising-campaign-heading" className="font-serif text-2xl font-semibold leading-tight text-[#641a29] sm:text-3xl">{monasteryCampaign.title}</h2>
          <p className="font-serif text-base italic leading-snug text-[#641a29] sm:text-lg">{monasteryCampaign.subtitle}</p>
          <p className="text-sm leading-relaxed text-stone-700">{monasteryCampaign.description}</p>
          <a href={monasteryCampaign.donationPath} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#641a29] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#872739] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#641a29] sm:w-auto">Donate <ArrowRight size={17} aria-hidden="true"/></a>
        </div>
      </div>
    </section>
  );
}
