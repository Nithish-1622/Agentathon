import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createPublicController } from '../src/controllers/public.controller.js';
import { createSubmissionController } from '../src/controllers/submission.controller.js';
import { createSubmissionService } from '../src/services/submission.service.js';
import { createConfigService } from '../src/services/config.service.js';
import { createTeamNameBloomService } from '../src/services/teamNameBloom.service.js';
import { normalizeTeamName } from '../src/utils/bloomFilter.js';

function pngBuffer(size = 128) {
  const buf = Buffer.alloc(size, 0x00);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(buf);
  return buf;
}

function pdfBuffer(size = 256) {
  const buf = Buffer.alloc(size, 0x20);
  Buffer.from('%PDF-1.7\n', 'ascii').copy(buf);
  return buf;
}

function buildTestSubmissionApp(overrides = {}) {
  const state = {
    seq: 100,
    teamsByEmail: new Map(),
    teamsByName: new Map(),
    teamsByIdempotency: new Map(),
    uploadedObjects: [],
    deletedObjects: [],
    event: {
      id: '11111111-1111-4111-8111-111111111111',
      name: 'AI Agentathon 2027',
      description: 'Agentathon',
      registration_fee: 400,
      currency: 'INR',
      payment_gateway_url: 'https://www.theticket9.com/',
      min_team_size: 3,
      max_team_size: 5,
      registration_deadline: '2027-01-11T23:59:59+05:30',
      is_registration_open: true,
      optional_fields: {},
      ...overrides.event,
    },
    problems: [
      {
        id: '21111111-1111-4111-8111-111111111101',
        event_id: '11111111-1111-4111-8111-111111111111',
        title: 'PS-01: ClaimX – The Autonomous Healthcare Claims Intelligence Network',
        description: 'Description',
        is_active: true,
        display_order: 1,
      },
    ],
  };

  const eventRepo = {
    async getActiveEvent() {
      return state.event;
    },
  };

  const problemRepo = {
    async listActive() {
      const counts = new Map();
      for (const team of state.teamsByName.values()) {
        if (team.problemStatementId) {
          counts.set(team.problemStatementId, (counts.get(team.problemStatementId) || 0) + 1);
        }
      }
      return state.problems.map((p) => ({
        ...p,
        registeredCount: counts.get(p.id) || 0,
      }));
    },
    async findActiveById(id, eventId) {
      return state.problems.find((p) => p.id === id && p.event_id === eventId && p.is_active) || null;
    },
  };

  const teamRepo = {
    async findByIdempotencyKey(key) {
      return state.teamsByIdempotency.get(key) || null;
    },
    async findByLeadEmail(eventId, email) {
      return state.teamsByEmail.get(`${eventId}:${email}`) || null;
    },
    async listTeamNames(eventId) {
      const prefix = `${eventId}:`;
      const names = [];
      for (const [key, rec] of state.teamsByName.entries()) {
        if (key.startsWith(prefix)) names.push(rec.teamName);
      }
      return names;
    },
    async findByTeamName(eventId, rawTeamName) {
      const rec = state.teamsByName.get(`${eventId}:${normalizeTeamName(rawTeamName)}`) || null;
      return rec ? { id: rec.id, team_id: rec.teamId, team_name: rec.teamName } : null;
    },
    async registerSubmissionTransactional(params) {
      if (overrides.failTransaction) {
        throw new Error('Simulated DB transaction failure');
      }
      const normName = normalizeTeamName(params.teamName);
      if (state.teamsByName.has(`${params.eventId}:${normName}`)) {
        const err = new Error('DUPLICATE_TEAM_NAME: Duplicate team name');
        throw err;
      }
      if (state.teamsByEmail.has(`${params.eventId}:${params.teamLeadEmail}`)) {
        const err = new Error('DUPLICATE_EMAIL: Duplicate lead email');
        throw err;
      }
      state.seq += 1;
      const publicId = `AG${state.seq}`;
      const record = {
        id: params.internalTeamUuid,
        teamId: publicId,
        status: 'PENDING',
        paymentStatus: 'PENDING_VERIFICATION',
        teamName: params.teamName,
        projectName: params.projectName,
        problemStatementId: params.problemStatementId,
        teamLeadEmail: params.teamLeadEmail,
        isIdempotentReplay: false,
      };
      state.teamsByEmail.set(`${params.eventId}:${params.teamLeadEmail}`, record);
      state.teamsByName.set(`${params.eventId}:${normName}`, record);
      state.teamsByIdempotency.set(params.idempotencyKey, record);
      return record;
    },
  };

  const storage = {
    async uploadSubmissionFiles({ teamUuid, screenshot, screenshots, pptPdf }) {
      const items =
        Array.isArray(screenshots) && screenshots.length > 0
          ? screenshots
          : screenshot
            ? [screenshot]
            : [];
      const uploadedShots = items.map((item, idx) => {
        const p = `${teamUuid}/shot-${idx}.png`;
        state.uploadedObjects.push(p);
        return {
          memberName: item.memberName || `Member ${idx + 1}`,
          isLead: Boolean(item.isLead),
          memberOrder: Number(item.memberOrder ?? idx),
          path: p,
          size: item.size || 128,
        };
      });
      const pdfPath = `${teamUuid}/deck-${pptPdf?.size || 256}.pdf`;
      state.uploadedObjects.push(pdfPath);
      return {
        paymentScreenshotPath: uploadedShots[0]?.path || '',
        paymentScreenshots: uploadedShots,
        pptPdfPath: pdfPath,
      };
    },
    async cleanupUploadedObjects(objects) {
      for (const o of objects) {
        state.deletedObjects.push(o.path);
      }
    },
  };

  const worker = { triggerImmediatePoll() {} };

  const configSvc = createConfigService({ eventRepo, problemRepo });
  const bloomSvc = createTeamNameBloomService({ eventRepo, teamRepo });
  const subSvc = createSubmissionService({
    eventRepo,
    problemRepo,
    teamRepo,
    storage,
    worker,
    teamNameBloom: bloomSvc,
  });

  const app = createApp({
    publicController: createPublicController({ service: configSvc, teamNameBloom: bloomSvc }),
    submissionController: createSubmissionController({ service: subSvc }),
  });

  return { app, state };
}

