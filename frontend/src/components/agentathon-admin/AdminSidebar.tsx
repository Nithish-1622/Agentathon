import React from 'react';
import {
  Award,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  ShieldAlert,
  Users,
} from 'lucide-react';

export type AdminSection =
  | 'overview'
  | 'submissions'
  | 'payments'
  | 'evaluation'
  | 'announcements'
  | 'emails'
  | 'audit';

interface AdminSidebarProps {
  activeSection: AdminSection;
  adminName: string;
  adminRole: string;
  onSelectSection: (section: AdminSection) => void;
  onLogout: () => void;
}

const NAV_ITEMS: Array<{ id: AdminSection; label: string; icon: React.ReactNode }> = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 'submissions', label: 'Team Submissions', icon: <Users className="h-4 w-4" /> },
  { id: 'payments', label: 'Payment Verification', icon: <CreditCard className="h-4 w-4" /> },
  { id: 'evaluation', label: 'Evaluation', icon: <Award className="h-4 w-4" /> },
  { id: 'announcements', label: 'Public Announcement', icon: <Megaphone className="h-4 w-4" /> },
  { id: 'emails', label: 'Email Logs', icon: <Mail className="h-4 w-4" /> },
  { id: 'audit', label: 'Audit Logs', icon: <ClipboardList className="h-4 w-4" /> },
];

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeSection,
  adminName,
  adminRole,
  onSelectSection,
  onLogout,
}) => {
  return (
    <aside className="flex w-full flex-col border-b border-white/15 bg-[#080d14] lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
      <div className="flex flex-col items-start gap-2 border-b border-white/10 px-5 py-5">
        <img
          src="/images/agentathon-gold-logo.png"
          alt="AI Agentathon"
          className="h-7 w-auto max-w-full object-contain"
        />
        <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-400">
          Admin Console
        </div>
      </div>

      <nav aria-label="Admin navigation" className="flex flex-wrap gap-1 p-3 lg:flex-col">
        {NAV_ITEMS.map((item) => {
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className={`flex items-center gap-3 border px-3.5 py-2.5 text-left text-xs font-bold uppercase tracking-wider transition-colors ${
                active
                  ? 'border-gold-500/70 bg-gold-500/15 text-white'
                  : 'border-transparent text-neutral-400 hover:border-white/15 hover:bg-white/[0.03] hover:text-white'
              }`}
            >
              <span className={active ? 'text-gold-400' : 'text-neutral-500'}>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-gold-500/50 bg-gold-500/15 text-gold-400">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-xs font-bold text-white">{adminName}</div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
              {adminRole}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 border border-white/15 bg-[#060a0e] px-3 py-2 text-xs font-bold uppercase tracking-wider text-neutral-300 transition-colors hover:border-gold-400 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};
