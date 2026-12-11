import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createAuthController } from '../src/controllers/auth.controller.js';
import { createAdminController } from '../src/controllers/admin.controller.js';
import { createRequireAuth } from '../src/middleware/auth.middleware.js';
import { createRequireAdmin } from '../src/middleware/admin.middleware.js';
import { createCsrfProtection } from '../src/middleware/csrf.middleware.js';
import { createTeamService, createPaymentService, createAuditService } from '../src/services/team.service.js';
import { createEmailService } from '../src/services/email.service.js';

const TEAM_UUID = '31111111-1111-4111-8111-111111111101';
const TEAM_TWO_UUID = '31111111-1111-4111-8111-111111111102';
const ADMIN_UUID = '41111111-1111-4111-8111-111111111101';
const NON_ADMIN_UUID = '51111111-1111-4111-8111-111111111101';
const EMAIL_UUID = '61111111-1111-4111-8111-111111111101';

function buildTestAdminApp() {
  const state = {
    team: {
      id: TEAM_UUID,
      team_id: 'AG101',
      team_name: '=SUM(1+1) Team',
      team_lead_name: 'Aarav',
      team_lead_email: 'aarav@example.com',
      team_lead_phone: '9876543210',
      alternate_mobile_number: '9123456780',
      college_name: 'SECE',
      team_head_department: 'Artificial Intelligence and Data Science',
      team_size: 3,
      status: 'PENDING',
      payment_status: 'PENDING_VERIFICATION',
      rejection_reason: null,
      admin_notes: 'SECRET INTERNAL NOTE',
      created_at: new Date().toISOString(),
      team_members: [{ member_name: 'Priya', member_order: 1 }],
      project_submissions: {
        project_name: 'AgentX',
        project_summary: 'Summary',
        github_repo_url: 'https://github.com/a/b',
        demo_video_url: 'https://drive.google.com/file/d/1/view',
        live_demo_url: 'https://a.example.com',
        payment_screenshot_path: `${TEAM_UUID}/shot.png`,
        payment_screenshot_size: 1000,
        payment_screenshots: [
          {
            memberName: 'Aarav',
            isLead: true,
            memberOrder: 0,
            path: `${TEAM_UUID}/shot-0.png`,
            size: 1000,
          },
          {
            memberName: 'Priya',
            isLead: false,
            memberOrder: 1,
            path: `${TEAM_UUID}/shot-1.png`,
            size: 1200,
          },
        ],
        ppt_pdf_path: `${TEAM_UUID}/deck.pdf`,
        ppt_pdf_size: 2000,
        problem_statements: { title: 'AIASW1' },
      },
    },
    emails: [
      {
        id: EMAIL_UUID,
        team_id: TEAM_UUID,
        recipient_email: 'aarav@example.com',
        email_type: 'SUBMISSION_CONFIRMATION',
        subject: 'Agentathon – Submission Received | AG101',
        payload: {
          teamId: 'AG101',
          teamName: 'Team',
          teamLeadName: 'Aarav',
          projectName: 'AgentX',
        },
        status: 'FAILED',
        attempt_count: 3,
        last_error: 'SMTP timeout',
      },
    ],
    audits: [],
    adminProfiles: new Map([
      [ADMIN_UUID, { id: ADMIN_UUID, full_name: 'Chief Admin', role: 'SUPER_ADMIN', is_active: true }],
    ]),
  };

  const fakeAdminSupabase = {
    auth: {
      async getUser(token) {
        if (token === 'valid-admin-token') {
          return { data: { user: { id: ADMIN_UUID, email: 'admin@sece.ac.in' } }, error: null };
        }
        if (token === 'non-admin-token') {
          return { data: { user: { id: NON_ADMIN_UUID, email: 'student@sece.ac.in' } }, error: null };
        }
        return { data: { user: null }, error: { message: 'Invalid token' } };
      },
    },
    from(table) {
      return {
        select() {
          return this;
        },
        eq(_col, val) {
          this._eqVal = val;
          return this;
        },
        async maybeSingle() {
          if (table === 'admin_profiles') {
            return { data: state.adminProfiles.get(this._eqVal) || null, error: null };
          }
          return { data: null, error: null };
        },
      };
    },
  };

  const fakeAnonSupabase = {
    auth: {
      async signInWithPassword({ email, password }) {
        if (email === 'admin@sece.ac.in' && password === 'AdminPass123!') {
          return {
            data: {
              user: { id: ADMIN_UUID, email },
              session: { access_token: 'valid-admin-token', refresh_token: 'valid-refresh' },
            },
            error: null,
          };
        }
        return { data: { user: null, session: null }, error: { message: 'Invalid credentials' } };
      },
      async refreshSession({ refresh_token }) {
        if (refresh_token === 'valid-refresh') {
          return {
            data: {
              user: { id: ADMIN_UUID, email: 'admin@sece.ac.in' },
              session: { access_token: 'valid-admin-token', refresh_token: 'valid-refresh-2' },
            },
            error: null,
          };
        }
        return { data: { user: null, session: null }, error: { message: 'Expired' } };
      },
    },
  };

  const teamRepo = {
    async getDashboardStats() {
      return {
        totalRegisteredTeams: 1,
        totalParticipants: 3,
        pendingReview: state.team.status === 'PENDING' ? 1 : 0,
        approvedTeams: state.team.status === 'APPROVED' ? 1 : 0,
        rejectedTeams: state.team.status === 'REJECTED' ? 1 : 0,
        paymentsPendingVerification: state.team.payment_status === 'PENDING_VERIFICATION' ? 1 : 0,
        verifiedPayments: state.team.payment_status === 'VERIFIED' ? 1 : 0,
        invalidPayments: state.team.payment_status === 'INVALID' ? 1 : 0,
        failedEmailNotifications: state.emails.filter((e) => e.status === 'FAILED').length,
      };
    },
    async listTeams() {
      return {
        items: [{ id: state.team.id, teamId: state.team.team_id, teamName: state.team.team_name }],
        pagination: { page: 1, limit: 15, total: 1, totalPages: 1 },
      };
    },
    async listTeamsForExport() {
      return [state.team];
    },
    async getTeamDetailsById(id) {
      if (id !== TEAM_UUID) throw new Error('TEAM_NOT_FOUND: Missing');
      return {
        id: state.team.id,
        teamId: state.team.team_id,
        teamName: state.team.team_name,
        teamLeadName: state.team.team_lead_name,
        teamLeadEmail: state.team.team_lead_email,
        status: state.team.status,
        paymentStatus: state.team.payment_status,
        adminNotes: state.team.admin_notes,
        project: {
          projectName: state.team.project_submissions.project_name,
          paymentScreenshotPath: state.team.project_submissions.payment_screenshot_path,
          paymentScreenshots: state.team.project_submissions.payment_screenshots,
          pptPdfPath: state.team.project_submissions.ppt_pdf_path,
        },
      };
    },
    async findTeamsByIds(ids) {
      const catalog = [
        {
          id: state.team.id,
          teamId: state.team.team_id,
          teamName: state.team.team_name,
          teamLeadName: state.team.team_lead_name,
          teamLeadEmail: state.team.team_lead_email,
          status: state.team.status,
          projectName: state.team.project_submissions.project_name,
        },
        {
          id: TEAM_TWO_UUID,
          teamId: 'AG102',
          teamName: 'Second Team',
          teamLeadName: 'Meera',
          teamLeadEmail: 'meera@example.com',
          status: 'PENDING',
          projectName: 'VisionAgent',
        },
      ];
      return catalog.filter((t) => ids.includes(t.id));
    },
    async updatePaymentStatus({ newPaymentStatus, adminId }) {
      if (state.team.status !== 'PENDING') throw new Error('TERMINAL_STATUS_CONFLICT: Terminal');
      state.team.payment_status = newPaymentStatus;
      state.audits.push({ action: `PAYMENT_${newPaymentStatus}`, adminId });
      return state.team;
    },
    async approveTeam({ adminId }) {
      if (state.team.status !== 'PENDING') throw new Error('TERMINAL_STATUS_CONFLICT: Already decided');
      if (state.team.payment_status !== 'VERIFIED') {
        throw new Error('PAYMENT_NOT_VERIFIED: Payment must be verified before approval');
      }
      state.team.status = 'APPROVED';
      state.audits.push({ action: 'TEAM_APPROVED', adminId });
      state.emails.push({
        id: '71111111-1111-4111-8111-111111111101',
        team_id: TEAM_UUID,
        recipient_email: state.team.team_lead_email,
        email_type: 'TEAM_APPROVED',
        payload: {
          teamId: state.team.team_id,
          teamName: state.team.team_name,
          teamLeadName: state.team.team_lead_name,
          projectName: state.team.project_submissions.project_name,
        },
        status: 'QUEUED',
        attempt_count: 0,
      });
      return state.team;
    },
    async rejectTeam({ rejectionReason, adminId }) {
      if (state.team.status !== 'PENDING') throw new Error('TERMINAL_STATUS_CONFLICT: Already decided');
      state.team.status = 'REJECTED';
      state.team.rejection_reason = rejectionReason;
      state.audits.push({ action: 'TEAM_REJECTED', adminId });
      state.emails.push({
        id: '81111111-1111-4111-8111-111111111101',
        team_id: TEAM_UUID,
        recipient_email: state.team.team_lead_email,
        email_type: 'TEAM_REJECTED',
        payload: {
          teamId: state.team.team_id,
          teamName: state.team.team_name,
          teamLeadName: state.team.team_lead_name,
          projectName: state.team.project_submissions.project_name,
          rejectionReason,
        },
        status: 'QUEUED',
        attempt_count: 0,
      });
      return state.team;
    },
    async updateAdminNotes({ adminNotes }) {
      const prev = state.team.admin_notes;
      state.team.admin_notes = adminNotes;
      return { previousNotes: prev, updated: { id: TEAM_UUID, admin_notes: adminNotes } };
    },
  };

  const auditRepo = {
    async record(entry) {
      state.audits.push(entry);
      return entry;
    },
    async listAuditLogs() {
      return { items: state.audits, pagination: { page: 1, limit: 25, total: state.audits.length, totalPages: 1 } };
    },
  };

  const emailRepo = {
    async findById(id) {
      return state.emails.find((e) => e.id === id) || null;
    },
    async resetForManualRetry(id) {
      const e = state.emails.find((x) => x.id === id);
      e.status = 'QUEUED';
      e.attempt_count = 0;
      return e;
    },
    async listEmailLogs() {
      return { items: state.emails, pagination: { page: 1, limit: 20, total: state.emails.length, totalPages: 1 } };
    },
    async enqueueEmails(entries) {
      const inserted = entries.map((entry, idx) => ({
        id: `91111111-1111-4111-8111-11111111110${idx + 1}`,
        team_id: entry.teamId,
        recipient_email: entry.recipientEmail,
        email_type: entry.emailType,
        subject: entry.subject,
        payload: entry.payload,
        status: 'QUEUED',
        attempt_count: 0,
        idempotency_key: entry.idempotencyKey,
      }));
      state.emails.push(...inserted);
      return inserted;
    },
  };

  const storage = {
    async createSignedTeamFileUrls({ paymentScreenshots }) {
      const signedScreenshots = (paymentScreenshots || []).map((shot, idx) => ({
        memberName: shot.memberName,
        isLead: shot.isLead,
        memberOrder: shot.memberOrder,
        size: shot.size,
        url: `https://signed.example.com/shot-${idx}?token=short`,
      }));
      return {
        paymentScreenshotUrl: signedScreenshots[0]?.url || 'https://signed.example.com/shot?token=short',
        paymentScreenshots: signedScreenshots,
        pptPdfUrl: 'https://signed.example.com/deck?token=short',
        expiresInSeconds: 300,
      };
    },
  };

  const requireAuth = createRequireAuth({
    verifyToken: async (token) => (await fakeAdminSupabase.auth.getUser(token)).data.user,
  });
  const requireAdmin = createRequireAdmin({
    getAdminProfile: async (userId) => state.adminProfiles.get(userId) || null,
  });
  const csrfProtection = createCsrfProtection(['http://localhost:3000']);

  const app = createApp({
    requireAuth,
    requireAdmin,
    csrfProtection,
    authController: createAuthController({
      getAnonClient: () => fakeAnonSupabase,
      getAdminClient: () => fakeAdminSupabase,
      frontendUrl: 'http://localhost:3000',
    }),
    adminController: createAdminController({
      teams: createTeamService({ teamRepo, auditRepo, worker: { triggerImmediatePoll() {} } }),
      payments: createPaymentService({ teamRepo }),
      storage,
      emails: createEmailService({ emailRepo }),
      audits: createAuditService({ auditRepo }),
      worker: { triggerImmediatePoll() {} },
    }),
  });

  return { app, state };
}

