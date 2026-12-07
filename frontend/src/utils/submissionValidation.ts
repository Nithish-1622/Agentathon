import type { OptionalFieldsConfig, SubmissionDraft } from '../types/agentathon';

export const MAX_SCREENSHOT_BYTES = 1048576; // 1 MB inclusive
export const MAX_PPT_PDF_BYTES = 2097152; // Strictly < 2 MB
export const MAX_SUMMARY_WORDS = 30;

export function normalizeWhitespace(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

export function countWords(text: string): number {
  const normalized = normalizeWhitespace(text);
  if (!normalized) return 0;
  return normalized.split(' ').length;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) return false;
  if (/^(\d)\1+$/.test(digits)) return false;
  return true;
}

export function isValidGitHubRepoUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    if (host !== 'github.com' && host !== 'www.github.com') return false;
    return parsed.pathname.split('/').filter(Boolean).length >= 2;
  } catch {
    return false;
  }
}

export function isValidGoogleDriveUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    return host === 'drive.google.com' || host === 'docs.google.com';
  } catch {
    return false;
  }
}

export function isValidHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateStep1(
  draft: SubmissionDraft,
  minTeamSize: number,
  maxTeamSize: number
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (draft.teamName.trim().length < 2) {
    errors.teamName = 'Team name must be at least 2 characters.';
  }
  if (draft.teamLeadName.trim().length < 2) {
    errors.teamLeadName = 'Team lead name must be at least 2 characters.';
  }
  if (!isValidEmail(draft.teamLeadEmail)) {
    errors.teamLeadEmail = 'Enter a valid team leader email address.';
  }
  if (!isValidPhone(draft.teamLeadPhone)) {
    errors.teamLeadPhone = 'Enter a valid 10–15 digit phone number.';
  }
  if (!isValidPhone(draft.alternateMobileNumber)) {
    errors.alternateMobileNumber = 'Enter a valid 10–15 digit alternate mobile number.';
  }
  if (draft.collegeName.trim().length < 2) {
    errors.collegeName = 'College name is required.';
  }
  if ((draft.teamHeadDepartment || '').trim().length < 2) {
    errors.teamHeadDepartment = 'Team head department is required.';
  }

  const filledMembers = draft.teamMembers.map((m) => m.trim()).filter(Boolean);
  if (draft.teamMembers.some((m) => m.trim().length === 0)) {
    errors.teamMembers = 'Remove empty member rows or enter every team member name.';
  }
  const totalSize = 1 + filledMembers.length;
  if (totalSize < minTeamSize || totalSize > maxTeamSize) {
    errors.teamMembers = `Total team size (including Team Lead) must be between ${minTeamSize} and ${maxTeamSize} members. Currently ${totalSize}.`;
  }

  return errors;
}

export function validateScreenshotFile(file: File | null): string | null {
  if (!file) return 'Payment screenshot is required.';
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  const validExt = ['jpg', 'jpeg', 'png'].includes(ext);
  const validMime = ['image/jpeg', 'image/jpg', 'image/png'].includes(file.type.toLowerCase());
  if (!validExt || !validMime) {
    return 'Only JPG, JPEG, and PNG images are allowed.';
  }
  if (file.size === 0) return 'Selected image file is empty.';
  if (file.size > MAX_SCREENSHOT_BYTES) {
    return `Payment screenshot must not exceed 1 MB (${formatBytes(MAX_SCREENSHOT_BYTES)}).`;
  }
  return null;
}

export function validatePptFile(file: File | null): string | null {
  if (!file) return 'Project PPT PDF is required.';
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  const validMime =
    file.type.toLowerCase() === 'application/pdf' || file.type.toLowerCase() === 'application/x-pdf';
  if (ext !== 'pdf' || (file.type && !validMime)) {
    return 'Only PDF files are accepted for Project PPT.';
  }
  if (file.size === 0) return 'Selected PDF file is empty.';
  if (file.size >= MAX_PPT_PDF_BYTES) {
    return 'Project PPT PDF must be strictly less than 2 MB (2,097,152 bytes).';
  }
  return null;
}

export function validateStep2(params: {
  draft: SubmissionDraft;
  paymentScreenshots: Array<File | null>;
  projectPpt: File | null;
  optionalFields?: OptionalFieldsConfig;
}): Record<string, string> {
  const { draft, paymentScreenshots, projectPpt, optionalFields = {} } = params;
  const errors: Record<string, string> = {};

  const expectedCount = 1 + draft.teamMembers.length;
  for (let i = 0; i < expectedCount; i += 1) {
    const shotError = validateScreenshotFile(paymentScreenshots[i] ?? null);
    if (shotError) {
      errors[`paymentScreenshots.${i}`] = shotError;
    }
  }

  const pptError = validatePptFile(projectPpt);
  if (pptError) errors.projectPpt = pptError;

  if (!draft.problemStatementId) {
    errors.problemStatementId = 'Please select a problem statement.';
  }
  if (draft.projectName.trim().length < 2) {
    errors.projectName = 'Project name is required (at least 2 characters).';
  }

  const words = countWords(draft.projectSummary);
  if (words === 0) {
    errors.projectSummary = 'Project summary is required.';
  } else if (words > MAX_SUMMARY_WORDS) {
    errors.projectSummary = `Project summary must not exceed ${MAX_SUMMARY_WORDS} words (currently ${words}).`;
  }

  if ((!optionalFields.githubRepoUrl || draft.githubRepoUrl.trim() !== '') && !isValidGitHubRepoUrl(draft.githubRepoUrl)) {
    errors.githubRepoUrl = 'Enter a valid GitHub repository URL (e.g. https://github.com/owner/repo).';
  }

  if ((!optionalFields.demoVideoUrl || draft.demoVideoUrl.trim() !== '') && !isValidGoogleDriveUrl(draft.demoVideoUrl)) {
    errors.demoVideoUrl = 'Enter a valid Google Drive link (https://drive.google.com/...).';
  }

  if ((!optionalFields.liveDemoUrl || draft.liveDemoUrl.trim() !== '') && !isValidHttpUrl(draft.liveDemoUrl)) {
    errors.liveDemoUrl = 'Enter a valid HTTP or HTTPS live demo URL.';
  }

  return errors;
}
