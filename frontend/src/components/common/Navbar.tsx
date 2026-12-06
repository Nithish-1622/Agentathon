import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import WovenGlassButton from '@/components/ui/woven-glass-button';
import { ArrowRight, Menu, X } from '@/components/ui/google-material-icons';
import { useAuth } from '../../context/AuthContext';
import { EVENT_START_TIME } from './CountdownTimer';
import { LiquidEffectAnimation } from '@/components/ui/liquid-effect-animation';
import LiquidText from '@/components/ui/liquid-text';
import { LiquidMenuEdge } from './LiquidMenuEdge';
import './Navbar.css';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

interface NavTab {
  id: string;
  label: string;
}

function getTimeLeft() {
  const remaining = Math.max(0, Math.floor((EVENT_START_TIME - Date.now()) / 1000));
  const days = Math.floor(remaining / 86400);
  const hours = Math.floor((remaining % 86400) / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const seconds = remaining % 60;

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    hasDays: days > 0,
  };
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const { user, isAuthenticated } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const [liquidLink, setLiquidLink] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [timeLeft, setTimeLeft] = useState(getTimeLeft);

  const navTabs: NavTab[] = [
    { id: 'home', label: 'Home' },
    { id: 'event-details', label: 'What is Agentathon' },
    { id: 'problems-section', label: 'Problem Statements' },
    { id: 'rules', label: 'Rules & Regulations' },
    { id: 'process', label: 'Hackathon Timeline' },
    { id: 'prizes', label: 'Prize Pool' },
    { id: 'sponsors', label: 'Our Sponsors' },
    { id: 'faq', label: 'FAQ' },
    { id: 'contact', label: 'Meet our Crew' },
    { id: 'student-portal', label: 'Team Portal' },
    ...(isAuthenticated && user?.role === 'admin'
      ? [{ id: 'admin-portal', label: 'Admin Panel' }]
      : []),
  ];

  useEffect(() => {
    const intervalId = window.setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (menuOpen || !menuVisible) return;
    const timeoutId = window.setTimeout(() => setMenuVisible(false), 750);
    return () => window.clearTimeout(timeoutId);
  }, [menuOpen, menuVisible]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const shapesContainer = root.querySelector<HTMLElement>('.sg-ambient-background-shapes');
    const menuItems = root.querySelectorAll<HTMLElement>('.sg-menu-list-item[data-shape]');
    if (!shapesContainer) return;

    const cleanups: Array<() => void> = [];

    menuItems.forEach((item) => {
      const shapeIndex = item.dataset.shape;
      const shape = shapesContainer.querySelector<SVGElement>(`.sg-bg-shape-${shapeIndex}`);
      if (!shape) return;

      const shapeElements = shape.querySelectorAll<SVGElement>('.sg-shape-element');
      const onEnter = () => {
        shapesContainer.querySelectorAll('.sg-bg-shape').forEach((element) => {
          element.classList.remove('active');
        });
        shape.classList.add('active');
        gsap.fromTo(
          shapeElements,
          { scale: 0.5, autoAlpha: 0, rotation: -10 },
          { scale: 1, autoAlpha: 1, rotation: 0, duration: 0.6, stagger: 0.08, ease: 'back.out(1.7)', overwrite: 'auto' },
        );
      };
      const onLeave = () => {
        gsap.to(shapeElements, {
          scale: 0.8,
          autoAlpha: 0,
          duration: 0.3,
          ease: 'power2.in',
          overwrite: 'auto',
          onComplete: () => shape.classList.remove('active'),
        });
      };

      item.addEventListener('mouseenter', onEnter);
      item.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        item.removeEventListener('mouseenter', onEnter);
        item.removeEventListener('mouseleave', onLeave);
      });
    });

    return () => {
      cleanups.forEach((cleanup) => cleanup());
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [menuOpen]);

  const toggleMenu = () => {
    if (!menuOpen) setMenuVisible(true);
    setMenuOpen((isOpen) => !isOpen);
  };

  const selectTab = (tab: NavTab) => {
    setMenuOpen(false);
    setActiveTab(tab.id);
  };

  return (
    <div ref={containerRef} className="sg-navigation">
      <header className="sg-site-header">
        <div className="sg-header-inner">
          <div className="sg-countdown" aria-label="Time until the event">
            {timeLeft.hasDays && <span>{timeLeft.days}d&nbsp;</span>}
            <span>{timeLeft.hours}</span>:<span>{timeLeft.minutes}</span>:<span>{timeLeft.seconds}</span>
            <span className="sg-countdown-label">TO EVENT</span>
          </div>

          <button
            type="button"
            className="sg-brand"
            onClick={() => {
              setMenuOpen(false);
              setActiveTab('home');
            }}
            aria-label="AI Agentathon home"
          >
            <img
              src="/images/agentathon-logo.png"
              alt="AI Agentathon"
              className="h-7 w-auto object-contain sm:h-8"
            />
          </button>

          <div className="sg-header-actions">
            <WovenGlassButton
              type="button"
              className={`sg-menu-toggle${menuOpen ? ' is-open' : ''}`}
              onClick={toggleMenu}
              aria-expanded={menuOpen}
              aria-controls="agentathon-navigation-menu"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              <span>{menuOpen ? 'Close' : 'Explore'}</span>
              {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </WovenGlassButton>
          </div>
        </div>
      </header>

      <div
        className="sg-nav-overlay-wrapper"
        data-nav={menuOpen ? 'open' : 'closed'}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <LiquidMenuEdge open={menuOpen} navigation={containerRef} />
        <button
          type="button"
          className="sg-menu-overlay"
          onClick={() => setMenuOpen(false)}
          tabIndex={menuOpen ? 0 : -1}
          aria-label="Close navigation menu"
        />
        {menuVisible && <LiquidEffectAnimation />}
        <nav id="agentathon-navigation-menu" className="sg-menu-content" aria-label="Main navigation">
          <div className="sg-menu-bg" aria-hidden="true">

            <div className="sg-ambient-background-shapes">
              <svg className="sg-bg-shape sg-bg-shape-1" viewBox="0 0 400 400" fill="none">
                <circle className="sg-shape-element" cx="80" cy="120" r="40" fill="rgba(220,38,38,.32)" />
                <circle className="sg-shape-element" cx="300" cy="80" r="60" fill="rgba(239,68,68,.24)" />
                <circle className="sg-shape-element" cx="200" cy="300" r="80" fill="rgba(255,255,255,.12)" />
              </svg>
              <svg className="sg-bg-shape sg-bg-shape-2" viewBox="0 0 400 400" fill="none">
                <path className="sg-shape-element" d="M0 200 Q100 100 200 200 T400 200" stroke="rgba(220,38,38,.3)" strokeWidth="60" />
                <path className="sg-shape-element" d="M0 280 Q100 180 200 280 T400 280" stroke="rgba(255,255,255,.14)" strokeWidth="40" />
              </svg>
              <svg className="sg-bg-shape sg-bg-shape-3" viewBox="0 0 400 400" fill="none">
                {Array.from({ length: 16 }, (_, index) => (
                  <circle
                    key={index}
                    className="sg-shape-element"
                    cx={50 + (index % 4) * 100}
                    cy={50 + Math.floor(index / 4) * 100}
                    r={index % 3 === 0 ? 11 : 7}
                    fill="rgba(220,38,38,.35)"
                  />
                ))}
              </svg>
              <svg className="sg-bg-shape sg-bg-shape-4" viewBox="0 0 400 400" fill="none">
                <path className="sg-shape-element" d="M100 100 Q150 50 200 100 Q250 150 200 200 Q150 250 100 200 Q50 150 100 100Z" fill="rgba(220,38,38,.28)" />
                <path className="sg-shape-element" d="M250 200 Q300 150 350 200 Q400 250 350 300 Q300 350 250 300 Q200 250 250 200Z" fill="rgba(255,255,255,.12)" />
              </svg>
              <svg className="sg-bg-shape sg-bg-shape-5" viewBox="0 0 400 400" fill="none">
                <line className="sg-shape-element" x1="0" y1="100" x2="300" y2="400" stroke="rgba(220,38,38,.3)" strokeWidth="30" />
                <line className="sg-shape-element" x1="100" y1="0" x2="400" y2="300" stroke="rgba(239,68,68,.24)" strokeWidth="25" />
                <line className="sg-shape-element" x1="200" y1="0" x2="400" y2="200" stroke="rgba(255,255,255,.14)" strokeWidth="20" />
              </svg>
            </div>
          </div>

          <div className="sg-menu-content-wrapper">
            <div className="sg-menu-heading" data-menu-fade>
              <span>AI AGENTATHON · 2027</span>
              <span>Navigate</span>
            </div>
            <ul className="sg-menu-list">
              {navTabs.map((tab, index) => (
                <li
                  key={tab.id}
                  className="sg-menu-list-item"
                  data-shape={(index % 5) + 1}
                >
                  <button
                    type="button"
                    className={`sg-nav-link${activeTab === tab.id ? ' is-active' : ''}`}
                    aria-label={tab.label}
                    onPointerEnter={() => setLiquidLink(tab.id)}
                    onPointerLeave={() => setLiquidLink(null)}
                    onFocus={() => setLiquidLink(tab.id)}
                    onBlur={() => setLiquidLink(null)}
                    onClick={() => selectTab(tab)}
                    tabIndex={menuOpen ? 0 : -1}
                    style={{ transitionDelay: menuOpen ? `${0.32 + index * 0.045}s` : '0s' }}
                  >
                    <span className="sg-nav-link-index">{String(index + 1).padStart(2, '0')}</span>
                    <span className="sg-nav-link-text"><LiquidText text={tab.label} interactive={menuOpen && liquidLink === tab.id}
                      color="#ef4444" highlight="#fff4e8" accentColor="#dc2626" fontFamily="'Space Grotesk', sans-serif" /></span>
                    <ArrowRight aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="sg-menu-footer" data-menu-fade>
              <span>Build Agents, Create Impact</span>
              <span>Explore the event <span aria-hidden="true">↗</span></span>
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
};

export default Navbar;
