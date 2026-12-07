import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Bell, BellOff, Menu, Moon, Sun, X } from 'lucide-react';
import './Navbar.css';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  showImportantBanner: boolean;
  onToggleImportantBanner: () => void;
  lightMode: boolean;
  onToggleTheme: () => void;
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
  showImportantBanner,
  onToggleImportantBanner,
  lightMode,
  onToggleTheme,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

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
              aria-label={showImportantBanner ? 'Hide important banner' : 'Show important banner'}
              aria-pressed={showImportantBanner}
              title={showImportantBanner ? 'Hide important banner' : 'Show important banner'}
              onClick={onToggleImportantBanner}
            >
              {showImportantBanner ? <BellOff aria-hidden="true" /> : <Bell aria-hidden="true" />}
              <span className="sg-nav-utility-label">
                {showImportantBanner ? 'Hide Important' : 'Show Important'}
              </span>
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
            <button
              type="button"
              className="sg-register-action"
              onClick={() => {
                setMenuOpen(false);
                navigate('/submission');
              }}
            >
              Register <ArrowUpRight aria-hidden="true" />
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
    </div>
  );
};

export default Navbar;
