import crypto from 'crypto';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import zlib from 'zlib';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const SEED_KEY_PREFIX = 'seed-test-batch:';
const SAMPLE_SCREENSHOT_PATHS = [
  'seed-test/sample-payment-1.png',
  'seed-test/sample-payment-2.png',
  'seed-test/sample-payment-3.png',
  'seed-test/sample-payment-4.png',
];
const SAMPLE_PDF_PATH = 'seed-test/sample-project-deck.pdf';

const COLLEGES = [
  'Sri Eshwar College of Engineering',
  'PSG College of Technology',
  'Coimbatore Institute of Technology',
  'Kumaraguru College of Technology',
  'Sri Krishna College of Engineering and Technology',
  'Amrita Vishwa Vidyapeetham',
  'NIT Tiruchirappalli',
  'Anna University CEG Campus',
  'Vellore Institute of Technology',
  'SSN College of Engineering',
];

const DEPARTMENTS = [
  'Artificial Intelligence and Data Science',
  'Computer Science and Engineering',
  'Information Technology',
  'Computer Science and Business Systems',
  'Electronics and Communication Engineering',
  'Artificial Intelligence and Machine Learning',
  'Cyber Security',
  'Robotics and Automation',
];

const FIRST_NAMES = [
  'Aarav', 'Aditi', 'Akash', 'Ananya', 'Arjun', 'Deepak', 'Divya', 'Gokul',
  'Harini', 'Karthik', 'Kavya', 'Keerthana', 'Madhav', 'Meera', 'Nandhini', 'Nikhil',
  'Pranav', 'Priya', 'Rahul', 'Rithika', 'Rohan', 'Sanjay', 'Shreya', 'Siddharth',
  'Sneha', 'Surya', 'Tanvi', 'Varun', 'Vidhya', 'Vikram',
];

const LAST_NAMES = [
  'Kumar', 'Subramanian', 'Natrajan', 'Ramesh', 'Krishnan', 'Venkatesh',
  'Balaji', 'Sundaram', 'Prakash', 'Rajesh', 'Srinivasan', 'Manikandan',
];

const TEAM_PREFIXES = [
  'Agentic', 'Neural', 'Autonomous', 'Quantum', 'Vanguard', 'Vertex', 'Cognitive',
  'Synapse', 'Vector', 'Cortex', 'Aether', 'Nexus', 'Pulse', 'Horizon', 'Apex',
];

const TEAM_SUFFIXES = [
  'Builders', 'Synthesizers', 'Orchestrators', 'Pioneers', 'Lab', 'Squad',
  'Collective', 'Systems', 'Forge', 'Dynamics',
];

const PROJECT_DOMAINS = [
  'Campus Resource Optimizer', 'Clinical Triage Agent', 'Supply Chain Planner',
  'FinOps Audit Assistant', 'Smart Grid Balancer', 'Code Review Copilot',
  'AgriYield Forecaster', 'Support Ticket Router', 'Placement Prep Coach',
  'Disaster Relief Coordinator',
];

function getCountArg() {
  const arg = process.argv.find((a) => a.startsWith('--count='));
  if (!arg) return 90;
  const parsed = Number.parseInt(arg.slice('--count='.length), 10);
  if (!Number.isFinite(parsed) || parsed < 1 || parsed > 500) {
    throw new Error('--count must be an integer between 1 and 500');
  }
  return parsed;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function createSolidPng(width, height, [r, g, b]) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = 1 + width * 3;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * stride;
    raw[rowStart] = 0; // filter none
    const isBorder = y < 6 || y >= height - 6;
    for (let x = 0; x < width; x += 1) {
      const px = rowStart + 1 + x * 3;
      const borderX = x < 6 || x >= width - 6;
      if (isBorder || borderX) {
        raw[px] = 220;
        raw[px + 1] = 174;
        raw[px + 2] = 38;
      } else {
        raw[px] = r;
        raw[px + 1] = g;
        raw[px + 2] = b;
      }
    }
  }

  const idatData = zlib.deflateSync(raw);
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idatData),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function createValidPdfBuffer() {
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    '4 0 obj\n<< /Length 73 >>\nstream\nBT /F1 18 Tf 72 700 Td (AI Agentathon 2027 - Test Project Deck) Tj ET\nendstream\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'ascii'));
    pdf += obj;
  }
  const xrefPos = Buffer.byteLength(pdf, 'ascii');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  return Buffer.from(pdf, 'ascii');
}

