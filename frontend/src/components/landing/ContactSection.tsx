import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CrewCarousel, type CrewCarouselItem } from '../ui/crew-carousel';
import ReadingMorphCard from '../ui/reading-morph-card';

const CREW_AVATAR = '/images/crew-avatar.png';

const CREW_MEMBERS: readonly { name: string; src: string }[] = [
  { name: 'Deepak', src: '/images/crew/deepak.jpg' },
  { name: 'Deepalakshmi S', src: '/images/crew/deepalakshmi.jpg' },
  { name: 'Jayanth', src: CREW_AVATAR },
  { name: 'Jayanth Pravin', src: CREW_AVATAR },
  { name: 'Kamalesh Kumar', src: '/images/crew/kamalesh.jpg' },
  { name: 'Kungumapriyaa M', src: CREW_AVATAR },
  { name: 'Nithish S', src: '/images/crew/nithish.jpg' },
  { name: 'Pavithran', src: '/images/crew/pavithran.jpg' },
  { name: 'Pramod', src: '/images/crew/pramod.jpg' },
  { name: 'Pranika', src: '/images/crew/pranika.jpg' },
  { name: 'Rahul', src: '/images/crew/rahul.jpg' },
  { name: 'Saadhana', src: '/images/crew/saadhana.jpg' },
  { name: 'Samyukta R', src: '/images/crew/samyukta.jpg' },
  { name: 'Shamil S J', src: '/images/crew/shamil.jpg' },
  { name: 'Vijai Roshan', src: '/images/crew/vijai-roshan.jpg' },
];

const CREW_REEL_ITEMS: CrewCarouselItem[] = CREW_MEMBERS.map((member) => ({
  src: member.src,
  alt: member.name,
  title: member.name,
}));

const CREW_CONTACTS = [
  {
    name: 'Deepak',
    email: 'deepak@sece.ac.in',
    contact: '+91 93611 37378',
    src: '/images/crew/deepak.jpg',
  },
  {
    name: 'Deepalakshmi S',
    contact: '+91 90435 69280',
    src: '/images/crew/deepalakshmi.jpg',
  },
  {
    name: 'Kamalesh Kumar',
    email: 'kamalesh@sece.ac.in',
    contact: '+91 63835 25774',
    src: '/images/crew/kamalesh.jpg',
  },
] as const;

export const ContactSection: React.FC = () => {
  return (
    <section
      id="contact"
      className="crew-section relative isolate scroll-mt-20 overflow-hidden border-t border-black/15 py-20 sm:py-24"
    >
      <div className="w-full px-5 sm:px-8">
        {/* Heading in Milker */}
        <h2
          className="crew-heading text-center text-[clamp(32px,5.2vw,68px)] uppercase leading-[0.94] tracking-tight"
          style={{ fontFamily: "'Milker', sans-serif", fontWeight: 400 }}
        >
          MEET OUR{' '}
          <span
            className="crew-heading-accent"
            style={{ fontFamily: "'Milker', sans-serif", fontWeight: 400 }}
          >
            CREW
          </span>
        </h2>
      </div>

      {/* Hall of Famer Crew Carousel */}
      <div className="mt-14 w-full sm:mt-16">
        <CrewCarousel items={CREW_REEL_ITEMS} speed={46} />
      </div>

      {/* For further communication + Email */}
      <div className="mx-auto mt-14 max-w-6xl px-5 sm:px-8" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        <p className="crew-comm-label text-lg font-bold uppercase tracking-[0.16em] sm:text-2xl">
          For further communication:
        </p>
        <a
          href="mailto:ai.agentathon@gmail.com"
          className="crew-email-link group mt-3 flex items-center justify-between gap-4 border-b pb-6 transition-colors"
        >
          <span
            className="truncate text-lg font-bold tracking-tight transition-opacity group-hover:opacity-80 sm:text-2xl"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            ai.agentathon@gmail.com
          </span>
          <ArrowUpRight className="h-6 w-6 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>

        {/* 3 Static ReadingMorphCard Contact Cards (no onHover effect) */}
        <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-3">
          {CREW_CONTACTS.map((person) => (
            <ReadingMorphCard
              key={person.name}
              width="100%"
              height="290px"
              title={person.name}
              author=""
              open={false}
              hideActionButton
              scenes={[{ src: person.src, alt: person.name }]}
              stats={[
                { value: person.contact, label: 'Contact' },
              ]}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
