import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import MembershipPrompt from '../components/MembershipPrompt.jsx';

export default function MembershipRegistration() {
  const navigate = useNavigate();

  return (
    <>
    <Helmet><title>Membership Registration | Zero Point Meditation Center</title><meta name="description" content="Explore membership options and join the Zero Point Meditation Center community."/><link rel="canonical" href="https://www.zeropointmeditationcenter.org/membership-registration"/>
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Zero Point Meditation Center" />
        <meta property="og:url" content="https://www.zeropointmeditationcenter.org/membership-registration" />
        <meta property="og:title" content="Membership Registration | Zero Point Meditation Center" />
        <meta property="og:description" content="Explore membership options and join the Zero Point Meditation Center community." />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Membership Registration | Zero Point Meditation Center" />
        <meta name="twitter:description" content="Explore membership options and join the Zero Point Meditation Center community." />
      </Helmet>
    <MembershipPrompt
      open
      source="navigation"
      onClose={() => navigate('/home')}
    />
    </>
  );
}
