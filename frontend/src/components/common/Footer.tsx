import React from 'react';
import { MapPin, UserCheck, Users } from '@/components/ui/google-material-icons';
import { STUDENT_COORDINATORS } from '../../config/contact';

interface FooterProps {
  setActiveTab: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ setActiveTab }) => {
  return (
    <footer className="bg-black text-neutral-300 pt-16 pb-8 border-t border-red-900/40 relative z-10">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        
        {/* 4-Column Clean Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 pb-12">
          
          {/* Col 1: Brand & Bio */}
          <div className="space-y-4">
            <div className="space-y-2">
              <img
                src="/images/agentathon-logo.png"
                alt="AI Agentathon Logo"
                className="h-9 w-auto object-contain"
              />
              <div>
                <h3 className="text-lg sm:text-xl font-bold tracking-wider text-white uppercase leading-none" style={{ fontFamily: '"Outfit", sans-serif' }}>
                  AI <span className="text-red-500">AGENTATHON</span>
                </h3>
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
                <button onClick={() => setActiveTab('home')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Hero
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('event-details')} className="hover:text-red-400 transition-colors cursor-pointer">
                  What is Agentathon
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('problems-section')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Problem Statements
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('rules')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Rules &amp; Regulations
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('process')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Hackathon Timeline
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('prizes')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Prize Pool
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('sponsors')} className="hover:text-red-400 transition-colors cursor-pointer">
                  Our Sponsors
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('faq')} className="hover:text-red-400 transition-colors cursor-pointer">
                  FAQ
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('contact')} className="hover:text-red-400 transition-colors cursor-pointer">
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
                <MapPin className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <a
                    href="https://sece.ac.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-red-400 hover:underline transition-colors font-semibold text-white block"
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
              <UserCheck className="w-4 h-4 text-red-500 shrink-0" />
              <span>Faculty Coordinators</span>
            </h4>
            <ol className="space-y-1.5 text-sm text-slate-300 font-medium">
              <li>Dr. G. Shobana, ASP / AI&amp;DS</li>
              <li>Mr. R. Divakar, AP / AI&amp;DS</li>
            </ol>
          </div>

          <div className="bg-slate-900/50 border border-slate-800/90 p-5 space-y-2.5">
            <h4 className="text-sm font-bold text-white flex items-center gap-2 uppercase tracking-wider">
              <Users className="w-4 h-4 text-red-500 shrink-0" />
              <span>Student Coordinators</span>
            </h4>
            <ul className="space-y-1.5 text-sm text-slate-300 font-medium">
              {STUDENT_COORDINATORS.map(({ name, phone }) => (
                <li key={phone} className="flex items-center justify-between gap-2 flex-wrap">
                  <span>{name}</span>
                  <a
                    href={`tel:${phone.replace(/\s/g, '')}`}
                    className="font-mono text-xs text-red-300 hover:text-white hover:underline transition-colors"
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
  );
};
