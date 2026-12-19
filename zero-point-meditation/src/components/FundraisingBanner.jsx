import React from 'react';
import { ArrowUpRight, HeartHandshake } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { fundraiser, isFundraiserActive } from '../lib/fundraiser.js';
import lampPhoto from '../assets/Merchandise/Butter lamp.jpg';

export default function FundraisingBanner({ compact = false }) {
  if (!isFundraiserActive()) return null;
  return (
    <section aria-labelledby="fundraising-campaign-heading" className="mx-auto w-full max-w-6xl overflow-hidden rounded-3xl border border-[#d9b579] bg-[#fff8ec] shadow-md">
      <div className="grid items-center gap-0 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <img src={lampPhoto} alt="Traditional Buddhist butter lamps" loading="lazy" className={compact ? 'h-40 w-full object-cover md:h-full' : 'h-56 w-full object-cover md:h-full'} />
        <div className="space-y-3 p-5 sm:p-8">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#a4772d]"><HeartHandshake size={16}/> {fundraiser.eventDate} · Boudhanath Stupa</span>
          <h2 id="fundraising-campaign-heading" className="font-serif text-2xl font-bold text-[#641a29] sm:text-3xl">{fundraiser.title}</h2>
          <p className="font-serif italic text-[#641a29]">{fundraiser.subtitle}</p>
          <p className="text-sm leading-relaxed text-stone-700">{fundraiser.description}</p>
          <p className="text-xs leading-relaxed text-stone-600">{fundraiser.donationUse}</p>
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <a href={fundraiser.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#641a29] px-5 py-3 font-bold text-white hover:bg-[#872739] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#641a29]">Visit GoFundMe <ArrowUpRight size={17}/></a>
            <div className="hidden items-center gap-2 sm:flex"><QRCodeSVG value={fundraiser.url} size={72} level="M" includeMargin={true} bgColor="#ffffff" fgColor="#111111" title="GoFundMe donation QR code"/><span className="max-w-24 text-xs text-stone-600">Scan to learn more</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}
