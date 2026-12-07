import React from 'react';
import { useAdminAuth } from './AdminAuthContext';
import { AdminSidebar, type AdminSection } from './AdminSidebar';

interface AdminLayoutProps {
  activeSection: AdminSection;
  onSelectSection: (section: AdminSection) => void;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  activeSection,
  onSelectSection,
  title,
  subtitle,
  actions,
  children,
}) => {
  const { admin, logout } = useAdminAuth();

  return (
    <div className="admin-professional-font flex min-h-screen flex-col bg-[#060a0e] text-white selection:bg-[#dcae26] selection:text-[#060a0e] lg:flex-row">
      <AdminSidebar
        activeSection={activeSection}
        adminName={admin?.fullName || 'Admin'}
        adminRole={admin?.role || 'ADMIN'}
        onSelectSection={onSelectSection}
        onLogout={() => {
          void logout();
        }}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-white/15 bg-[#080d14] px-5 py-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-heading text-2xl font-bold text-white">{title}</h1>
              {subtitle && <p className="mt-1 text-xs text-neutral-400 sm:text-sm">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
};
