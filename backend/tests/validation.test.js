import { describe, expect, it } from 'vitest';
import { countWords, normalizeWhitespace } from '../src/utils/wordCount.js';
import {
  MAX_PPT_PDF_BYTES,
  MAX_SCREENSHOT_BYTES,
  sanitizeStorageFilename,
  validatePaymentScreenshotFile,
  validateProjectPptFile,
} from '../src/utils/fileValidation.js';
import { escapeCsvCell, toCsv } from '../src/utils/csv.js';
import {
  createRegistrationSchema,
  isValidGitHubRepoUrl,
  isValidGoogleDriveUrl,
  isValidHttpUrl,
  isValidPhoneNumber,
} from '../src/validators/submission.validator.js';
import { escapeHtml } from '../src/utils/sanitize.js';
import { isOriginAllowed, loadEnv, normalizeOrigin } from '../src/config/env.js';

function makePngBuffer(size = 64) {
  const buf = Buffer.alloc(size, 0x00);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(buf);
  return buf;
}

function makeJpgBuffer(size = 64) {
  const buf = Buffer.alloc(size, 0x00);
  Buffer.from([0xff, 0xd8, 0xff, 0xe0]).copy(buf);
  return buf;
}

function makePdfBuffer(size = 64) {
  const buf = Buffer.alloc(size, 0x20);
  Buffer.from('%PDF-1.7\n', 'ascii').copy(buf);
  return buf;
}