function attachValidSubmissionFields(req, overrides = {}) {
  const fields = {
    teamName: 'Neural Builders',
    teamLeadName: 'Aarav Kumar',
    teamLeadEmail: 'aarav@example.com',
    teamLeadPhone: '9876543210',
    alternateMobileNumber: '9123456780',
    collegeName: 'Sri Eshwar College of Engineering',
    teamHeadDepartment: 'Computer Science and Engineering',
    teamMembers: JSON.stringify(['Priya S', 'Karthik R']),
    problemStatementId: '21111111-1111-4111-8111-111111111101',
    projectName: 'AutoAgent',
    projectSummary: 'Autonomous agent platform that coordinates workflows cleanly.',
    githubRepoUrl: 'https://github.com/agentathon/autoagent',
    demoVideoUrl: 'https://drive.google.com/file/d/12345/view',
    liveDemoUrl: 'https://autoagent.example.com',
    idempotencyKey: 'idem-key-00001',
    ...overrides,
  };
  for (const [k, v] of Object.entries(fields)) {
    req.field(k, v);
  }
  return req;
}

function attachMemberScreenshots(req, count = 3) {
  for (let i = 0; i < count; i += 1) {
    req.attach('paymentScreenshots', pngBuffer(), {
      filename: `pay-${i + 1}.png`,
      contentType: 'image/png',
    });
  }
  return req;
}

