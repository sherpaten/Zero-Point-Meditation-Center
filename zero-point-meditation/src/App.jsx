import React, { useEffect, Suspense, lazy } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  Navigate,
} from 'react-router-dom';
import { Helmet, HelmetProvider } from 'react-helmet-async';

import AdminShell, { AdminOverview, adminRoutes } from './components/AdminShell.jsx';
import Footer from './components/Footer.jsx'; // Eager render prevents the footer from shifting after initial paint.

const MembershipPromotionPopup = lazy(() => import('./components/MembershipPromotionPopup.jsx'));
const Navbar = lazy(() => import('./components/Navbar.jsx'));
const FloatingAssistant = lazy(() => import('./components/FloatingAssistant.jsx'));

const Home = lazy(() => import('./pages/Home.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Teachings = lazy(() => import('./pages/Teachings.jsx'));
const News = lazy(() => import('./pages/News.jsx'));
const Events = lazy(() => import('./pages/Events.jsx'));
const EventRegistration = lazy(() => import('./pages/EventRegistration.jsx'));
const Merchandise = lazy(() => import('./pages/Merchandise.jsx'));
const MerchandisePolicy = lazy(() => import('./pages/MerchandisePolicy.jsx'));
const Contact = lazy(() => import('./pages/Contact.jsx'));
const Services = lazy(() => import('./pages/Services.jsx'));

const Checkout = lazy(() => import('./pages/Checkout.jsx'));
const Donation = lazy(() => import('./pages/Donation.jsx'));
const Membership = lazy(() => import('./pages/Membership.jsx'));
const MembershipRegistration = lazy(() => import('./pages/MembershipRegistration.jsx'));
const MembershipCheckin = lazy(() => import('./pages/MembershipCheckin.jsx'));
const MembershipAdmin = lazy(() => import('./pages/MembershipAdmin.jsx'));
const PaymentReceiptsAdmin = lazy(() => import('./pages/PaymentReceiptsAdmin.jsx'));
const DonationAdmin = lazy(() => import('./pages/DonationAdmin.jsx'));
const MerchandiseAdmin = lazy(() => import('./pages/MerchandiseAdmin.jsx'));
const MerchandisePayment = lazy(() => import('./pages/MerchandisePayment.jsx'));
const ParticipantAdmin = lazy(() => import('./pages/ParticipantAdmin.jsx'));
const AnalyticsAdmin = lazy(() => import('./pages/AnalyticsAdmin.jsx'));
const AttendanceAdmin = lazy(() => import('./pages/AttendanceAdmin.jsx'));
const PasswordRecovery = lazy(() => import('./pages/PasswordRecovery.jsx'));
const AdminLogin = lazy(() => import('./pages/AdminLogin.jsx'));

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function SiteLayout() {
  const { pathname } = useLocation();
  const isAdminLogin = pathname === '/admin-login' || pathname === '/password-recovery';
  const isAdminArea = adminRoutes.includes(pathname.replace(/\/$/, ''));
  const isPublicPage = !isAdminLogin && !isAdminArea;

  return (
    <div
      className={'relative z-10 flex min-h-screen flex-col justify-between bg-buddhist-bg font-sans text-buddhist-charcoal selection:bg-buddhist-gold-light selection:text-buddhist-burgundy'}
    >
      {(!isPublicPage || pathname === '/membership' || pathname === '/merchandise-payment' || pathname === '/checkout') && <Helmet><meta name="robots" content="noindex, nofollow" /></Helmet>}
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[150] focus:bg-white focus:p-3">Skip to main content</a>
      {pathname === '/home' && (
        <Suspense fallback={null}>
          <MembershipPromotionPopup />
        </Suspense>
      )}

      {isPublicPage && (
        <Suspense fallback={null}>
          <Navbar />
        </Suspense>
      )}

      {isAdminArea ? <div tabIndex={-1} id="main-content" className="grow"><AdminShell><PageRoutes /></AdminShell></div> : <main tabIndex={-1} id="main-content" className={isPublicPage ? 'grow zpmc-public' : 'grow'}><PageRoutes /></main>}
      {isPublicPage && <Footer />}
      {isPublicPage && <Suspense fallback={null}><FloatingAssistant /></Suspense>}
    </div>
  );
}

function PageRoutes() {
  return (
        <Suspense
          fallback={
            <div
              className="min-h-[50vh] flex items-center justify-center text-buddhist-burgundy"
              role="status"
            >
              Loading page…
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/donate" element={<Donation />} />
            <Route path="/membership" element={<Membership />} />
            <Route path="/membership-registration" element={<MembershipRegistration />} />
            <Route path="/membership-checkin" element={<MembershipCheckin />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/admin-dashboard" element={<AdminOverview />} />
            <Route path="/password-recovery" element={<PasswordRecovery />} />
            <Route path="/attendance-admin" element={<AttendanceAdmin />} />
            <Route path="/participant-admin" element={<ParticipantAdmin />} />
            <Route path="/analytics-admin" element={<AnalyticsAdmin />} />
            <Route path="/membership-admin" element={<MembershipAdmin />} />
            <Route path="/payment-receipts-admin" element={<PaymentReceiptsAdmin paymentType="membership" />} />
            <Route path="/donation-admin" element={<DonationAdmin />} />
            <Route path="/merchandise-admin" element={<MerchandiseAdmin />} />
            <Route path="/merchandise-payment-receipts" element={<PaymentReceiptsAdmin paymentType="merchandise" />} />
            <Route path="/merchandise-payment" element={<MerchandisePayment />} />
            <Route path="/our-people" element={<Teachings />} />
            <Route path="/teachers" element={<Navigate to="/our-people" replace />} />
            <Route path="/teachings" element={<Navigate to="/our-people" replace />} />
            <Route path="/events" element={<Events />} />
            <Route path="/news" element={<News />} />
            <Route path="/event-registration" element={<EventRegistration />} />
            <Route path="/merchandise" element={<Merchandise />} />
            <Route path="/merchandise-policy" element={<MerchandisePolicy />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>
        </Suspense>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <Router>
        <ScrollToTop />
        <SiteLayout />
      </Router>
    </HelmetProvider>
  );
}


