import React from 'react';
import { ArrowUpRight } from 'lucide-react';

const CREW_ALLOCATIONS = [
  { role: 'Website creators', members: ['Nithish S', 'Shamil', 'Vijai Roshan'] },
  { role: 'Project Evaluators', members: ['Rahul', 'Jayanth Pravin', 'Jayanth', 'Pramod'] },
  { role: 'Media and Promotion Committee', members: ['Rahul', 'Pramod'] },
  { role: 'Certification Committee', members: ['Saadhana', 'Pranika', 'Samyuktha'] },
  { role: 'MC', members: ['Kungumapriya'] },
  { role: 'Volunteers', members: ['Rahul', 'Jayanth Pravin', 'Jayanth', 'Pramod'] },
  { role: 'Participant communication committee', members: ['Deepak', 'Jeyanth II Year', 'Kamalesh kumar'] },
] as const;

export const ContactSection: React.FC = () => {
  return (
    <section
      id="contact"
      className="relative isolate scroll-mt-20 overflow-hidden border-t border-white/10 bg-[#060a0e] px-5 py-20 text-white sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-6xl">
        {/* Heading in BBH Bartle */}
        <h2
          className="text-left text-[clamp(32px,5.2vw,68px)] uppercase leading-[0.94] tracking-tight text-white"
          style={{ fontFamily: "'BBH Bartle', sans-serif", fontWeight: 400 }}
        >
          MEET OUR{' '}
          <span
            className="text-[#dcae26]"
            style={{ fontFamily: "'BBH Bartle', sans-serif", fontWeight: 400 }}
          >
            CREW
          </span>
        </h2>

        <div className="mt-10">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
            AI Agentathon work allocation
          </p>
          <div className="crew-marquee" aria-label="AI Agentathon crew roles and allocations">
            <div className="crew-marquee-track">
              {[0, 1].map((copy) => (
                <div key={copy} className="crew-marquee-group" aria-hidden={copy === 1}>
                  {CREW_ALLOCATIONS.map(({ role, members }) => (
                    <article key={role} className="crew-marquee-card">
                      <h3>{role}</h3>
                      <p>{members.join(' · ')}</p>
                    </article>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main 2-column layout */}
        <div className="mt-12 grid grid-cols-1 items-start gap-12 lg:grid-cols-[1.35fr_0.9fr] lg:gap-16">
          {/* Left column: Email, Shamil SJ's number, Visit & Follow */}
          <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
            {/* Email */}
            <a
              href="mailto:ai.agentathon@gmail.com"
              className="group flex items-center justify-between gap-4 border-b border-white/15 pb-6 transition-colors hover:border-gold-500/60"
            >
              <span
                className="truncate text-xl font-bold tracking-tight text-white transition-colors group-hover:text-gold-400 sm:text-3xl"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                ai.agentathon@gmail.com
              </span>
              <ArrowUpRight className="h-6 w-6 shrink-0 text-white/75 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-400" />
            </a>

            {/* Shamil SJ Phone Number */}
            <div className="border-b border-white/15 py-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-500">
                Shamil SJ
              </p>
              <a
                href="tel:+919345812183"
                className="mt-2 inline-block text-lg font-bold tracking-tight text-white transition-colors hover:text-gold-400 sm:text-xl"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                +91 93458 12183
              </a>
            </div>

            {/* Visit & Follow */}
            <div className="grid grid-cols-1 gap-8 pt-7 sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-500">
                  Visit
                </p>
                <div className="mt-3 space-y-1 text-sm leading-relaxed text-neutral-300">
                  <p>Dept. of AI &amp; DS — Collab Space</p>
                  <p>Sri Eshwar College of Engineering</p>
                  <p>Kinathukadavu, Coimbatore</p>
                  <p>Tamil Nadu, India — 641202</p>
                </div>
                <a
                  href="https://maps.google.com/?q=Sri+Eshwar+College+of+Engineering+Coimbatore"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-gold-400 transition-colors hover:text-white"
                >
                  Open in Maps <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-500">
                  Follow
                </p>
                <ul className="mt-3 space-y-2.5 text-sm font-medium text-neutral-200">
                  {[
                    { label: 'Instagram', href: 'https://instagram.com' },
                    { label: 'LinkedIn', href: 'https://linkedin.com' },
                    { label: 'X / Twitter', href: 'https://x.com' },
                    { label: 'GitHub', href: 'https://github.com' },
                  ].map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 transition-colors hover:text-gold-400"
                      >
                        <span>{item.label}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right column: Dark Register Card */}
          <div
            className="rounded-xl border border-white/15 bg-gradient-to-b from-[#14090c] to-[#0b0b0e] p-7 shadow-[0_24px_60px_rgba(0,0,0,0.65)] sm:p-8"
            style={{ fontFamily: "'DM Sans', sans-serif" }}
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold-500">
              Register
            </p>
            <h3
              className="mt-4 text-3xl font-black uppercase leading-[0.95] tracking-tight text-white sm:text-4xl"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Two Phases.
              <br />
              Two Tracks.
              <br />
              One Finale.
            </h3>

            <dl className="mt-7 divide-y divide-white/10 border-t border-white/10 text-sm">
              <div className="flex items-center justify-between py-3.5">
                <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-500">
                  Dates
                </dt>
                <dd className="font-semibold text-white">18 Dec – 28 Jan &apos;27</dd>
              </div>
              <div className="flex items-center justify-between py-3.5">
                <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-500">
                  Entry
                </dt>
                <dd className="font-semibold text-white">Free (Round 1)</dd>
              </div>
              <div className="flex items-center justify-between py-3.5">
                <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-500">
                  Venue
                </dt>
                <dd className="font-semibold text-white">Sri Eshwar College of Engineering, Coimbatore</dd>
              </div>
            </dl>

            <a
              href="#problems-section"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-md bg-[#dcae26] px-5 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-white shadow-[0_0_24px_rgba(220,174,38,0.4)] transition-colors hover:bg-gold-500"
            >
              <span>Register for Agentathon</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>

            <p className="mt-4 text-center text-xs text-neutral-500">
              Round 1 is free for 3–4 member teams. Questions? Write to us any time.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
