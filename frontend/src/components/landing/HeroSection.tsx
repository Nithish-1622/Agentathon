import React from 'react';
import Elias from '@/components/ui/elias-author-hero';

export const HeroSection: React.FC = () => {
  return (
    <Elias
      showNav={false}
      brand={{ name: 'AGENTATHON', href: '#home' }}
      name={{ first: 'AI', last: 'AGENTATHON' }}
      portrait={{
        src: '/images/ultron-portrait.png',
        alt: 'AI Agentathon 2027',
        width: 538,
        height: 1024,
      }}
      intro={{
        roles: [],
        headline: [],
        description: '',
      }}
      books={[]}
      socialLinks={[]}
    />
  );
};

export default HeroSection;
