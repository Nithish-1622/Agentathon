import { escapeHtml } from '../../utils/sanitize.js';
import { renderEmailLayout } from './baseLayout.js';

export function buildTeamRejectedEmail(payload, config) {
  const teamId = String(payload.teamId || '');
  const teamName = String(payload.teamName || '');
  const teamLeadName = String(payload.teamLeadName || '');
  const projectName = String(payload.projectName || '');
  const rejectionReason = String(payload.rejectionReason || 'Your submission did not meet the event review criteria.');

  const subject = `Agentathon – Submission Status Update | ${teamId}`;

  const bodyHtml = `
    <p style="margin:0 0 16px;">Hello <strong>${escapeHtml(teamLeadName)}</strong>,</p>
    <p style="margin:0 0 18px;">
      Thank you for submitting your project to <strong>AI Agentathon 2027</strong>. After careful review by our organizing committee, we regret to inform you that your submission was not selected to advance at this time.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#09090b;border:1px solid #7f1d1d;margin:0 0 20px;">
      <tr>
        <td style="padding:16px 18px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="4" style="font-size:14px;color:#e4e4e7;">
            <tr><td style="color:#a1a1aa;width:160px;">Team ID</td><td style="font-weight:700;">${escapeHtml(teamId)}</td></tr>
            <tr><td style="color:#a1a1aa;">Team Name</td><td style="font-weight:600;">${escapeHtml(teamName)}</td></tr>
            <tr><td style="color:#a1a1aa;">Project Name</td><td style="font-weight:600;">${escapeHtml(projectName)}</td></tr>
            <tr><td style="color:#a1a1aa;">Status</td><td style="color:#f87171;font-weight:700;">REJECTED</td></tr>
          </table>
          <div style="margin-top:14px;padding-top:12px;border-top:1px solid #27272a;">
            <div style="font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#a1a1aa;margin-bottom:4px;">Review Feedback</div>
            <div style="font-size:14px;color:#fecaca;">${escapeHtml(rejectionReason)}</div>
          </div>
        </td>
      </tr>
    </table>
    <p style="margin:0 0 12px;font-size:14px;color:#d4d4d8;">
      We appreciate the time and effort your team invested in building for Agentathon and wish you every success in your future projects. If you have questions regarding this update, please contact the organizing team.
    </p>
  `;

  const html = renderEmailLayout({
    preheader: `Submission status update for ${teamName} (${teamId})`,
    title: subject,
    badgeText: 'SUBMISSION STATUS UPDATE',
    bodyHtml,
    organizerEmail: config.ORGANIZER_EMAIL,
    organizerPhone: config.ORGANIZER_PHONE,
  });

  const text = [
    `Hello ${teamLeadName},`,
    '',
    `Thank you for participating in AI Agentathon 2027. After reviewing your submission (${teamId}), we regret to inform you that your team was not selected.`,
    '',
    `Team ID: ${teamId}`,
    `Team Name: ${teamName}`,
    `Project Name: ${projectName}`,
    'Status: REJECTED',
    `Reason: ${rejectionReason}`,
    '',
    'We appreciate your effort and wish your team the best ahead.',
    `Organizer Contact: ${config.ORGANIZER_EMAIL} | ${config.ORGANIZER_PHONE}`,
  ].join('\n');

  return { subject, html, text };
}
