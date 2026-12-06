# Agentathon Database Schema & Relationships

## Entity Relationship Overview

```text
events (1) ──< problem_statements (N)
   │
   └──< teams (N) ──< team_members (N)
         │
         ├── (1) project_submissions >── (1) problem_statements
         ├──< email_logs (N)
         └──< audit_logs (N) >── (0..1) admin_profiles ── (1) auth.users
```

## Tables

1. **`events`**: Runtime source of truth for registration fee, currency, payment gateway URL, configurable `min_team_size`/`max_team_size`, `registration_deadline`, `is_registration_open`, and `optional_fields` JSONB configuration.
2. **`problem_statements`**: Active/inactive challenge statements linked to `events.id`, ordered by `display_order`.
3. **`teams`**: Stores registered teams with UUID primary key `id`, sequential unique public `team_id` (`AG101`, `AG102`, ... generated via PostgreSQL sequence `agentathon_team_id_seq`), normalized lowercase `team_lead_email`, unique `(event_id, team_lead_email)`, separate `status` (`PENDING`, `APPROVED`, `REJECTED`) and `payment_status` (`PENDING_VERIFICATION`, `VERIFIED`, `INVALID`), `reviewed_by`, `reviewed_at`, `rejection_reason`, internal `admin_notes`, and `idempotency_key`.
4. **`team_members`**: Additional team members (excluding team lead), unique `(team_id, member_order)`.
5. **`project_submissions`**: 1:1 with `teams.id`, stores `problem_statement_id`, `project_name`, `project_summary`, `github_repo_url`, `demo_video_url`, `live_demo_url`, private storage paths (`payment_screenshot_path`, `ppt_pdf_path`), and byte sizes with DB-level check constraints (`<= 1048576` and `< 2097152`).
6. **`admin_profiles`**: Linked 1:1 to `auth.users(id)` with `role` (`ADMIN`, `SUPER_ADMIN`) and `is_active`.
7. **`email_logs`**: Database-backed email queue and audit history (`QUEUED`, `PROCESSING`, `SENT`, `FAILED`) with `idempotency_key`, `attempt_count`, `next_retry_at`, and `last_error`.
8. **`audit_logs`**: Immutable administrative activity log storing `admin_id`, `team_id`, `action`, `previous_value`, `new_value`, and request `metadata`.

## Concurrency & Security Guarantees

- `register_team_submission(...)` atomically validates event rules, creates the team with `nextval('agentathon_team_id_seq')`, inserts members, project details, and initial `SUBMISSION_CONFIRMATION` email queue entry in a single transaction.
- `admin_update_payment_status`, `admin_approve_team`, and `admin_reject_team` lock the target row (`FOR UPDATE`), enforce state transitions (e.g., approval requires `payment_status = 'VERIFIED'`, terminal states cannot be overwritten), record audit logs, and enqueue emails in the same transaction.
- `claim_pending_emails` uses `FOR UPDATE SKIP LOCKED` so concurrent workers never send duplicate jobs simultaneously.
- RLS is enabled on all 8 tables; `anon` cannot read or write any participant, email, audit, or admin tables.
