import React from 'react';
import { MapPin, UserCheck, Users } from '@/components/ui/google-material-icons';
import { STUDENT_COORDINATORS } from '../../config/contact';

interface FooterProps {
  setActiveTab: (tab: string) => void;
}

const EXPLORE_LINKS = [
  'Hackathons',
  'Tech Fest',
  'Spotlight Events',
  'Cultural Contests',
  'Sports',
  'Celebrity Shows',
] as const;

const REGISTRATION_CONTACTS = [
  { name: 'Dr. P. Kalpana', detail: 'AP/IT', phone: '+91 96009 83981' },
  { name: 'Mr.U.Prakash', detail: 'AP/IT', phone: '+91 9942932159' },
] as const;

const ACCOMMODATION_CONTACTS = [
  { name: 'Boys', phone: '+91 7502931447' },
  { name: 'Girls', phone: '+91 9943028357' },
] as const;

const STALL_CONTACTS = [
  { name: 'Ms. Girija Selvaraj', phone: '+91 9994340054' },
  { name: 'Ms. S. Saranya Devi', phone: '+91 8531008587' },
] as const;

export const Footer: React.FC<FooterProps> = ({ setActiveTab }) => {
  return (
    <>
      <footer className="bg-[#060a0e] text-neutral-300 pt-16 pb-8 border-t border-gold-900/40 relative z-10">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        
        {/* 4-Column Clean Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 pb-12">
          
          {/* Col 1: Brand & Bio */}
          <div className="space-y-4">
            <div className="space-y-2">
              <img
                src="/images/agentathon-gold-logo.png"
                alt="AI Agentathon Logo"
                className="h-9 w-auto object-contain"
              />
              <div>
                <p className="text-[11px] text-neutral-400 font-medium mt-1">
                  Department of AI &amp; DS &bull; Sri Eshwar College
                </p>
              </div>
            </div>
            <p className="text-sm text-neutral-400 leading-relaxed max-w-sm">
              Build original AI agents for real-world challenges. Round 1 is free for all; Round 2 finalist registration is ₹400.
            </p>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4 className="text-base font-bold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-sm text-neutral-300 font-medium">
              <li>
                <button onClick={() => setActiveTab('home')} className="flex min-h-11 min-w-11 items-center text-left hover:text-gold-400 transition-colors cursor-pointer">
                  Hero
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('event-details')} className="flex min-h-11 min-w-11 items-center text-left hover:text-gold-400 transition-colors cursor-pointer">
                  What is Agentathon
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('problems-section')} className="flex min-h-11 min-w-11 items-center text-left hover:text-gold-400 transition-colors cursor-pointer">
                  Problem Statements
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('rules')} className="flex min-h-11 min-w-11 items-center text-left hover:text-gold-400 transition-colors cursor-pointer">
                  Rules &amp; Regulations
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('process')} className="flex min-h-11 min-w-11 items-center text-left hover:text-gold-400 transition-colors cursor-pointer">
                  Hackathon Timeline
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('prizes')} className="flex min-h-11 min-w-11 items-center text-left hover:text-gold-400 transition-colors cursor-pointer">
                  Prize Pool
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('sponsors')} className="flex min-h-11 min-w-11 items-center text-left hover:text-gold-400 transition-colors cursor-pointer">
                  Our Sponsors
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('faq')} className="flex min-h-11 min-w-11 items-center text-left hover:text-gold-400 transition-colors cursor-pointer">
                  FAQ
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('contact')} className="flex min-h-11 min-w-11 items-center text-left hover:text-gold-400 transition-colors cursor-pointer">
                  Meet our Crew
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Event Details */}
          <div>
            <h4 className="text-base font-bold text-white mb-4">Event Details</h4>
            <ul className="space-y-3 text-sm text-slate-300 font-medium">
              <li>Final event: 28 January 2027</li>
              <li>Time: 9:30 AM–5:00 PM</li>
              <li>Venue: Collab Space</li>
              <li>Round 1 deadline: 11 January 2027</li>
              <li>Round 2: 30 finalist teams</li>
            </ul>
          </div>

          {/* Col 4: Contact Hub */}
          <div>
            <h4 className="text-base font-bold text-white mb-4">Contact Hub</h4>
            <div className="space-y-3.5 text-sm text-slate-300">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
                <div>
                  <a
                    href="https://sece.ac.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center hover:text-gold-400 hover:underline transition-colors font-semibold text-white"
                    title="Sri Eshwar College of Engineering Official Website"
                  >
                    Sri Eshwar College of Engineering
                  </a>
                  <span className="text-xs text-slate-400">COIMBATORE - 641 202</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Organizing Committee */}
        <div className="py-8 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-900/50 border border-slate-800/90 p-5 space-y-2.5">
            <h4 className="text-sm font-bold text-white flex items-center gap-2 uppercase tracking-wider">
              <UserCheck className="w-4 h-4 text-gold-500 shrink-0" />
              <span>Faculty Coordinators</span>
            </h4>
            <ol className="space-y-1.5 text-sm text-slate-300 font-medium">
              <li>Dr. G. Shobana, ASP / AI&amp;DS</li>
              <li>Mr. R. Divakar, AP / AI&amp;DS</li>
            </ol>
          </div>

          <div className="bg-slate-900/50 border border-slate-800/90 p-5 space-y-2.5">
            <h4 className="text-sm font-bold text-white flex items-center gap-2 uppercase tracking-wider">
              <Users className="w-4 h-4 text-gold-500 shrink-0" />
              <span>Student Coordinators</span>
            </h4>
            <ul className="space-y-1.5 text-sm text-slate-300 font-medium">
              {STUDENT_COORDINATORS.map(({ name, phone }) => (
                <li key={phone} className="flex items-center justify-between gap-2 flex-wrap">
                  <span>{name}</span>
                  <a
                    href={`tel:${phone.replace(/\s/g, '')}`}
                    className="inline-flex min-h-11 items-center font-mono text-xs text-gold-300 hover:text-white hover:underline transition-colors"
                  >
                    {phone}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-8 border-t border-slate-800/80 text-center text-xs text-slate-400 font-normal">
          <p>
            &copy; 2027 AI AGENTATHON. All Rights Reserved.
          </p>
        </div>

        </div>
      </footer>

      <footer
        aria-label="Thiran 2027 event information"
        className="relative isolate overflow-hidden border-t border-gold-500/25 bg-[#060a0e] text-neutral-300"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(220,174,38,0.12),transparent_62%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/3 top-0 h-px w-1/3 bg-gradient-to-r from-transparent via-gold-300 to-transparent shadow-[0_0_16px_rgba(234,179,8,0.65)] motion-safe:animate-pulse"
        />

        <div className="relative mx-auto max-w-7xl px-6 py-12 sm:px-8 lg:px-12 lg:py-16">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.25fr_0.8fr_1.15fr_1.15fr] lg:gap-12">
            <div className="space-y-4">
              <img
                src="/images/thiran-2027-logo.png"
                alt="Sri Eshwar Thiran 2027 — Confluence of Talents"
                className="h-14 w-auto max-w-[190px] object-contain object-left mix-blend-screen"
              />
              <p className="max-w-sm text-sm leading-6 text-neutral-400">
                An international-level inter-college techno-cultural-sports fest hosted by Sri Eshwar College of Engineering, Coimbatore — three days of hackathons, workshops, contests and celebrity shows.
              </p>
              <p className="text-sm font-semibold text-white">
                Jan 28, 29 &amp; 30, 2027 <span className="text-gold-400">·</span> Coimbatore, Tamil Nadu
              </p>
            </div>

            <nav aria-label="Explore Thiran">
              <h4 className="mb-5 text-sm font-bold uppercase tracking-wider text-white">Explore</h4>
              <ul className="space-y-3 text-sm text-neutral-300">
                {EXPLORE_LINKS.map((label) => (
                  <li key={label}>
                    <button
                      type="button"
                      onClick={() => setActiveTab('event-details')}
                      className="flex min-h-11 min-w-11 items-center cursor-pointer transition-colors hover:text-gold-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-400"
                    >
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <h4 className="mb-5 text-sm font-bold uppercase tracking-wider text-white">Registration &amp; Stay</h4>
              <p className="mb-3 text-xs font-bold uppercase tracking-wide text-gold-400">Registration queries</p>
              <ul className="space-y-3">
                {REGISTRATION_CONTACTS.map(({ name, detail, phone }) => (
                  <li key={phone} className="text-sm">
                    <span className="block font-semibold text-white">{name}</span>
                    <a href={`tel:${phone.replace(/\D/g, '')}`} className="inline-flex min-h-11 items-center text-neutral-300 transition-colors hover:text-gold-200">
                      {detail} {phone}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mb-3 mt-6 text-xs font-bold uppercase tracking-wide text-gold-400">Accommodation assistance</p>
              <ul className="space-y-3">
                {ACCOMMODATION_CONTACTS.map(({ name, phone }) => (
                  <li key={name} className="text-sm">
                    <span className="block font-semibold text-white">{name}</span>
                    <a href={`tel:${phone.replace(/\D/g, '')}`} className="inline-flex min-h-11 items-center text-neutral-300 transition-colors hover:text-gold-200">
                      --- {phone}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="mb-5 text-sm font-bold uppercase tracking-wider text-white">Stalls &amp; Venue</h4>
              <p className="mb-3 text-xs font-bold uppercase tracking-wide text-gold-400">Stall related queries</p>
              <ul className="space-y-3">
                {STALL_CONTACTS.map(({ name, phone }) => (
                  <li key={phone} className="text-sm">
                    <span className="block font-semibold text-white">{name}</span>
                    <a href={`tel:${phone.replace(/\D/g, '')}`} className="inline-flex min-h-11 items-center text-neutral-300 transition-colors hover:text-gold-200">
                      Coordinator {phone}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mb-2 mt-6 text-xs font-bold uppercase tracking-wide text-gold-400">Venue</p>
              <a
                href="https://sece.ac.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center text-sm leading-6 text-neutral-300 transition-colors hover:text-gold-200"
              >
                Sri Eshwar College of Engineering Campus, Coimbatore, Tamil Nadu, India
              </a>
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-5 text-center text-xs tracking-wide text-neutral-500">
            THIRAN 2027 <span className="px-1 text-gold-500">·</span> CONFLUENCE OF TALENTS
          </div>
        </div>
      </footer>
    </>
  );
};