async function ensureSampleFilesUploaded(supabase) {
  const palette = [
    [16, 26, 40],
    [22, 34, 24],
    [36, 24, 14],
    [20, 20, 38],
  ];

  const shotSizes = [];
  for (let idx = 0; idx < SAMPLE_SCREENSHOT_PATHS.length; idx += 1) {
    const buf = createSolidPng(320, 180, palette[idx]);
    shotSizes.push(buf.length);
    const { error } = await supabase.storage
      .from('payment-screenshots')
      .upload(SAMPLE_SCREENSHOT_PATHS[idx], buf, {
        contentType: 'image/png',
        upsert: true,
      });
    if (error) {
      throw new Error(`Failed to upload ${SAMPLE_SCREENSHOT_PATHS[idx]}: ${error.message}`);
    }
  }

  const pdfBuf = createValidPdfBuffer();
  const { error: pdfErr } = await supabase.storage
    .from('project-presentations')
    .upload(SAMPLE_PDF_PATH, pdfBuf, {
      contentType: 'application/pdf',
      upsert: true,
    });
  if (pdfErr) {
    throw new Error(`Failed to upload ${SAMPLE_PDF_PATH}: ${pdfErr.message}`);
  }

  return { shotSizes, pdfSize: pdfBuf.length };
}

function buildSeedRecord(idx, runId, event, problems, assets) {
  const zeroIdx = idx - 1;
  const minSize = Math.max(1, event.min_team_size || 1);
  const maxSize = Math.max(minSize, event.max_team_size || 4);
  const desiredSize = minSize + (zeroIdx % (maxSize - minSize + 1));

  const first = FIRST_NAMES[zeroIdx % FIRST_NAMES.length];
  const last = LAST_NAMES[(zeroIdx * 3) % LAST_NAMES.length];
  const teamLeadName = `${first} ${last}`;
  const teamLeadEmail = `lead.test.${runId}.${String(idx).padStart(3, '0')}@agentathon-test.example`;
  const teamLeadPhone = `98${String(10000000 + idx * 7919).slice(0, 8)}`;
  const alternateMobileNumber = `97${String(20000000 + idx * 6553).slice(0, 8)}`;

  const prefix = TEAM_PREFIXES[zeroIdx % TEAM_PREFIXES.length];
  const suffix = TEAM_SUFFIXES[Math.floor(zeroIdx / TEAM_PREFIXES.length) % TEAM_SUFFIXES.length];
  const teamName = `${prefix} ${suffix} ${String(idx).padStart(2, '0')}`;
  const collegeName = COLLEGES[zeroIdx % COLLEGES.length];
  const teamHeadDepartment = DEPARTMENTS[zeroIdx % DEPARTMENTS.length];

  const memberNames = [];
  for (let m = 1; m < desiredSize; m += 1) {
    const mf = FIRST_NAMES[(zeroIdx + m * 7) % FIRST_NAMES.length];
    const ml = LAST_NAMES[(zeroIdx + m * 5) % LAST_NAMES.length];
    memberNames.push(`${mf} ${ml}`);
  }

  const problem = problems[zeroIdx % problems.length];
  const domain = PROJECT_DOMAINS[zeroIdx % PROJECT_DOMAINS.length];
  const projectName = `${domain} v${(zeroIdx % 4) + 1}.${idx}`;
  const projectSummary = `Autonomous multi-agent solution for ${domain.toLowerCase()} with deterministic audit trails, live evaluation metrics, and tool coordination.`;

  const paymentScreenshots = [
    {
      memberName: teamLeadName,
      isLead: true,
      memberOrder: 0,
      path: SAMPLE_SCREENSHOT_PATHS[0],
      size: assets.shotSizes[0],
    },
    ...memberNames.map((name, memberIdx) => {
      const slot = (memberIdx + 1) % SAMPLE_SCREENSHOT_PATHS.length;
      return {
        memberName: name,
        isLead: false,
        memberOrder: memberIdx + 1,
        path: SAMPLE_SCREENSHOT_PATHS[slot],
        size: assets.shotSizes[slot],
      };
    }),
  ];

  const slug = `team-${runId}-${idx}`;
  return {
    idx,
    internalTeamUuid: crypto.randomUUID(),
    idempotencyKey: `${SEED_KEY_PREFIX}${runId}:${idx}`,
    eventId: event.id,
    teamName,
    teamLeadName,
    teamLeadEmail,
    teamLeadPhone,
    alternateMobileNumber,
    collegeName,
    teamHeadDepartment,
    memberNames,
    problemStatementId: problem.id,
    projectName,
    projectSummary,
    githubRepoUrl: `https://github.com/agentathon-test/${slug}`,
    demoVideoUrl: `https://drive.google.com/file/d/test-${slug}/view`,
    liveDemoUrl: `https://${slug}.demo.example.com`,
    paymentScreenshotPath: paymentScreenshots[0].path,
    paymentScreenshotSize: paymentScreenshots[0].size,
    paymentScreenshots,
    pptPdfPath: SAMPLE_PDF_PATH,
    pptPdfSize: assets.pdfSize,
  };
}

