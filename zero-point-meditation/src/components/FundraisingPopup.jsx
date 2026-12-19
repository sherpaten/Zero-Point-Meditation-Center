import React, { useEffect, useRef, useState } from 'react';
import { X, HeartHandshake, ArrowUpRight } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { fundraiser, isFundraiserActive } from '../lib/fundraiser.js';
import lampPhoto from '../assets/Merchandise/Butter lamp.jpg';

const dismissedKey = 'zpmc-newyear-2027-fundraiser-dismissed';

export default function FundraisingPopup() {
  const [visible, setVisible] = useState(false);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!isFundraiserActive()) return undefined;
    try {
      if (window.sessionStorage.getItem(dismissedKey) === '1') return undefined;
    } catch {
      // Session storage may be unavailable in privacy modes.
    }
    const timer = window.setTimeout(() => setVisible(true), 900);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!visible) return undefined;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') close();
      if (event.key === 'Tab') {
        const dialog = document.getElementById('zpmc-fundraiser-dialog');
        const controls = dialog?.querySelectorAll('a[href], button:not([disabled])');
        if (!controls?.length) return;
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [visible]);

  const close = () => {
    try { window.sessionStorage.setItem(dismissedKey, '1'); } catch { /* no storage */ }
    setVisible(false);
  };

  if (!visible) return null;
  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-stone-950/75 p-3 backdrop-blur-sm sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
      <div id="zpmc-fundraiser-dialog" role="dialog" aria-modal="true" aria-labelledby="zpmc-fundraiser-title" aria-describedby="zpmc-fundraiser-details" className="relative max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-3xl border border-amber-300 bg-[#fff8ec] shadow-2xl">
        <button ref={closeRef} type="button" onClick={close} aria-label="Close fundraiser announcement" className="absolute right-3 top-3 z-10 rounded-full bg-white/95 p-2 text-[#641a29] shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"><X size={21}/></button>
        <img src={lampPhoto} loading="eager" alt="Traditional butter lamp offering" className="h-32 w-full object-cover sm:h-40" />
        <div className="space-y-3 px-5 pb-6 pt-5 text-center sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9c7130]">Zero Point Meditation Center</p>
          <h2 id="zpmc-fundraiser-title" className="font-serif text-3xl font-bold leading-tight text-[#641a29] sm:text-4xl">{fundraiser.title}</h2>
          <p className="font-serif italic text-[#641a29]">{fundraiser.subtitle}</p>
          <p className="font-semibold text-[#641a29]">{fundraiser.eventDate} · {fundraiser.eventLocation}</p>
          <p id="zpmc-fundraiser-details" className="text-sm leading-relaxed text-stone-700">{fundraiser.description}</p>
          <p className="text-xs leading-relaxed text-stone-600">{fundraiser.donationUse}</p>
          <a href={fundraiser.url} target="_blank" rel="noopener noreferrer" className="mx-auto flex w-full items-center justify-center gap-2 rounded-xl bg-[#641a29] px-5 py-3.5 font-bold text-white shadow-md transition-colors hover:bg-[#872739] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#641a29]">
            <HeartHandshake size={19}/> Support the Fundraiser <ArrowUpRight size={17}/>
          </a>
          <div className="hidden items-center justify-center gap-4 pt-1 sm:flex">
            <QRCodeSVG value={fundraiser.url} size={100} level="M" includeMargin={true} bgColor="#ffffff" fgColor="#111111" title="Scan to open the ZPMC GoFundMe fundraiser"/>
            <p className="max-w-44 text-left text-xs text-stone-600">Scan with your phone, or select the button above to visit the GoFundMe campaign.</p>
          </div>
          <button type="button" onClick={close} className="rounded px-3 py-1 text-xs font-medium text-[#641a29] underline underline-offset-4 hover:text-[#872739]">Continue to website</button>
        </div>
      </div>
    </div>
  );
}
