import { escapeHtml } from '../../utils/sanitize.js';
import { renderEmailLayout } from './baseLayout.js';

export function buildSubmissionConfirmationEmail(payload, config) {
  const teamId = String(payload.teamId || '');
  const teamName = String(payload.teamName || '');
  const teamLeadName = String(payload.teamLeadName || '');
  const projectName = String(payload.projectName || '');

  const subject = `Agentathon – Submission Received | ${teamId}`;

  const bodyHtml = `
    <p style="margin:0 0 16px;">Hello <strong>${escapeHtml(teamLeadName)}</strong>,</p>
    <p style="margin:0 0 18px;">
      Your project has been successfully submitted to <strong>Agentathon</strong>. Please save your generated Team ID for all future communication with the organizing committee.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#09090b;border:1px solid #27272a;margin:0 0 20px;">
      <tr>
        <td style="padding:14px 18px;border-bottom:1px solid #27272a;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:1.5px;color:#a1a1aa;">Team ID</div>
          <div style="font-size:24px;font-weight:800;color:#fbbf24;margin-top:2px;">${escapeHtml(teamId)}</div>
        </td>
      </tr>
      <tr>
        <td style="padding:14px 18px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="4" style="font-size:14px;color:#e4e4e7;">
            <tr><td style="color:#a1a1aa;width:160px;">Team Name</td><td style="font-weight:600;">${escapeHtml(teamName)}</td></tr>
            <tr><td style="color:#a1a1aa;">Project Name</td><td style="font-weight:600;">${escapeHtml(projectName)}</td></tr>
            <tr><td style="color:#a1a1aa;">Submission Status</td><td style="color:#fbbf24;font-weight:700;">Pending Review</td></tr>
            <tr><td style="color:#a1a1aa;">Payment Status</td><td style="color:#fbbf24;font-weight:700;">Pending Verification</td></tr>
          </table>
        </td>
      </tr>
    </table>
    <p style="margin:0 0 12px;font-size:14px;color:#d4d4d8;">
      <strong>What happens next?</strong> Our organizing team will verify your uploaded payment screenshot and review your project submission. You will receive an update at your registered email address once a decision is made.
    </p>
  `;

  const html = renderEmailLayout({
    preheader: `Submission received for ${teamName} (${teamId})`,
    title: subject,
    badgeText: 'SUBMISSION CONFIRMATION',
    bodyHtml,
    organizerEmail: config.ORGANIZER_EMAIL,
    organizerPhone: config.ORGANIZER_PHONE,
  });

  const text = [
    `Hello ${teamLeadName},`,
    '',
    `Your project has been successfully submitted to Agentathon. Your Team ID is ${teamId}.`,
    'Please save this ID for future communication.',
    '',
    `Team Name: ${teamName}`,
    `Project Name: ${projectName}`,
    'Submission Status: Pending Review',
    'Payment Status: Pending Verification',
    '',
    'Our organizing team will review your payment proof and project submission and notify you through your registered email address.',
    '',
    `Organizer Contact: ${config.ORGANIZER_EMAIL} | ${config.ORGANIZER_PHONE}`,
  ].join('\n');

  return { subject, html, text };
}
