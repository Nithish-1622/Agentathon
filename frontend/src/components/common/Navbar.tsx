import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Menu, Moon, Sun, X } from 'lucide-react';
import { GlowDialog } from '../ui/glow-dialog';
import { ANNOUNCEMENTS, AnnouncementTicker } from './AnnouncementTicker';
import './Navbar.css';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  lightMode: boolean;
  onToggleTheme: () => void;
  onRegisterClick: () => void;
}

const NAV_ITEMS = [
  { label: 'Home', tabId: 'home' },
  { label: 'About', tabId: 'event-details' },
  { label: 'Tracks', tabId: 'problems-section' },
  { label: 'Timeline', tabId: 'process' },
  { label: 'Sponsors', tabId: 'sponsors' },
  { label: 'Crew', tabId: 'contact' },
  { label: 'Pass', tabId: 'pass' },
  { label: 'Events', tabId: 'rules' },
  { label: 'FAQ', tabId: 'faq' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  lightMode,
  onToggleTheme,
  onRegisterClick,
}) => {
  const [announcementsOpen, setAnnouncementsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const selectTab = (tabId: string) => {
    setActiveTab(tabId);
    setMenuOpen(false);
  };

  const renderLinks = (className: string) => (
    <nav aria-label="Main navigation" className={className}>
      {NAV_ITEMS.map((item) => (
        <button
          key={item.label}
          type="button"
          aria-current={activeTab === item.tabId ? 'page' : undefined}
          onClick={() => selectTab(item.tabId)}
          className="sg-main-nav-link"
        >
          {item.label}
        </button>
      ))}
    </nav>
  );

  return (
    <div className="sg-navigation">
      {announcementsOpen && (
        <GlowDialog title="Announcement" onClose={() => setAnnouncementsOpen(false)}>
          <ul className="announcement-list">
            {ANNOUNCEMENTS.map(({ text, emphasis }) => (
              <li key={text}>{text}{emphasis && <> <strong>{emphasis}</strong>.</>}</li>
            ))}
          </ul>
        </GlowDialog>
      )}
      <header className="sg-site-header">
        <div className="sg-nav-shell">
          <button
            type="button"
            className="sg-brand sg-nav-brand"
            onClick={() => selectTab('home')}
            aria-label="AI Agentathon home"
          >
            <img src="/images/agentathon-mark.svg" alt="" className="sg-nav-brand-mark" />
            <span className="sg-brand-name">
              AI <span>Agentathon</span>
            </span>
          </button>

          {renderLinks('sg-main-nav-links')}

          <div className="sg-nav-actions">
            <button
              type="button"
              className="sg-nav-utility-action"
              aria-label="Announcement"
              aria-haspopup="dialog"
              title="Announcement"
              onClick={() => setAnnouncementsOpen(true)}
            >
              <Bell aria-hidden="true" />
              <span className="sg-nav-utility-label">Announcement</span>
            </button>
            <button
              type="button"
              className="sg-nav-utility-action sg-theme-toggle"
              aria-label={lightMode ? 'Switch to dark mode' : 'Switch to light mode'}
              aria-pressed={lightMode}
              title={lightMode ? 'Switch to dark mode' : 'Switch to light mode'}
              onClick={onToggleTheme}
            >
              {lightMode ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
              <span className="sg-nav-utility-label">{lightMode ? 'Dark mode' : 'Light mode'}</span>
            </button>
            <Link
              className="sg-submission-action"
              to="/submission"
              onClick={() => setMenuOpen(false)}
            >
              SUBMISSION
            </Link>
            <button
              type="button"
              className="sg-register-action"
              aria-haspopup="dialog"
              onClick={() => {
                setMenuOpen(false);
                onRegisterClick();
              }}
            >
              REGISTER NOW
            </button>
            <button
              type="button"
              className="sg-mobile-menu-toggle"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>
        </div>
        {menuOpen && renderLinks('sg-mobile-nav-links')}
      </header>
      <AnnouncementTicker />
    </div>
  );
};

export default Navbar;
