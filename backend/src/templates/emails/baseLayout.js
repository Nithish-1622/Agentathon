import { escapeHtml } from '../../utils/sanitize.js';

export function renderEmailLayout({ preheader, title, badgeText, bodyHtml, organizerEmail, organizerPhone }) {
  const safeTitle = escapeHtml(title);
  const safeBadge = escapeHtml(badgeText);
  const safePreheader = escapeHtml(preheader);
  const safeOrgEmail = escapeHtml(organizerEmail || 'agentathon@sece.ac.in');
  const safeOrgPhone = escapeHtml(organizerPhone || '+91 90804 63640');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
</head>
<body style="margin:0;padding:0;background-color:#0a0a0b;font-family:'DM Sans',Arial,Helvetica,sans-serif;color:#f8fafc;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${safePreheader}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0a0a0b;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background-color:#111114;border:1px solid #27272a;">
          <tr>
            <td style="background-color:#000000;border-bottom:3px solid #dcae26;padding:24px 28px;">
              <div style="font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#fbbf24;margin-bottom:6px;">
                ${safeBadge}
              </div>
              <div style="font-size:22px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#ffffff;">
                AI <span style="color:#dcae26;">AGENTATHON</span> 2027
              </div>
              <div style="font-size:12px;color:#a1a1aa;margin-top:4px;">
                Department of AI &amp; DS &bull; Sri Eshwar College of Engineering
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;font-size:15px;line-height:1.65;color:#e4e4e7;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background-color:#09090b;border-top:1px solid #27272a;padding:20px 28px;font-size:12px;line-height:1.6;color:#a1a1aa;">
              <div style="color:#f4f4f5;font-weight:700;margin-bottom:4px;">Official Organizer Contact</div>
              <div>Email: <a href="mailto:${safeOrgEmail}" style="color:#fbbf24;text-decoration:none;">${safeOrgEmail}</a></div>
              <div>Phone: ${safeOrgPhone}</div>
              <div style="margin-top:12px;font-size:11px;color:#71717a;">
                &copy; 2027 AI Agentathon. Automated notification — please retain your Team ID for all communication.
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
