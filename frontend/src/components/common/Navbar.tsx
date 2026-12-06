import React, { useEffect, useState } from 'react';
import { LiquidNavbar, NimbusIcons, type LiquidNavItem } from '@/components/ui/liquid-glass-navbar';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

interface NavTabItem extends LiquidNavItem {
  tabId: string;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const { user, isAuthenticated } = useAuth();
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1220 : false,
  );

  useEffect(() => {
    const onResize = () => setIsCompact(window.innerWidth < 1220);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const leftItems: NavTabItem[] = [
    { tabId: 'home', label: 'Home', icon: NimbusIcons.home, fx: 'glow' },
    { tabId: 'event-details', label: 'About', icon: NimbusIcons.globe, fx: 'spin' },
    { tabId: 'problems-section', label: 'Problems', icon: NimbusIcons.drop, fx: 'drop' },
    { tabId: 'rules', label: 'Rules', icon: NimbusIcons.plane, fx: 'plane' },
    { tabId: 'process', label: 'Timeline', icon: NimbusIcons.globe, fx: 'wave' },
  ];

  const rightItems: NavTabItem[] = [
    { tabId: 'prizes', label: 'Prizes', icon: NimbusIcons.drop, fx: 'drop' },
    { tabId: 'sponsors', label: 'Sponsors', icon: NimbusIcons.globe, fx: 'spin' },
    { tabId: 'faq', label: 'FAQ', icon: NimbusIcons.drop, fx: 'wave' },
    { tabId: 'contact', label: 'Crew', icon: NimbusIcons.user, fx: 'pop' },
    { tabId: 'student-portal', label: 'Portal', icon: NimbusIcons.plane, fx: 'plane' },
    ...(isAuthenticated && user?.role === 'admin'
      ? [{ tabId: 'admin-portal', label: 'Admin', icon: NimbusIcons.user, fx: 'glow' as const }]
      : []),
  ];

  const leftActive = leftItems.findIndex((it) => it.tabId === activeTab);
  const rightActive = rightItems.findIndex((it) => it.tabId === activeTab);

  return (
    <div className="sg-navigation">
      <header className="sg-site-header">
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 py-2.5 sm:px-6">
          {/* Left Half Liquid Glass Navbar */}
          <div className="flex min-w-0 items-center justify-start">
            <LiquidNavbar
              tone="dark"
              compact={isCompact}
              active={leftActive >= 0 ? leftActive : -1}
              items={leftItems}
              onChange={(idx) => setActiveTab(leftItems[idx].tabId)}
            />
          </div>

          {/* Center AGENTATHON Logo */}
          <button
            type="button"
            className="sg-brand mx-2 flex shrink-0 items-center justify-center"
            onClick={() => setActiveTab('home')}
            aria-label="AI Agentathon home"
          >
            <img
              src="/images/agentathon-logo.png"
              alt="AI Agentathon"
              className="h-6 w-auto object-contain sm:h-8"
            />
          </button>

          {/* Right Half Liquid Glass Navbar */}
          <div className="flex min-w-0 items-center justify-end">
            <LiquidNavbar
              tone="dark"
              compact={isCompact}
              active={rightActive >= 0 ? rightActive : -1}
              items={rightItems}
              onChange={(idx) => setActiveTab(rightItems[idx].tabId)}
            />
          </div>
        </div>
      </header>
    </div>
  );
};

export default Navbar;
