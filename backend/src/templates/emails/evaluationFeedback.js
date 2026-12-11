import { escapeHtml } from '../../utils/sanitize.js';
import { renderEmailLayout } from './baseLayout.js';

export function buildEvaluationFeedbackEmail(payload, config) {
  const teamId = String(payload.teamId || '');
  const teamName = String(payload.teamName || '');
  const teamLeadName = String(payload.teamLeadName || '');
  const projectName = String(payload.projectName || '');
  const rawMessage = String(payload.message || '').trim();
  const subject =
    String(payload.subject || '').trim() || `AI Agentathon 2027 – Evaluation Update | ${teamId}`;

  const messageHtml = escapeHtml(rawMessage).replace(/\r?\n/g, '<br />');

  const bodyHtml = `
    <p style="margin:0 0 16px;">Hello <strong>${escapeHtml(teamLeadName || 'Team Lead')}</strong>,</p>
    <p style="margin:0 0 18px;">
      Here is an official evaluation update regarding your approved submission for <strong>AI Agentathon 2027</strong>.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#09090b;border:1px solid #27272a;margin:0 0 20px;">
      <tr>
        <td style="padding:16px 18px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="4" style="font-size:14px;color:#e4e4e7;">
            <tr><td style="color:#a1a1aa;width:150px;">Team ID</td><td style="font-weight:800;color:#dcae26;">${escapeHtml(teamId)}</td></tr>
            <tr><td style="color:#a1a1aa;">Team Name</td><td style="font-weight:600;">${escapeHtml(teamName)}</td></tr>
            <tr><td style="color:#a1a1aa;">Project Name</td><td style="font-weight:600;">${escapeHtml(projectName || '—')}</td></tr>
          </table>
        </td>
      </tr>
    </table>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#09090b;border:1px solid #3f3f46;margin:0 0 20px;">
      <tr>
        <td style="padding:16px 18px;font-size:14px;line-height:1.7;color:#f4f4f5;">
          ${messageHtml}
        </td>
      </tr>
    </table>
  `;

  const html = renderEmailLayout({
    preheader: `${subject} — ${teamName} (${teamId})`,
    title: subject,
    badgeText: 'EVALUATION UPDATE',
    bodyHtml,
    organizerEmail: config.ORGANIZER_EMAIL,
    organizerPhone: config.ORGANIZER_PHONE,
  });

  const text = [
    `Hello ${teamLeadName || 'Team Lead'},`,
    '',
    `Evaluation update for ${teamName} (${teamId}):`,
    projectName ? `Project: ${projectName}` : null,
    '',
    rawMessage,
    '',
    `Organizer Contact: ${config.ORGANIZER_EMAIL} | ${config.ORGANIZER_PHONE}`,
  ]
    .filter((line) => line !== null)
    .join('\n');

  return { subject, html, text };
}