describe('Submission API integration', () => {
  it('returns public event config and active problem statements', async () => {
    const { app } = buildTestSubmissionApp();
    const cfgRes = await request(app).get('/api/agentathon/config');
    expect(cfgRes.status).toBe(200);
    expect(cfgRes.body.data.registrationFee).toBe(400);

    const psRes = await request(app).get('/api/agentathon/problem-statements');
    expect(psRes.status).toBe(200);
    expect(psRes.body.data.problemStatements).toHaveLength(1);
    expect(psRes.body.data.problemStatements[0].registeredCount).toBe(0);
  });

  it('registers a team, generates AG101, enforces idempotency and duplicate email rejection', async () => {
    const { app } = buildTestSubmissionApp();

    // First valid submission (3 members -> 3 payment screenshots)
    const res1 = await attachMemberScreenshots(
      attachValidSubmissionFields(request(app).post('/api/agentathon/register')),
      3
    ).attach('projectPpt', pdfBuffer(), { filename: 'deck.pdf', contentType: 'application/pdf' });

    expect(res1.status).toBe(201);
    expect(res1.body.data.teamId).toBe('AG101');
    expect(res1.body.data.status).toBe('PENDING');
    expect(res1.body.data.paymentStatus).toBe('PENDING_VERIFICATION');

    const psAfterRes = await request(app).get('/api/agentathon/problem-statements');
    expect(psAfterRes.status).toBe(200);
    expect(psAfterRes.body.data.problemStatements[0].registeredCount).toBe(1);

    // Idempotent retry with same idempotencyKey
    const replayRes = await attachMemberScreenshots(
      attachValidSubmissionFields(request(app).post('/api/agentathon/register')),
      3
    ).attach('projectPpt', pdfBuffer(), { filename: 'deck.pdf', contentType: 'application/pdf' });

    expect(replayRes.status).toBe(200);
    expect(replayRes.body.data.teamId).toBe('AG101');

    // Duplicate email with a different idempotencyKey -> 409
    const dupEmailRes = await attachMemberScreenshots(
      attachValidSubmissionFields(request(app).post('/api/agentathon/register'), {
        idempotencyKey: 'idem-key-00002',
        teamLeadEmail: '  AARAV@example.com ',
      }),
      3
    ).attach('projectPpt', pdfBuffer(), { filename: 'deck.pdf', contentType: 'application/pdf' });

    expect(dupEmailRes.status).toBe(409);
  });

  it('generates sequential unique Team IDs under concurrent submissions', async () => {
    const { app } = buildTestSubmissionApp();

    const requests = Array.from({ length: 5 }, (_, i) =>
      attachMemberScreenshots(
        attachValidSubmissionFields(request(app).post('/api/agentathon/register'), {
          teamName: `Team ${i}`,
          teamLeadEmail: `lead${i}@example.com`,
          idempotencyKey: `concurrent-key-${i}-0001`,
        }),
        3
      ).attach('projectPpt', pdfBuffer(), { filename: 'deck.pdf', contentType: 'application/pdf' })
    );

    const responses = await Promise.all(requests);
    const teamIds = responses.map((r) => r.body.data.teamId);
    expect(new Set(teamIds).size).toBe(5);
    expect(teamIds.sort()).toEqual(['AG101', 'AG102', 'AG103', 'AG104', 'AG105']);
  });

  it('rejects invalid team size, inactive problem statement, and expired registration deadline', async () => {
    const { app } = buildTestSubmissionApp();

    // Team size 2 (only 1 additional member when min is 3)
    const sizeRes = await attachMemberScreenshots(
      attachValidSubmissionFields(request(app).post('/api/agentathon/register'), {
        teamMembers: JSON.stringify(['OnlyOneMember']),
        idempotencyKey: 'size-err-0001',
      }),
      2
    ).attach('projectPpt', pdfBuffer(), { filename: 'deck.pdf', contentType: 'application/pdf' });
    expect(sizeRes.status).toBe(422);

    // Fewer screenshots than teamSize (1 screenshot for 3 members) -> 422
    const fewShotsRes = await attachMemberScreenshots(
      attachValidSubmissionFields(request(app).post('/api/agentathon/register'), {
        idempotencyKey: 'few-shots-err-0001',
      }),
      1
    ).attach('projectPpt', pdfBuffer(), { filename: 'deck.pdf', contentType: 'application/pdf' });
    expect(fewShotsRes.status).toBe(422);

    // Invalid problem statement UUID
    const psRes = await attachMemberScreenshots(
      attachValidSubmissionFields(request(app).post('/api/agentathon/register'), {
        problemStatementId: '99999999-9999-4999-8999-999999999999',
        idempotencyKey: 'ps-err-0001',
      }),
      3
    ).attach('projectPpt', pdfBuffer(), { filename: 'deck.pdf', contentType: 'application/pdf' });
    expect(psRes.status).toBe(422);

    // Past deadline
    const { app: closedApp } = buildTestSubmissionApp({
      event: { registration_deadline: '2020-01-01T00:00:00Z' },
    });
    const closedRes = await attachMemberScreenshots(
      attachValidSubmissionFields(request(closedApp).post('/api/agentathon/register'), {
        idempotencyKey: 'closed-err-0001',
      }),
      3
    ).attach('projectPpt', pdfBuffer(), { filename: 'deck.pdf', contentType: 'application/pdf' });
    expect(closedRes.status).toBe(422);

    // Missing/short teamHeadDepartment
    const deptRes = await attachMemberScreenshots(
      attachValidSubmissionFields(request(app).post('/api/agentathon/register'), {
        teamHeadDepartment: ' ',
        idempotencyKey: 'dept-err-0001',
      }),
      3
    ).attach('projectPpt', pdfBuffer(), { filename: 'deck.pdf', contentType: 'application/pdf' });
    expect(deptRes.status).toBe(422);
  });

  it('allows solo participant (1 member) when min_team_size is 1 and rejects > max_team_size', async () => {
    const { app } = buildTestSubmissionApp({
      event: { min_team_size: 1, max_team_size: 4 },
    });

    const soloRes = await attachMemberScreenshots(
      attachValidSubmissionFields(request(app).post('/api/agentathon/register'), {
        teamMembers: JSON.stringify([]),
        teamLeadEmail: 'solo@example.com',
        idempotencyKey: 'solo-valid-0001',
      }),
      1
    ).attach('projectPpt', pdfBuffer(), { filename: 'deck.pdf', contentType: 'application/pdf' });
    expect(soloRes.status).toBe(201);
    expect(soloRes.body.data.teamId).toBe('AG101');

    const tooManyRes = await attachMemberScreenshots(
      attachValidSubmissionFields(request(app).post('/api/agentathon/register'), {
        teamMembers: JSON.stringify(['M2', 'M3', 'M4', 'M5']),
        teamLeadEmail: 'five@example.com',
        idempotencyKey: 'five-err-0001',
      }),
      5
    ).attach('projectPpt', pdfBuffer(), { filename: 'deck.pdf', contentType: 'application/pdf' });
    expect(tooManyRes.status).toBe(422);
  });

  it('cleans up uploaded private storage objects when the database transaction fails', async () => {
    const { app, state } = buildTestSubmissionApp({ failTransaction: true });
    const res = await attachMemberScreenshots(
      attachValidSubmissionFields(request(app).post('/api/agentathon/register')),
      3
    ).attach('projectPpt', pdfBuffer(), { filename: 'deck.pdf', contentType: 'application/pdf' });

    expect(res.status).toBe(500);
    expect(state.uploadedObjects).toHaveLength(4);
    expect(state.deletedObjects).toEqual(state.uploadedObjects);
  });

  it('allows empty demoVideoUrl as optional while rejecting non-Google-Drive demoVideoUrl', async () => {
    const { app } = buildTestSubmissionApp();

    const optionalRes = await attachMemberScreenshots(
      attachValidSubmissionFields(request(app).post('/api/agentathon/register'), {
        demoVideoUrl: '',
        teamLeadEmail: 'nodemo@example.com',
        idempotencyKey: 'optional-demo-0001',
      }),
      3
    ).attach('projectPpt', pdfBuffer(), { filename: 'deck.pdf', contentType: 'application/pdf' });
    expect(optionalRes.status).toBe(201);

    const invalidDemoRes = await attachMemberScreenshots(
      attachValidSubmissionFields(request(app).post('/api/agentathon/register'), {
        demoVideoUrl: 'https://youtube.com/watch?v=123',
        teamLeadEmail: 'baddemo@example.com',
        idempotencyKey: 'bad-demo-0001',
      }),
      3
    ).attach('projectPpt', pdfBuffer(), { filename: 'deck.pdf', contentType: 'application/pdf' });
    expect(invalidDemoRes.status).toBe(422);
  });

  it('prevents duplicate team names via Bloom filter check and submission endpoint (case/space insensitive)', async () => {
    const { app } = buildTestSubmissionApp();

    const firstRes = await attachMemberScreenshots(
      attachValidSubmissionFields(request(app).post('/api/agentathon/register'), {
        teamName: 'Cognitive Spark',
        teamLeadEmail: 'spark1@example.com',
        idempotencyKey: 'spark-key-0001',
      }),
      3
    ).attach('projectPpt', pdfBuffer(), { filename: 'deck.pdf', contentType: 'application/pdf' });
    expect(firstRes.status).toBe(201);

    // Public Bloom snapshot & availability endpoints
    const bloomRes = await request(app).get('/api/agentathon/team-name/bloom');
    expect(bloomRes.status).toBe(200);
    expect(bloomRes.body.data.bitsBase64).toBeTruthy();

    const takenCheck = await request(app).get('/api/agentathon/team-name/check?name=  cognitive   SPARK ');
    expect(takenCheck.status).toBe(200);
    expect(takenCheck.body.data.available).toBe(false);

    const freeCheck = await request(app).get('/api/agentathon/team-name/check?name=Brand+New+Agents');
    expect(freeCheck.status).toBe(200);
    expect(freeCheck.body.data.available).toBe(true);

    // Registering with same team name (different casing/spacing and email) -> 409
    const dupNameRes = await attachMemberScreenshots(
      attachValidSubmissionFields(request(app).post('/api/agentathon/register'), {
        teamName: '  cognitive   SPARK ',
        teamLeadEmail: 'spark2@example.com',
        idempotencyKey: 'spark-key-0002',
      }),
      3
    ).attach('projectPpt', pdfBuffer(), { filename: 'deck.pdf', contentType: 'application/pdf' });
    expect(dupNameRes.status).toBe(409);
    expect(dupNameRes.body.errors.some((e) => e.field === 'teamName')).toBe(true);
  });
});
