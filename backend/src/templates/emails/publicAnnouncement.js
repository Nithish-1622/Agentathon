import { escapeHtml } from '../../utils/sanitize.js';
import { renderEmailLayout } from './baseLayout.js';

export function buildPublicAnnouncementEmail(payload, config) {
  const teamId = String(payload.teamId || '');
  const teamName = String(payload.teamName || '');
  const teamLeadName = String(payload.teamLeadName || '');
  const rawMessage = String(payload.message || '').trim();
  const subject =
    String(payload.subject || '').trim() || 'AI Agentathon 2027 – Official Announcement';

  const messageHtml = escapeHtml(rawMessage).replace(/\r?\n/g, '<br />');

  const bodyHtml = `
    <p style="margin:0 0 16px;">Hello <strong>${escapeHtml(teamLeadName || 'Participant')}</strong>${
      teamName ? ` (${escapeHtml(teamName)}${teamId ? ` &bull; ${escapeHtml(teamId)}` : ''})` : ''
    },</p>
    <p style="margin:0 0 18px;">
      Please find an important announcement from the <strong>AI Agentathon 2027</strong> organizing committee:
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#09090b;border:1px solid #3f3f46;margin:0 0 20px;">
      <tr>
        <td style="padding:18px;font-size:14px;line-height:1.7;color:#f4f4f5;">
          ${messageHtml}
        </td>
      </tr>
    </table>
  `;

  const html = renderEmailLayout({
    preheader: subject,
    title: subject,
    badgeText: 'OFFICIAL ANNOUNCEMENT',
    bodyHtml,
    organizerEmail: config.ORGANIZER_EMAIL,
    organizerPhone: config.ORGANIZER_PHONE,
  });

  const text = [
    `Hello ${teamLeadName || 'Participant'}${teamName ? ` (${teamName}${teamId ? ` - ${teamId}` : ''})` : ''},`,
    '',
    rawMessage,
    '',
    `Organizer Contact: ${config.ORGANIZER_EMAIL} | ${config.ORGANIZER_PHONE}`,
  ].join('\n');

  return { subject, html, text };
}