function getStatusPatchForIndex(idx, totalCount) {
  const nowIso = new Date().toISOString();
  const approvedCutoff = Math.round(totalCount * (30 / 90));
  const verifiedPendingCutoff = Math.round(totalCount * (40 / 90));
  const pendingVerifyCutoff = Math.round(totalCount * (85 / 90));

  if (idx <= approvedCutoff) {
    return { status: 'APPROVED', payment_status: 'VERIFIED', reviewed_at: nowIso };
  }
  if (idx <= verifiedPendingCutoff) {
    return { status: 'PENDING', payment_status: 'VERIFIED' };
  }
  if (idx <= pendingVerifyCutoff) {
    return { status: 'PENDING', payment_status: 'PENDING_VERIFICATION' };
  }
  return {
    status: 'REJECTED',
    payment_status: 'INVALID',
    rejection_reason: 'Payment screenshot reference number could not be matched with Ticket9 records.',
    reviewed_at: nowIso,
  };
}

async function runCleanup(supabase) {
  const { data: seededTeams, error: fetchErr } = await supabase
    .from('teams')
    .select('id, team_id')
    .like('idempotency_key', `${SEED_KEY_PREFIX}%`);

  if (fetchErr) {
    throw new Error(`Failed to find seeded teams: ${fetchErr.message}`);
  }

  const count = (seededTeams || []).length;
  if (count > 0) {
    const { error: delErr } = await supabase
      .from('teams')
      .delete()
      .like('idempotency_key', `${SEED_KEY_PREFIX}%`);
    if (delErr) {
      throw new Error(`Failed to delete seeded teams: ${delErr.message}`);
    }
  }

  await supabase.storage.from('payment-screenshots').remove(SAMPLE_SCREENSHOT_PATHS);
  await supabase.storage.from('project-presentations').remove([SAMPLE_PDF_PATH]);

  console.log(`Cleanup complete. Removed ${count} seeded test teams and sample storage objects.`);
}