describe('Admin auth, RBAC, CSRF, workflow, files, and CSV export', () => {
  it('enforces auth & active admin role and handles hidden /api/agentathon/admin redirect', async () => {
    const { app } = buildTestAdminApp();

    // Unauthenticated browser hit to hidden admin entry redirects to /admin/login
    const entryUnauth = await request(app)
      .get('/api/agentathon/admin')
      .set('Accept', 'text/html');
    expect(entryUnauth.status).toBe(302);
    expect(entryUnauth.headers.location).toBe('http://localhost:3000/admin/login');

    // Unauthenticated admin API call -> 401
    const unauthApi = await request(app).get('/api/agentathon/admin/dashboard');
    expect(unauthApi.status).toBe(401);

    // Non-admin authenticated user -> 403
    const nonAdminRes = await request(app)
      .get('/api/agentathon/admin/dashboard')
      .set('Authorization', 'Bearer non-admin-token');
    expect(nonAdminRes.status).toBe(403);

    // Unauthorized file access -> 401
    const fileUnauth = await request(app).get(`/api/agentathon/admin/teams/${TEAM_UUID}/files`);
    expect(fileUnauth.status).toBe(401);
  });

  it('logs in admin via cookies, enforces CSRF on state changes, and blocks approval until payment is verified', async () => {
    const { app, state } = buildTestAdminApp();
    const agent = request.agent(app);

    const badLogin = await agent
      .post('/api/agentathon/admin/login')
      .send({ email: 'admin@sece.ac.in', password: 'WrongPassword!' });
    expect(badLogin.status).toBe(401);

    const loginRes = await agent
      .post('/api/agentathon/admin/login')
      .send({ email: 'admin@sece.ac.in', password: 'AdminPass123!' });
    expect(loginRes.status).toBe(200);
    const csrfToken = loginRes.body.data.csrfToken;
    expect(csrfToken).toBeTruthy();

    // Authenticated browser hit to /api/agentathon/admin redirects to /admin/dashboard
    const entryAuth = await agent.get('/api/agentathon/admin').set('Accept', 'text/html');
    expect(entryAuth.status).toBe(302);
    expect(entryAuth.headers.location).toBe('http://localhost:3000/admin/dashboard');

    // Missing CSRF token on cookie-authenticated PATCH -> 403
    const missingCsrf = await agent.patch(`/api/agentathon/admin/teams/${TEAM_UUID}/approve`).send({});
    expect(missingCsrf.status).toBe(403);

    // Approval without verified payment -> 422
    const approveBeforeVerify = await agent
      .patch(`/api/agentathon/admin/teams/${TEAM_UUID}/approve`)
      .set('X-CSRF-Token', csrfToken)
      .send({});
    expect(approveBeforeVerify.status).toBe(422);

    // Verify payment -> 200
    const verifyRes = await agent
      .patch(`/api/agentathon/admin/teams/${TEAM_UUID}/payment/verify`)
      .set('X-CSRF-Token', csrfToken)
      .send({});
    expect(verifyRes.status).toBe(200);

    // Approve team -> 200 & queues email WITHOUT internal admin_notes
    const approveRes = await agent
      .patch(`/api/agentathon/admin/teams/${TEAM_UUID}/approve`)
      .set('X-CSRF-Token', csrfToken)
      .send({});
    expect(approveRes.status).toBe(200);
    const approvalEmail = state.emails.find((e) => e.email_type === 'TEAM_APPROVED');
    expect(JSON.stringify(approvalEmail.payload)).not.toContain('SECRET INTERNAL NOTE');

    // Repeated/conflicting rejection after terminal approval -> 409
    const conflictReject = await agent
      .patch(`/api/agentathon/admin/teams/${TEAM_UUID}/reject`)
      .set('X-CSRF-Token', csrfToken)
      .send({ rejectionReason: 'Trying to overwrite approved team' });
    expect(conflictReject.status).toBe(409);

    // Signed file URLs work for authenticated admin
    const filesRes = await agent.get(`/api/agentathon/admin/teams/${TEAM_UUID}/files`);
    expect(filesRes.status).toBe(200);
    expect(filesRes.body.data.paymentScreenshotUrl).toContain('https://signed.example.com/');
    expect(filesRes.body.data.paymentScreenshots).toHaveLength(2);
    expect(filesRes.body.data.paymentScreenshots[0].url).toContain('https://signed.example.com/shot-0');
    expect(filesRes.body.data.paymentScreenshots[1].memberName).toBe('Priya');

    // CSV Export escapes spreadsheet formulas
    const csvRes = await agent.get('/api/agentathon/admin/teams/export');
    expect(csvRes.status).toBe(200);
    expect(csvRes.text).toContain("'=SUM(1+1) Team");
    expect(csvRes.text).toContain('Team Head Department');
    expect(csvRes.text).toContain('Artificial Intelligence and Data Science');

    // Retry failed email
    const retryRes = await agent
      .post(`/api/agentathon/admin/emails/${EMAIL_UUID}/retry`)
      .set('X-CSRF-Token', csrfToken);
    expect(retryRes.status).toBe(200);
    expect(state.emails[0].status).toBe('QUEUED');

    // Logout clears session
    const logoutRes = await agent
      .post('/api/agentathon/admin/logout')
      .set('X-CSRF-Token', csrfToken);
    expect(logoutRes.status).toBe(200);
    const afterLogout = await agent.get('/api/agentathon/admin/me');
    expect(afterLogout.status).toBe(401);
  });

  it('rejects a pending team with reason and excludes internal admin notes from rejection email', async () => {
    const { app, state } = buildTestAdminApp();
    const res = await request(app)
      .patch(`/api/agentathon/admin/teams/${TEAM_UUID}/reject`)
      .set('Authorization', 'Bearer valid-admin-token')
      .send({ rejectionReason: 'Payment screenshot amount mismatch.' });

    expect(res.status).toBe(200);
    expect(state.team.status).toBe('REJECTED');
    const rejEmail = state.emails.find((e) => e.email_type === 'TEAM_REJECTED');
    expect(rejEmail.payload.rejectionReason).toBe('Payment screenshot amount mismatch.');
    expect(JSON.stringify(rejEmail.payload)).not.toContain('SECRET INTERNAL NOTE');
  });

  it('allows sending evaluation email only to approved teams and sends public announcements to selected teams', async () => {
    const { app, state } = buildTestAdminApp();

    // Pending team -> 422
    const pendingEvalRes = await request(app)
      .post(`/api/agentathon/admin/teams/${TEAM_UUID}/evaluation-email`)
      .set('Authorization', 'Bearer valid-admin-token')
      .send({
        subject: 'Evaluation Feedback',
        message: 'Great progress on your initial draft.',
      });
    expect(pendingEvalRes.status).toBe(422);

    // Approve team after verifying payment
    state.team.payment_status = 'VERIFIED';
    const approveRes = await request(app)
      .patch(`/api/agentathon/admin/teams/${TEAM_UUID}/approve`)
      .set('Authorization', 'Bearer valid-admin-token')
      .send({});
    expect(approveRes.status).toBe(200);

    // Approved team -> 200 and queues EVALUATION_FEEDBACK email
    const evalRes = await request(app)
      .post(`/api/agentathon/admin/teams/${TEAM_UUID}/evaluation-email`)
      .set('Authorization', 'Bearer valid-admin-token')
      .send({
        subject: 'Round 2 Jury Feedback | AG101',
        message: 'Your agent architecture looks solid.\nPlease prepare a live demo.',
      });
    expect(evalRes.status).toBe(200);
    expect(evalRes.body.data.recipientEmail).toBe('aarav@example.com');
    const evalEmail = state.emails.find((e) => e.email_type === 'EVALUATION_FEEDBACK');
    expect(evalEmail).toBeTruthy();
    expect(evalEmail.payload.subject).toBe('Round 2 Jury Feedback | AG101');
    expect(evalEmail.payload.message).toContain('live demo.');
    expect(state.audits.some((a) => a.action === 'EVALUATION_EMAIL_SENT')).toBe(true);

    // Empty teamIds for announcement -> 422
    const emptyAnnRes = await request(app)
      .post('/api/agentathon/admin/announcements/send')
      .set('Authorization', 'Bearer valid-admin-token')
      .send({
        subject: 'Venue Update',
        message: 'Report by 9:00 AM.',
        teamIds: [],
      });
    expect(emptyAnnRes.status).toBe(422);

    // Selected teams announcement -> 200 and queues PUBLIC_ANNOUNCEMENT for all ticked teams
    const annRes = await request(app)
      .post('/api/agentathon/admin/announcements/send')
      .set('Authorization', 'Bearer valid-admin-token')
      .send({
        subject: 'Schedule Update',
        message: 'Check-in opens at 8:30 AM at Collab Space.',
        teamIds: [TEAM_UUID, TEAM_TWO_UUID],
      });
    expect(annRes.status).toBe(200);
    expect(annRes.body.data.queuedCount).toBe(2);
    const annEmails = state.emails.filter((e) => e.email_type === 'PUBLIC_ANNOUNCEMENT');
    expect(annEmails).toHaveLength(2);
    expect(annEmails.map((e) => e.recipient_email).sort()).toEqual([
      'aarav@example.com',
      'meera@example.com',
    ]);
    expect(state.audits.some((a) => a.action === 'PUBLIC_ANNOUNCEMENT_SENT')).toBe(true);
  });
});
