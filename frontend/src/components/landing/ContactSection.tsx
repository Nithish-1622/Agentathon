import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { FilmReel, type ReelItem } from '../ui/film-reel';
import ReadingMorphCard from '../ui/reading-morph-card';

const CREW_PHOTOS = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1463453091185-61582044d556?auto=format&fit=crop&w=600&q=80',
] as const;

const CREW_NAMES = [
  'Nithish S',
  'Shamil S J',
  'Vijai Roshan',
  'Rahul',
  'Jayanth Pravin',
  'Jayanth',
  'Pramod',
  'Saadhana',
  'Pranika',
  'Samyukta R',
  'Kungumapriyaa M',
  'Deepak',
  'Jeyanth J',
  'Kamalesh Kumar',
] as const;

const CREW_REEL_ITEMS: ReelItem[] = CREW_NAMES.map((name, idx) => ({
  src: CREW_PHOTOS[idx % CREW_PHOTOS.length],
  alt: name,
  title: name,
}));

const CREW_CONTACTS = [
  {
    name: 'Deepak',
    email: 'deepak@sece.ac.in',
    contact: '+91 90000 00001',
    photo: CREW_PHOTOS[11],
  },
  {
    name: 'Jeyanth J',
    email: 'jeyanth.j@sece.ac.in',
    contact: '+91 90000 00002',
    photo: CREW_PHOTOS[12],
  },
  {
    name: 'Kamalesh Kumar',
    email: 'kamalesh@sece.ac.in',
    contact: '+91 90000 00003',
    photo: CREW_PHOTOS[13],
  },
] as const;

export const ContactSection: React.FC = () => {
  return (
    <section
      id="contact"
      className="crew-section relative isolate scroll-mt-20 overflow-hidden border-t border-black/15 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Heading in BBH Bartle */}
        <h2
          className="crew-heading text-left text-[clamp(32px,5.2vw,68px)] uppercase leading-[0.94] tracking-tight"
          style={{ fontFamily: "'BBH Bartle', sans-serif", fontWeight: 400 }}
        >
          MEET OUR{' '}
          <span
            className="crew-heading-accent"
            style={{ fontFamily: "'BBH Bartle', sans-serif", fontWeight: 400 }}
          >
            CREW
          </span>
        </h2>
      </div>

      {/* Automatic 35mm Film Reel Photo Carousel + Synchronous Fade Name */}
      <div className="mt-20 w-full sm:mt-24">
        <FilmReel items={CREW_REEL_ITEMS} drift={56} bend={1} showCounter={false} />
      </div>

      {/* For further communication + Email */}
      <div className="mx-auto mt-14 max-w-6xl px-5 sm:px-8" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        <p className="crew-comm-label text-[11px] font-bold uppercase tracking-[0.22em]">
          For further communication:
        </p>
        <a
          href="mailto:ai.agentathon@gmail.com"
          className="crew-email-link group mt-3 flex items-center justify-between gap-4 border-b pb-6 transition-colors"
        >
          <span
            className="truncate text-xl font-bold tracking-tight transition-opacity group-hover:opacity-80 sm:text-3xl"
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
              scenes={[{ src: person.photo, alt: person.name }]}
              stats={[
                { value: person.email, label: 'Email' },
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