async function runSeed(supabase, count) {
  const { data: event, error: eventErr } = await supabase
    .from('events')
    .select('id, name, min_team_size, max_team_size, is_registration_open, registration_deadline')
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (eventErr || !event) {
    throw new Error(`Failed to load active event: ${eventErr?.message || 'not found'}`);
  }

  const { data: problems, error: psErr } = await supabase
    .from('problem_statements')
    .select('id, title')
    .eq('event_id', event.id)
    .eq('is_active', true)
    .order('display_order', { ascending: true });

  if (psErr || !problems || problems.length === 0) {
    throw new Error(`No active problem statements found: ${psErr?.message || 'empty'}`);
  }

  const assets = await ensureSampleFilesUploaded(supabase);
  const runId = Date.now().toString(36);
  const created = [];
  const statusCounts = { APPROVED: 0, PENDING_VERIFIED: 0, PENDING_UNVERIFIED: 0, REJECTED: 0 };

  const batchSize = 5;
  for (let start = 1; start <= count; start += batchSize) {
    const end = Math.min(count, start + batchSize - 1);
    const batch = [];
    for (let idx = start; idx <= end; idx += 1) {
      batch.push(buildSeedRecord(idx, runId, event, problems, assets));
    }

    const batchResults = await Promise.all(
      batch.map(async (item) => {
        const { data, error } = await supabase.rpc('register_team_submission', {
          p_internal_team_uuid: item.internalTeamUuid,
          p_event_id: item.eventId,
          p_team_name: item.teamName,
          p_team_lead_name: item.teamLeadName,
          p_team_lead_email: item.teamLeadEmail,
          p_team_lead_phone: item.teamLeadPhone,
          p_alternate_mobile_number: item.alternateMobileNumber,
          p_college_name: item.collegeName,
          p_team_head_department: item.teamHeadDepartment,
          p_member_names: item.memberNames,
          p_problem_statement_id: item.problemStatementId,
          p_project_name: item.projectName,
          p_project_summary: item.projectSummary,
          p_github_repo_url: item.githubRepoUrl,
          p_demo_video_url: item.demoVideoUrl,
          p_live_demo_url: item.liveDemoUrl,
          p_payment_screenshot_path: item.paymentScreenshotPath,
          p_payment_screenshot_size: item.paymentScreenshotSize,
          p_payment_screenshots: item.paymentScreenshots,
          p_ppt_pdf_path: item.pptPdfPath,
          p_ppt_pdf_size: item.pptPdfSize,
          p_idempotency_key: item.idempotencyKey,
        });

        if (error) {
          throw new Error(`RPC failed on seed #${item.idx}: ${error.message}`);
        }
        const row = Array.isArray(data) ? data[0] : data;

        const { error: emailUpdateErr } = await supabase
          .from('email_logs')
          .update({
            status: 'SENT',
            sent_at: new Date().toISOString(),
            last_error: null,
          })
          .eq('team_id', row.id);
        if (emailUpdateErr) {
          throw new Error(`Failed to mark seeded email log SENT for ${row.team_id}: ${emailUpdateErr.message}`);
        }

        const patch = getStatusPatchForIndex(item.idx, count);
        if (patch.status !== 'PENDING' || patch.payment_status !== 'PENDING_VERIFICATION') {
          const { error: teamPatchErr } = await supabase
            .from('teams')
            .update(patch)
            .eq('id', row.id);
          if (teamPatchErr) {
            throw new Error(`Failed to update seeded team status for ${row.team_id}: ${teamPatchErr.message}`);
          }
        }

        if (patch.status === 'APPROVED') statusCounts.APPROVED += 1;
        else if (patch.status === 'REJECTED') statusCounts.REJECTED += 1;
        else if (patch.payment_status === 'VERIFIED') statusCounts.PENDING_VERIFIED += 1;
        else statusCounts.PENDING_UNVERIFIED += 1;

        return row.team_id;
      })
    );

    created.push(...batchResults);
  }

  console.log(`Seeded ${created.length} test registrations: ${created[0]} .. ${created[created.length - 1]}`);
  console.log('Seed status breakdown:', statusCounts);
  console.log('To remove all seeded test registrations later, run: node scripts/seedTestRegistrations.js --cleanup');
}

async function main() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in backend/.env.');
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  if (process.argv.includes('--cleanup')) {
    await runCleanup(supabase);
    return;
  }

  const count = getCountArg();
  await runSeed(supabase, count);
}

main().catch((err) => {
  console.error('Seed script error:', err.message || err);
  process.exit(1);
});
