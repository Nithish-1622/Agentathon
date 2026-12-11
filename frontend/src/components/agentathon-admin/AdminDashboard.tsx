import React, { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  MailWarning,
  Users,
  XCircle,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { submissionService } from '../../services/submissionService';
import { extractApiError } from '../../services/apiClient';
import type {
  AuditLogItem,
  DashboardStats,
  PaginationMeta,
  ProblemStatementItem,
  TeamSummary,
} from '../../types/agentathon';
import { AdminLayout } from './AdminLayout';
import type { AdminSection } from './AdminSidebar';
import { StatisticsCard } from './StatisticsCard';
import { TeamFilters, type TeamFilterValues } from './TeamFilters';
import { TeamsTable } from './TeamsTable';
import { EmailLogs } from './EmailLogs';
import { EvaluationSection } from './EvaluationSection';
import { PublicAnnouncementSection } from './PublicAnnouncementSection';

export const AdminDashboard: React.FC = () => {
  const location = useLocation();
  const initialSection = (location.state as { section?: AdminSection } | null)?.section || 'overview';
  const [section, setSection] = useState<AdminSection>(initialSection);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const [problems, setProblems] = useState<ProblemStatementItem[]>([]);
  const [filters, setFilters] = useState<TeamFilterValues>({
    search: '',
    problemStatementId: '',
    status: '',
    paymentStatus: '',
    sortOrder: 'desc',
  });
  const [page, setPage] = useState(1);
  const [teams, setTeams] = useState<TeamSummary[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 1,
  });
  const [teamsLoading, setTeamsLoading] = useState(true);
  const [teamsError, setTeamsError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      const data = await adminService.getDashboardStats();
      setStats(data);
    } catch {
      // keep previous stats or null
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadTeams = useCallback(
    async (targetPage: number, activeFilters: TeamFilterValues) => {
      try {
        const effectivePaymentStatus =
          section === 'payments' && !activeFilters.paymentStatus
            ? 'PENDING_VERIFICATION'
            : activeFilters.paymentStatus;

        const res = await adminService.listTeams({
          page: targetPage,
          limit: 15,
          search: activeFilters.search || undefined,
          problemStatementId: activeFilters.problemStatementId || undefined,
          status: activeFilters.status || undefined,
          paymentStatus: effectivePaymentStatus || undefined,
          sortOrder: activeFilters.sortOrder,
        });
        setTeams(res.items);
        setPagination(res.pagination);
        setTeamsError(null);
      } catch (err) {
        setTeamsError(extractApiError(err).message);
      } finally {
        setTeamsLoading(false);
      }
    },
    [section]
  );

  const loadAuditLogs = useCallback(async () => {
    try {
      const res = await adminService.listAuditLogs({ page: 1, limit: 30 });
      setAuditLogs(res.items);
    } catch {
      // handled cleanly
    } finally {
      setAuditLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    adminService
      .getDashboardStats()
      .then((data) => {
        if (active) setStats(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setStatsLoading(false);
      });
    submissionService
      .getProblemStatements()
      .then((items) => {
        if (active) setProblems(items);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (section === 'overview' || section === 'submissions' || section === 'payments') {
      const handle = setTimeout(() => {
        setTeamsLoading(true);
        void loadTeams(page, filters);
      }, 150);
      return () => clearTimeout(handle);
    }
    if (section === 'audit') {
      const handle = setTimeout(() => {
        setAuditLoading(true);
        void loadAuditLogs();
      }, 0);
      return () => clearTimeout(handle);
    }
    return undefined;
  }, [section, page, filters, loadTeams, loadAuditLogs]);

  const handleFilterChange = (next: Partial<TeamFilterValues>) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, ...next }));
  };

  const handleRefresh = () => {
    void loadStats();
    void loadTeams(page, filters);
  };

  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      const blob = await adminService.exportTeamsCsv({
        search: filters.search || undefined,
        problemStatementId: filters.problemStatementId || undefined,
        status: filters.status || undefined,
        paymentStatus:
          section === 'payments' && !filters.paymentStatus
            ? 'PENDING_VERIFICATION'
            : filters.paymentStatus || undefined,
        sortOrder: filters.sortOrder,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `agentathon-teams-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setTeamsError(extractApiError(err).message);
    } finally {
      setIsExporting(false);
    }
  };

  const titles: Record<AdminSection, { title: string; subtitle: string }> = {
    overview: {
      title: 'Dashboard Overview',
      subtitle: 'Real-time registration metrics, payment verification status, and recent submissions.',
    },
    submissions: {
      title: 'Team Submissions',
      subtitle: 'Search, filter, export, and review all registered Agentathon teams.',
    },
    payments: {
      title: 'Payment Verification Queue',
      subtitle: 'Inspect uploaded payment screenshots and mark payments as Verified or Invalid.',
    },
    evaluation: {
      title: 'Team Evaluation & Feedback',
      subtitle: 'Select an approved team, compose evaluation remarks in the dialogue box, preview the mail template, and send directly to the team lead.',
    },
    announcements: {
      title: 'Public Announcement',
      subtitle: 'Broadcast a common announcement to all ticked team leads via email.',
    },
    emails: {
      title: 'Email Notification Logs',
      subtitle: 'Monitor queued, sent, and failed SMTP notifications with manual retry support.',
    },
    audit: {
      title: 'Administrative Audit Logs',
      subtitle: 'Immutable record of payment decisions, approvals, rejections, exports, and notes.',
    },
  };

  return (
    <AdminLayout
      activeSection={section}
      onSelectSection={(next) => {
        setPage(1);
        setSection(next);
      }}
      title={titles[section].title}
      subtitle={titles[section].subtitle}
    >
      {section === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatisticsCard
              label="Total Registered Teams"
              value={statsLoading && !stats ? 0 : stats?.totalRegisteredTeams ?? 0}
              icon={<Users className="h-4 w-4" />}
            />
            <StatisticsCard
              label="Total Participants"
              value={statsLoading && !stats ? 0 : stats?.totalParticipants ?? 0}
              icon={<Users className="h-4 w-4" />}
            />
            <StatisticsCard
              label="Pending Review"
              value={statsLoading && !stats ? 0 : stats?.pendingReview ?? 0}
              tone="amber"
              icon={<Clock className="h-4 w-4" />}
            />
            <StatisticsCard
              label="Approved Teams"
              value={statsLoading && !stats ? 0 : stats?.approvedTeams ?? 0}
              tone="emerald"
              icon={<CheckCircle2 className="h-4 w-4" />}
            />
            <StatisticsCard
              label="Rejected Teams"
              value={statsLoading && !stats ? 0 : stats?.rejectedTeams ?? 0}
              tone="red"
              icon={<XCircle className="h-4 w-4" />}
            />
            <StatisticsCard
              label="Payments Pending Verification"
              value={statsLoading && !stats ? 0 : stats?.paymentsPendingVerification ?? 0}
              tone="amber"
              icon={<CreditCard className="h-4 w-4" />}
            />
            <StatisticsCard
              label="Verified Payments"
              value={statsLoading && !stats ? 0 : stats?.verifiedPayments ?? 0}
              tone="emerald"
              icon={<CheckCircle2 className="h-4 w-4" />}
            />
            <StatisticsCard
              label="Invalid Payments"
              value={statsLoading && !stats ? 0 : stats?.invalidPayments ?? 0}
              tone="red"
              icon={<AlertCircle className="h-4 w-4" />}
            />
            <StatisticsCard
              label="Failed Email Notifications"
              value={statsLoading && !stats ? 0 : stats?.failedEmailNotifications ?? 0}
              tone="red"
              icon={<MailWarning className="h-4 w-4" />}
            />
          </div>

          <div className="space-y-4">
            <h2 className="font-heading text-lg font-bold text-white">Recent Team Submissions</h2>
            <TeamFilters
              values={filters}
              problemStatements={problems}
              isRefreshing={teamsLoading}
              isExporting={isExporting}
              onChange={handleFilterChange}
              onRefresh={handleRefresh}
              onExportCsv={handleExportCsv}
            />
            <TeamsTable
              teams={teams}
              pagination={pagination}
              loading={teamsLoading}
              error={teamsError}
              onPageChange={setPage}
              onRetry={handleRefresh}
            />
          </div>
        </div>
      )}

      {(section === 'submissions' || section === 'payments') && (
        <div className="space-y-4">
          <TeamFilters
            values={filters}
            problemStatements={problems}
            isRefreshing={teamsLoading}
            isExporting={isExporting}
            onChange={handleFilterChange}
            onRefresh={handleRefresh}
            onExportCsv={handleExportCsv}
          />
          <TeamsTable
            teams={teams}
            pagination={pagination}
            loading={teamsLoading}
            error={teamsError}
            onPageChange={setPage}
            onRetry={handleRefresh}
          />
        </div>
      )}

      {section === 'evaluation' && <EvaluationSection onEmailSent={loadStats} />}

      {section === 'announcements' && <PublicAnnouncementSection onAnnouncementSent={loadStats} />}

      {section === 'emails' && <EmailLogs onRetrySuccess={loadStats} />}

      {section === 'audit' && (
        <div className="overflow-x-auto border border-white/15 bg-[#0b1118]">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-white/15 bg-[#060a0e] text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Admin</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Team</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {auditLoading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-neutral-400">
                    Loading audit logs...
                  </td>
                </tr>
              ) : auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-neutral-400">
                    No audit records found.
                  </td>
                </tr>
              ) : (
                auditLogs.map((entry) => (
                  <tr key={entry.id} className="hover:bg-white/[0.03]">
                    <td className="px-4 py-3 whitespace-nowrap text-neutral-400">
                      {new Date(entry.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-medium text-white">{entry.adminName}</td>
                    <td className="px-4 py-3 font-bold text-gold-400">{entry.action}</td>
                    <td className="px-4 py-3 text-neutral-200">
                      {entry.teamId ? `${entry.teamId} (${entry.teamName})` : '—'}
                    </td>
                    <td className="max-w-[320px] truncate px-4 py-3 text-neutral-400">
                      {entry.newValue ? JSON.stringify(entry.newValue) : JSON.stringify(entry.metadata)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminDashboard;
