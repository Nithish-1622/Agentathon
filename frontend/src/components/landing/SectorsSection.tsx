import React from 'react';
import { ArrowRight } from '@/components/ui/google-material-icons';
import { ScrollReveal } from '../common/ScrollReveal';
import { SpecialText } from '../ui/special-text';
import { CoverflowCarousel, type CoverflowSlide } from '../ui/coverflow-carousel';

interface SectorItem {
  id: string;
  name: string;
  description: string;
  image: string;
}

const SECTORS_DATA: SectorItem[] = [
  {
    id: 'agriculture',
    name: 'Agriculture',
    description: 'Smarter farming with data-driven insights.',
    image: '/sectors/vyugam-pix/agriculture.jpg',
  },
  {
    id: 'healthcare',
    name: 'Health Care',
    description: 'AI-powered diagnostics and personalized care.',
    image: '/sectors/vyugam-pix/healthcare.jpg',
  },
  {
    id: 'digital-trust',
    name: 'Digital Trust and Security',
    description: 'Protecting data, privacy, and digital services.',
    image: '/sectors/vyugam-pix/digital-trust-and-security.jpg',
  },
  {
    id: 'smart-automation',
    name: 'Smart Automation',
    description: 'Intelligent workflows that adapt and scale.',
    image: '/sectors/vyugam-pix/smart-automation.jpg',
  },
  {
    id: 'smart-education',
    name: 'Smart Education',
    description: 'Personalized learning for every learner.',
    image: '/sectors/vyugam-pix/smart-education.jpg',
  },
  {
    id: 'public-services',
    name: 'Public Services and Governance',
    description: 'Simpler, smarter services for every community.',
    image: '/sectors/vyugam-pix/public-services-and-governance.jpg',
  },
  {
    id: 'industry-5',
    name: 'Industry 5.0',
    description: 'Human-centered, sustainable smart manufacturing.',
    image: '/sectors/vyugam-pix/industry-5-0.jpg',
  },
  {
    id: 'robotics-drones',
    name: 'Robotics and Drones',
    description: 'Autonomous machines for real-world challenges.',
    image: '/sectors/vyugam-pix/robotics-and-drones.jpg',
  },
];

const SECTOR_SLIDES: CoverflowSlide[] = SECTORS_DATA.map((sector) => ({
  src: sector.image,
  alt: sector.name,
  title: sector.name,
  description: sector.description,
}));

interface SectorsSectionProps {
  setActiveTab: (tab: string) => void;
}

export const SectorsSection: React.FC<SectorsSectionProps> = ({ setActiveTab }) => {
  return (
    <section id="sectors" className="py-20 bg-gradient-to-b from-gold-100/50 via-gold-50/55 to-white/55 backdrop-blur-[2px] border-b border-gold-300/70 relative overflow-hidden select-none scroll-mt-20">
      
      {/* Background Ambience */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gold-400/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-gold-300/25 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <ScrollReveal direction="up" distance={20} duration={700} className="text-center max-w-3xl mx-auto space-y-3">
          <h2 className="inline-flex flex-wrap items-baseline justify-center gap-3 sm:gap-5 text-3xl sm:text-5xl font-black text-slate-900 tracking-tight font-sans">
            <span style={{ fontFamily: '"Momo Signature", cursive', fontWeight: 400 }}>Innovation</span>
            <SpecialText inView once speed={28} className="text-[#edc03a] font-extrabold tracking-wide">SECTORS</SpecialText>
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 font-sans max-w-xl mx-auto">
            Key technology domains curating real-world problem statements for VyugamAI 2027. Swipe or use arrow keys to browse sectors.
          </p>
        </ScrollReveal>
      </div>

      {/* 3D Coverflow Carousel Showcase */}
      <div className="relative w-full max-w-6xl mx-auto px-4">
        <CoverflowCarousel
          slides={SECTOR_SLIDES}
          cardWidth="clamp(185px, 52vw, 310px)"
          rotate={44}
          depth={0.6}
          perspective={3}
          falloff={0.56}
          fade={0.15}
          showCaption={true}
          showNavigation={true}
          showPagination={true}
          showCardOverlay={false}
          captionTitleStyle={{
            fontFamily: '"BBH Bogle", sans-serif',
            fontSize: '18px',
            fontWeight: 400,
            marginTop: '12px',
          }}
          cardClassName="rounded-[14px] border border-gold-200/70 shadow-2xl"
        />

        {/* CTA Button to Explore Track Problems */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={() => setActiveTab('problems')}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#c29715] hover:bg-[#9e7b11] text-white font-mono text-xs sm:text-sm font-black tracking-wider uppercase shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer rounded-none border border-gold-400/40"
          >
            <span>EXPLORE SECTORS</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

    </section>
  );
};

export default SectorsSection;
