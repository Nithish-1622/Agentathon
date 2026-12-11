import { escapeHtml } from '../../utils/sanitize.js';
import { renderEmailLayout } from './baseLayout.js';

export function buildTeamApprovedEmail(payload, config) {
  const teamId = String(payload.teamId || '');
  const teamName = String(payload.teamName || '');
  const teamLeadName = String(payload.teamLeadName || '');
  const projectName = String(payload.projectName || '');

  const subject = `Congratulations! Your Team Has Been Selected for Agentathon | ${teamId}`;

  const bodyHtml = `
    <p style="margin:0 0 16px;">Hello <strong>${escapeHtml(teamLeadName)}</strong>,</p>
    <p style="margin:0 0 18px;">
      Congratulations! Following payment verification and project review, your team has been <strong style="color:#4ade80;">APPROVED &amp; SELECTED</strong> for <strong>AI Agentathon 2027</strong>.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#09090b;border:1px solid #166534;margin:0 0 20px;">
      <tr>
        <td style="padding:16px 18px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="4" style="font-size:14px;color:#e4e4e7;">
            <tr><td style="color:#a1a1aa;width:160px;">Team ID</td><td style="font-weight:800;color:#4ade80;">${escapeHtml(teamId)}</td></tr>
            <tr><td style="color:#a1a1aa;">Team Name</td><td style="font-weight:600;">${escapeHtml(teamName)}</td></tr>
            <tr><td style="color:#a1a1aa;">Project Name</td><td style="font-weight:600;">${escapeHtml(projectName)}</td></tr>
            <tr><td style="color:#a1a1aa;">Selection Status</td><td style="color:#4ade80;font-weight:700;">APPROVED</td></tr>
          </table>
        </td>
      </tr>
    </table>
    <p style="margin:0 0 12px;font-size:14px;color:#d4d4d8;">
      <strong>Next Instructions:</strong> Please keep your Team ID (<strong>${escapeHtml(teamId)}</strong>) ready for on-campus check-in at Collab Space, Sri Eshwar College of Engineering, and ensure all team members carry valid college identification. Further event reporting schedules will be shared via official organizer communications.
    </p>
  `;

  const html = renderEmailLayout({
    preheader: `Congratulations! ${teamName} (${teamId}) has been selected for Agentathon.`,
    title: subject,
    badgeText: 'SELECTION CONFIRMED',
    bodyHtml,
    organizerEmail: config.ORGANIZER_EMAIL,
    organizerPhone: config.ORGANIZER_PHONE,
  });

  const text = [
    `Hello ${teamLeadName},`,
    '',
    `Congratulations! Your team ${teamName} (${teamId}) has been selected and APPROVED for AI Agentathon 2027.`,
    '',
    `Team ID: ${teamId}`,
    `Team Name: ${teamName}`,
    `Project Name: ${projectName}`,
    'Status: APPROVED',
    '',
    'Please retain your Team ID for check-in and further instructions from the organizing team.',
    `Organizer Contact: ${config.ORGANIZER_EMAIL} | ${config.ORGANIZER_PHONE}`,
  ].join('\n');

  return { subject, html, text };
}
