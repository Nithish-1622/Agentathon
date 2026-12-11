export type SubmissionStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type PaymentStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'INVALID';
export type EmailStatus = 'QUEUED' | 'PROCESSING' | 'SENT' | 'FAILED';
export type EmailType =
  | 'SUBMISSION_CONFIRMATION'
  | 'TEAM_APPROVED'
  | 'TEAM_REJECTED'
  | 'EVALUATION_FEEDBACK'
  | 'PUBLIC_ANNOUNCEMENT';

export interface OptionalFieldsConfig {
  githubRepoUrl?: boolean;
  demoVideoUrl?: boolean;
  liveDemoUrl?: boolean;
  paymentScreenshot?: boolean;
  projectPpt?: boolean;
}

export interface EventConfig {
  eventId: string;
  eventName: string;
  description: string;
  registrationFee: number;
  currency: string;
  paymentGatewayUrl: string;
  minTeamSize: number;
  maxTeamSize: number;
  registrationDeadline: string;
  isRegistrationOpen: boolean;
  isDeadlinePassed: boolean;
  optionalFields: OptionalFieldsConfig;
}

export interface ProblemStatementItem {
  id: string;
  event_id: string;
  title: string;
  description: string;
  is_active: boolean;
  display_order: number;
  registeredCount?: number;
}

export interface SubmissionDraft {
  teamName: string;
  teamLeadName: string;
  teamLeadEmail: string;
  teamLeadPhone: string;
  alternateMobileNumber: string;
  collegeName: string;
  teamHeadDepartment: string;
  teamMembers: string[];
  problemStatementId: string;
  projectName: string;
  projectSummary: string;
  githubRepoUrl: string;
  demoVideoUrl: string;
  liveDemoUrl: string;
  paymentInitiated: boolean;
  idempotencyKey: string;
}

export interface SubmissionResult {
  teamId: string;
  teamName: string;
  projectName: string;
  teamLeadEmail: string;
  status: SubmissionStatus;
  paymentStatus: PaymentStatus;
}

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: 'ADMIN' | 'SUPER_ADMIN';
}

export interface DashboardStats {
  totalRegisteredTeams: number;
  totalParticipants: number;
  pendingReview: number;
  approvedTeams: number;
  rejectedTeams: number;
  paymentsPendingVerification: number;
  verifiedPayments: number;
  invalidPayments: number;
  failedEmailNotifications: number;
}

export interface TeamSummary {
  id: string;
  teamId: string;
  teamName: string;
  teamLeadName: string;
  teamLeadEmail: string;
  teamLeadPhone: string;
  alternateMobileNumber: string;
  collegeName: string;
  teamHeadDepartment: string;
  teamSize: number;
  status: SubmissionStatus;
  paymentStatus: PaymentStatus;
  projectName: string;
  problemStatementId: string;
  problemStatementTitle: string;
  submittedAt: string;
}

export interface MemberPaymentScreenshot {
  memberName: string;
  isLead: boolean;
  memberOrder: number;
  path: string;
  size: number;
}

export interface SignedMemberPaymentScreenshot {
  memberName: string;
  isLead: boolean;
  memberOrder: number;
  size: number;
  url: string | null;
}

export interface TeamDetail {
  id: string;
  teamId: string;
  eventId: string;
  teamName: string;
  teamLeadName: string;
  teamLeadEmail: string;
  teamLeadPhone: string;
  alternateMobileNumber: string;
  collegeName: string;
  teamHeadDepartment: string;
  teamSize: number;
  status: SubmissionStatus;
  paymentStatus: PaymentStatus;
  reviewedBy: { id: string; fullName: string; role: string } | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
  members: Array<{ id: string; name: string; order: number }>;
  project: {
    id: string;
    problemStatementId: string;
    problemStatementTitle: string;
    problemStatementDescription: string;
    projectName: string;
    projectSummary: string;
    githubRepoUrl: string;
    demoVideoUrl: string;
    liveDemoUrl: string;
    paymentScreenshotPath: string;
    paymentScreenshotSize: number;
    paymentScreenshots: MemberPaymentScreenshot[];
    pptPdfPath: string;
    pptPdfSize: number;
    submittedAt: string;
  } | null;
}

export interface SignedTeamFiles {
  paymentScreenshotUrl: string | null;
  paymentScreenshots: SignedMemberPaymentScreenshot[];
  pptPdfUrl: string | null;
  expiresInSeconds: number;
}

export interface EmailLogItem {
  id: string;
  teamUuid: string;
  teamId: string;
  teamName: string;
  recipientEmail: string;
  emailType: EmailType;
  subject: string;
  status: EmailStatus;
  attemptCount: number;
  nextRetryAt: string;
  lastError: string | null;
  sentAt: string | null;
  createdAt: string;
}

export interface AuditLogItem {
  id: string;
  adminId: string | null;
  adminName: string;
  teamUuid: string | null;
  teamId: string;
  teamName: string;
  action: string;
  previousValue: Record<string, unknown> | null;
  newValue: Record<string, unknown> | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface ApiFieldError {
  field: string;
  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: ApiFieldError[];
}

export interface EvaluationEmailResponse {
  emailLogId: string | null;
  teamId: string;
  teamName: string;
  recipientEmail: string;
  subject: string;
}

export interface PublicAnnouncementRecipient {
  id: string;
  teamId: string;
  teamName: string;
  teamLeadName: string;
  email: string;
}

export interface PublicAnnouncementResponse {
  queuedCount: number;
  subject: string;
  recipients: PublicAnnouncementRecipient[];
}

export interface TeamNameBloomSnapshot {
  bitCount: number;
  hashCount: number;
  bitsBase64: string;
  itemCount: number;
  refreshedAt: string;
}

export interface TeamNameCheckResult {
  available: boolean;
  normalizedName: string;
  checkedVia: 'validation' | 'bloom_filter' | 'database_confirmed' | 'bloom_false_positive_cleared';
}
