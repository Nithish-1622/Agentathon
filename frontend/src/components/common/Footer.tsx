import React from 'react';
import { MapPin, UserCheck, Users } from '@/components/ui/google-material-icons';
import { STUDENT_COORDINATORS } from '../../config/contact';

interface FooterProps {
  setActiveTab: (tab: string) => void;
}

const EXPLORE_LINKS = [
  { label: 'Hackathons', href: 'https://thiran.sece.ac.in/hackathons' },
  { label: 'Tech Fest', href: 'https://thiran.sece.ac.in/tech-fest' },
  { label: 'Spotlight Events', href: 'https://thiran.sece.ac.in/spotlight-events' },
  { label: 'Cultural Contests', href: 'https://thiran.sece.ac.in/cultural-contests' },
  { label: 'Sports', href: 'https://thiran.sece.ac.in/sports' },
  { label: 'Celebrity Shows', href: 'https://thiran.sece.ac.in/celebrity-shows' },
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
      <footer className="relative isolate overflow-hidden border-t border-gold-900/40 bg-[#060a0e] py-10 text-neutral-300 z-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(220,174,38,0.10),transparent_62%)]"
        />
        <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">

        {/* 4-Column Compact Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.2fr_1.15fr_0.95fr_0.9fr] gap-8 pb-7">

          {/* Col 1: Brand & Bio */}
          <div className="space-y-2.5">
            <div>
              <img
                src="/images/agentathon-gold-logo.png"
                alt="AI Agentathon Logo"
                className="h-8 w-auto object-contain"
              />
              <p className="text-[11px] text-neutral-400 font-medium mt-1">
                Department of AI &amp; DS &bull; Sri Eshwar College
              </p>
            </div>
            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed max-w-xs">
              Build original AI agents for real-world challenges in a single-round on-campus hackathon (₹400 per person registration).
            </p>
          </div>

          {/* Col 2: Quick Links (2 compact columns) */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-3">Quick Links</h4>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm text-neutral-300 font-medium">
              <li>
                <button onClick={() => setActiveTab('home')} className="text-left hover:text-gold-400 transition-colors cursor-pointer">
                  Hero
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('event-details')} className="text-left hover:text-gold-400 transition-colors cursor-pointer">
                  What is Agentathon
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('problems-section')} className="text-left hover:text-gold-400 transition-colors cursor-pointer">
                  Problem Statements
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('rules')} className="text-left hover:text-gold-400 transition-colors cursor-pointer">
                  Rules &amp; Regulations
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('process')} className="text-left hover:text-gold-400 transition-colors cursor-pointer">
                  Hackathon Timeline
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('prizes')} className="text-left hover:text-gold-400 transition-colors cursor-pointer">
                  Prize Pool
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('sponsors')} className="text-left hover:text-gold-400 transition-colors cursor-pointer">
                  Our Sponsors
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('faq')} className="text-left hover:text-gold-400 transition-colors cursor-pointer">
                  FAQ
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('contact')} className="text-left hover:text-gold-400 transition-colors cursor-pointer">
                  Meet our Crew
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Event Details */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-3">Event Details</h4>
            <ul className="space-y-1.5 text-sm text-slate-300 font-medium">
              <li>Final event: 28 January 2027</li>
              <li>Time: 9:00 AM–4:30 PM</li>
              <li>
                Venue:{' '}
                <a
                  href="https://www.google.com/maps/place/Sri+Eshwar+College+of+Engineering,+Coimbatore/@10.8279133,77.0579419,17z/data=!3m1!4b1!4m6!3m5!1s0x3ba84ee37569ae7f:0x3c5b1824b6e79192!8m2!3d10.827908!4d77.0605168!16s%2Fg%2F1tdyp6pq?entry=ttu&g_ep=EgoyMDI2MTIwMi4wIKXMDSoASAFQAw%3D%3D"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gold-300 hover:text-gold-200 hover:underline transition-colors"
                >
                  Collab Space, AI Block
                </a>
              </li>
              <li>Registration &amp; Ideation ends: 18 January 2027</li>
              <li>Format: Single-round finale</li>
            </ul>
          </div>

          {/* Col 4: Contact Hub */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-3">Contact Hub</h4>
            <div className="space-y-2 text-sm text-slate-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
                <div>
                  <a
                    href="https://sece.ac.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block hover:text-gold-400 hover:underline transition-colors font-semibold text-white"
                    title="Sri Eshwar College of Engineering Official Website"
                  >
                    Sri Eshwar College of Engineering
                  </a>
                  <a
                    href="https://www.google.com/maps/place/Sri+Eshwar+College+of+Engineering,+Coimbatore/@10.8279133,77.0579419,17z/data=!3m1!4b1!4m6!3m5!1s0x3ba84ee37569ae7f:0x3c5b1824b6e79192!8m2!3d10.827908!4d77.0605168!16s%2Fg%2F1tdyp6pq?entry=ttu&g_ep=EgoyMDI2MTIwMi4wIKXMDSoASAFQAw%3D%3D"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-xs text-gold-300 hover:text-gold-200 hover:underline transition-colors mt-0.5"
                  >
                    COIMBATORE - 641 202 (Google Maps)
                  </a>
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-3 text-xs font-medium text-neutral-300">
                    <a
                      href="https://www.instagram.com/srieshwar_cbe/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-gold-400 hover:underline transition-colors"
                    >
                      Instagram
                    </a>
                    <a
                      href="https://www.linkedin.com/school/srieshwar/posts/?feedView=all"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-gold-400 hover:underline transition-colors"
                    >
                      LinkedIn
                    </a>
                    <a
                      href="https://thiran.sece.ac.in/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-gold-400 hover:underline transition-colors"
                    >
                      Thiran 2027
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Organizing Committee */}
        <div className="py-4 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-900/50 border border-slate-800/90 px-4 py-3 space-y-1.5">
            <h4 className="text-xs font-bold text-white flex items-center gap-2 uppercase tracking-wider">
              <UserCheck className="w-4 h-4 text-gold-500 shrink-0" />
              <span>Faculty Coordinators</span>
            </h4>
            <ol className="flex flex-wrap gap-x-5 gap-y-1 text-xs sm:text-sm text-slate-300 font-medium">
              <li>Dr. G. Shobana, ASP / AI&amp;DS</li>
              <li>Mr. R. Divakar, AP / AI&amp;DS</li>
            </ol>
          </div>

          <div className="bg-slate-900/50 border border-slate-800/90 px-4 py-3 space-y-1.5">
            <h4 className="text-xs font-bold text-white flex items-center gap-2 uppercase tracking-wider">
              <Users className="w-4 h-4 text-gold-500 shrink-0" />
              <span>Student Coordinators</span>
            </h4>
            <ul className="flex flex-wrap gap-x-6 gap-y-1 text-xs sm:text-sm text-slate-300 font-medium">
              {STUDENT_COORDINATORS.map(({ name, phone }) => (
                <li key={phone} className="flex items-center gap-2">
                  <span>{name}</span>
                  <a
                    href={`tel:${phone.replace(/\s/g, '')}`}
                    className="font-mono text-xs text-gold-300 hover:text-white hover:underline transition-colors"
                  >
                    {phone}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-4 border-t border-slate-800/80 text-center text-xs text-slate-400 font-normal">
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
              <a
                href="https://thiran.sece.ac.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block"
                title="Thiran 2027 Official Website"
              >
                <img
                  src="/images/thiran-2027-logo.webp"
                  alt="Sri Eshwar Thiran 2027 — Confluence of Talents"
                  className="h-14 w-auto max-w-[190px] object-contain object-left mix-blend-screen"
                />
              </a>
              <p className="max-w-sm text-sm leading-6 text-neutral-400">
                An international-level inter-college techno-cultural-sports fest hosted by Sri Eshwar College of Engineering, Coimbatore, featuring three days of hackathons, workshops, contests and celebrity shows.
              </p>
              <p className="text-sm font-semibold text-white">
                Jan 28, 29 &amp; 30, 2027 <span className="text-gold-400">·</span> Coimbatore, Tamil Nadu
              </p>
            </div>

            <nav aria-label="Explore Thiran">
              <h4 className="mb-5 text-sm font-bold uppercase tracking-wider text-white">Explore</h4>
              <ul className="space-y-3 text-sm text-neutral-300">
                {EXPLORE_LINKS.map(({ label, href }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-11 min-w-11 items-center transition-colors hover:text-gold-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-400"
                    >
                      {label}
                    </a>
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
                href="https://maps.app.goo.gl/D6kpxKsRWvSc6cPr6"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center text-sm leading-6 text-neutral-300 transition-colors hover:text-gold-200"
              >
                Sri Eshwar College of Engineering Campus, Coimbatore, Tamil Nadu, India
              </a>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-5 text-center text-xs tracking-wide text-neutral-500 sm:flex-row">
            <span>
              THIRAN 2027 <span className="px-1 text-gold-500">·</span> CONFLUENCE OF TALENTS
            </span>
            <div className="flex flex-wrap items-center justify-center gap-5 text-neutral-400">
              <a href="https://www.instagram.com/srieshwar_cbe/" target="_blank" rel="noopener noreferrer" className="hover:text-gold-300 transition-colors">
                Instagram
              </a>
              <a href="https://www.linkedin.com/school/srieshwar/posts/" target="_blank" rel="noopener noreferrer" className="hover:text-gold-300 transition-colors">
                LinkedIn
              </a>
              <a href="https://www.youtube.com/@srieshwar" target="_blank" rel="noopener noreferrer" className="hover:text-gold-300 transition-colors">
                YouTube
              </a>
              <a href="https://x.com/srieshwar_cbe" target="_blank" rel="noopener noreferrer" className="hover:text-gold-300 transition-colors">
                X
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};