describe('Unit validations: word count, URLs, phones, CSV, HTML escaping, and file signatures', () => {
  it('normalizes whitespace and enforces 30-word project summary limit', () => {
    const thirtyWords = Array.from({ length: 30 }, (_, i) => `word${i + 1}`).join('   \n  ');
    const thirtyOneWords = `${thirtyWords} extra`;

    expect(normalizeWhitespace('  hello   world \n test  ')).toBe('hello world test');
    expect(countWords(thirtyWords)).toBe(30);
    expect(countWords(thirtyOneWords)).toBe(31);

    const schema = createRegistrationSchema();
    const res = schema.safeParse({
      teamName: 'Team Alpha',
      teamLeadName: 'Alice',
      teamLeadEmail: 'Alice@Example.COM',
      teamLeadPhone: '9876543210',
      alternateMobileNumber: '9123456780',
      collegeName: 'SECE',
      teamHeadDepartment: 'CSE',
      teamMembers: ['Bob', 'Charlie'],
      problemStatementId: '21111111-1111-4111-8111-111111111101',
      projectName: 'Agentic Flow',
      projectSummary: thirtyOneWords,
      githubRepoUrl: 'https://github.com/org/repo',
      demoVideoUrl: 'https://drive.google.com/file/d/abc/view',
      liveDemoUrl: 'https://demo.example.com',
      idempotencyKey: 'idem-key-123456',
    });

    expect(res.success).toBe(false);
    expect(res.error.issues.some((i) => i.path.includes('projectSummary'))).toBe(true);
  });

  it('validates phone numbers, GitHub URLs, Google Drive URLs, and HTTP/HTTPS URLs', () => {
    expect(isValidPhoneNumber('+91 98765 43210')).toBe(true);
    expect(isValidPhoneNumber('12345')).toBe(false);
    expect(isValidPhoneNumber('9999999999')).toBe(false);

    expect(isValidGitHubRepoUrl('https://github.com/agentathon/core')).toBe(true);
    expect(isValidGitHubRepoUrl('https://gitlab.com/agentathon/core')).toBe(false);
    expect(isValidGitHubRepoUrl('javascript:alert(1)')).toBe(false);

    expect(isValidGoogleDriveUrl('https://drive.google.com/file/d/123/view')).toBe(true);
    expect(isValidGoogleDriveUrl('https://youtube.com/watch?v=123')).toBe(false);

    expect(isValidHttpUrl('https://agentathon.example.com')).toBe(true);
    expect(isValidHttpUrl('http://localhost:3000')).toBe(true);
    expect(isValidHttpUrl('javascript:alert(1)')).toBe(false);
  });

  it('validates payment screenshot size, MIME, extension, and magic-byte signature', () => {
    expect(() =>
      validatePaymentScreenshotFile({
        originalname: 'proof.png',
        mimetype: 'image/png',
        size: 64,
        buffer: makePngBuffer(64),
      })
    ).not.toThrow();

    expect(() =>
      validatePaymentScreenshotFile({
        originalname: 'proof.jpg',
        mimetype: 'image/jpeg',
        size: MAX_SCREENSHOT_BYTES + 1,
        buffer: makeJpgBuffer(64),
      })
    ).toThrow(/1 MB/);

    // Extension vs actual bytes mismatch (.png named file containing JPEG bytes)
    expect(() =>
      validatePaymentScreenshotFile({
        originalname: 'spoofed.png',
        mimetype: 'image/png',
        size: 64,
        buffer: makeJpgBuffer(64),
      })
    ).toThrow(/do not match/);
  });

  it('validates project PPT PDF strict < 2 MB size and %PDF- signature', () => {
    expect(() =>
      validateProjectPptFile({
        originalname: 'deck.pdf',
        mimetype: 'application/pdf',
        size: 1024,
        buffer: makePdfBuffer(1024),
      })
    ).not.toThrow();

    // Exactly 2 MB must be rejected (strictly < 2,097,152 bytes)
    expect(() =>
      validateProjectPptFile({
        originalname: 'deck.pdf',
        mimetype: 'application/pdf',
        size: MAX_PPT_PDF_BYTES,
        buffer: makePdfBuffer(64),
      })
    ).toThrow(/strictly less than 2 MB/);

    // Spoofed .pdf with PNG bytes
    expect(() =>
      validateProjectPptFile({
        originalname: 'fake.pdf',
        mimetype: 'application/pdf',
        size: 64,
        buffer: makePngBuffer(64),
      })
    ).toThrow(/Invalid PDF file signature/);
  });

  it('sanitizes filenames, escapes CSV formulas, and escapes HTML in email payloads', () => {
    const safeName = sanitizeStorageFilename('../../evil script.png', '.png');
    expect(safeName).not.toContain('..');
    expect(safeName).toMatch(/\.png$/);

    expect(escapeCsvCell('=CMD|calc')).toBe("'=CMD|calc");
    expect(escapeCsvCell('+SUM(A1:A2)')).toBe("'+SUM(A1:A2)");
    expect(escapeCsvCell('@evil')).toBe("'@evil");

    const csv = toCsv([{ label: 'Name', key: 'name' }], [{ name: '=1+1' }]);
    expect(csv).toBe("Name\r\n'=1+1");

    expect(escapeHtml('<script>alert("xss")</script>')).toBe(
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
    );
  });

  it('normalizes origins, auto-includes FRONTEND_URL and Vercel production origin, and validates wildcards', () => {
    expect(normalizeOrigin(' https://agentathon-27.vercel.app/// ')).toBe(
      'https://agentathon-27.vercel.app'
    );

    const loaded = loadEnv({
      NODE_ENV: 'production',
      SUPABASE_URL: 'https://test-project.supabase.co/rest/v1/',
      SUPABASE_ANON_KEY: 'test-anon-key-placeholder',
      SUPABASE_SERVICE_ROLE_KEY: 'test-service-role-key-placeholder',
      FRONTEND_URL: 'https://custom-frontend.vercel.app/',
      BACKEND_URL: 'https://agentathon-pzqc.onrender.com/',
      ALLOWED_ORIGINS: 'http://localhost:3000/',
    });

    expect(loaded.FRONTEND_URL).toBe('https://custom-frontend.vercel.app');
    expect(loaded.BACKEND_URL).toBe('https://agentathon-pzqc.onrender.com');
    expect(loaded.allowedOrigins).toContain('http://localhost:3000');
    expect(loaded.allowedOrigins).toContain('https://custom-frontend.vercel.app');
    expect(loaded.allowedOrigins).toContain('https://agentathon-27.vercel.app');

    expect(isOriginAllowed('https://agentathon-27.vercel.app', loaded.allowedOrigins)).toBe(true);
    expect(isOriginAllowed('https://agentathon-27.vercel.app/', loaded.allowedOrigins)).toBe(true);
    expect(isOriginAllowed('https://preview-123.vercel.app', ['https://*.vercel.app'])).toBe(true);
    expect(isOriginAllowed('https://evil.example.com', loaded.allowedOrigins)).toBe(false);
    expect(isOriginAllowed('https://evil.example.com', ['https://*.vercel.app'])).toBe(false);
  });
});
