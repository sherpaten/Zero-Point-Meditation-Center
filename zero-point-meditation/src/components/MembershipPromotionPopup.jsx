import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Check, X } from 'lucide-react';
import logo from '../assets/LOGO.svg';

const dismissedKey = 'zpmc-membership-2027-promotion-dismissed';

export default function MembershipPromotionPopup() {
  const [visible, setVisible] = useState(false);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);

  const close = useCallback(() => {
    try { window.sessionStorage.setItem(dismissedKey, '1'); } catch { /* Storage is optional. */ }
    setVisible(false);
  }, []);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(dismissedKey) === '1') return undefined;
    } catch { /* The invitation remains available without session storage. */ }
    const timer = window.setTimeout(() => setVisible(true), 900);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!visible) return undefined;
    const previousFocus = document.activeElement;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
      if (event.key === 'Tab') {
        const controls = dialogRef.current?.querySelectorAll('a[href], button:not([disabled])');
        if (!controls?.length) return;
        const first = controls[0];
        const last = controls[controls.length - 1];
        const focusOutside = !dialogRef.current?.contains(document.activeElement);
        if (event.shiftKey && (document.activeElement === first || focusOutside)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || focusOutside)) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener('keydown', onKeyDown);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [visible, close]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-stone-950/70 p-3 backdrop-blur-sm sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="zpmc-membership-promo-title" aria-describedby="zpmc-membership-promo-description" className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#c4a260] bg-[#fffaf0] shadow-2xl">
        <button ref={closeRef} type="button" onClick={close} aria-label="Close membership invitation" className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-amber-200 bg-white text-[#641a29] hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#641a29]"><X size={20} /></button>

        <div className="border-t-4 border-[#641a29] px-5 pb-5 pt-5 sm:px-8 sm:pb-7">
          <header className="text-center">
            <img src={logo} alt="Zero Point Meditation Center" className="mx-auto h-16 w-auto max-w-[70%] object-contain sm:h-20" />
            <p className="mt-2 text-xs font-bold uppercase tracking-widest text-[#825922]">New-member offer</p>
            <h2 id="zpmc-membership-promo-title" className="mt-2 font-serif text-[1.75rem] font-semibold leading-tight text-[#641a29] sm:text-4xl">200+ Meditation Sessions</h2>
            <p id="zpmc-membership-promo-description" className="mt-2 text-sm leading-relaxed text-stone-600">Make space for peace, practice and connection. Join our worldwide meditation community.</p>
          </header>

          <div className="mt-4 rounded-xl bg-[#641a29] px-4 py-4 text-center text-white sm:py-5">
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <span className="font-serif text-5xl font-semibold leading-none sm:text-6xl">$25</span>
              <span className="text-left">
                <span className="block text-lg font-semibold">for 2 years</span>
                <span className="block text-xs text-amber-100">Pay for one year, receive two</span>
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            <div className="flex items-start gap-3 text-sm leading-snug text-stone-700">
              <CalendarDays size={18} className="mt-0.5 shrink-0 text-[#825922]" aria-hidden="true"/>
              <div><p className="font-semibold text-[#641a29]">Members’ weekly online classes from January 2027</p><p className="mt-1">Saturday: Nepali · Sunday: English</p><p className="mt-0.5 text-xs text-stone-600">6:30–7:15 AM Eastern Time</p></div>
            </div>
            <div className="flex items-start gap-3 text-sm leading-snug text-stone-700">
              <Check size={18} className="mt-0.5 shrink-0 text-[#825922]" aria-hidden="true"/>
              <p>Free English Learning Camp in 2027.</p>
            </div>
            <div className="flex items-start gap-3 text-sm leading-snug text-stone-700">
              <Check size={18} className="mt-0.5 shrink-0 text-[#825922]" aria-hidden="true"/>
              <p>A butter lamp offering in each new member’s name.</p>
            </div>
          </div>

          <Link to="/membership-registration" onClick={close} className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#641a29] px-4 py-3 text-center text-base font-bold text-white shadow-sm transition-colors hover:bg-[#872739] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#641a29]">
            Become a Member <ArrowRight size={18} aria-hidden="true"/>
          </Link>
          <button type="button" onClick={close} className="mx-auto mt-3 block rounded px-4 py-2 text-sm font-medium text-[#641a29] underline underline-offset-4 hover:text-[#872739]">Continue to website</button>
        </div>
      </section>
    </div>
  );
}
