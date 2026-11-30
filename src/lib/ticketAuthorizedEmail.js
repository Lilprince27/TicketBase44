/**
 * Confirmation email sent to the RECIPIENT when the sender authorizes the
 * ticket processing (or completes a name change) from Privacy Policy.
 * Matches the reference: light card, "Your tickets are authorized" headline
 * with the key word highlighted, Received / Accepted / Authorized progress
 * row, greeting with the recipient's profile name, and the event artwork.
 */

import { buildNameChangeEmail } from "@/lib/nameChangeEmail";

const esc = (value) => String(value || "").replace(/[<>]/g, "");

const highlight = (text) =>
  `<span style="background-color:#fff4a3;padding:1px 4px;border-radius:2px;">${text}</span>`;

export function buildTicketAuthorizedEmail({
  ticket = {},
  recipientName = "",
  kind = "authorization",
  ticketCount = 1,
  recipientEmail = "",
  recipientFullName = "",
  fee = 0,
  initiatedDate,
}) {
  if (kind !== "authorization") {
    return buildNameChangeEmail({
      ticket,
      recipientName,
      recipientFullName,
      recipientEmail,
      fee,
      ticketCount,
      initiatedDate,
    });
  }
  const authorization = true;
  const eventName = esc(ticket.event_name) || "your event";
  const venue = esc(ticket.venue_name);
  const eventDate = esc(ticket.event_date).toUpperCase();
  const image = esc(ticket.event_image);
  const name = esc(recipientName).trim();
  const count = Number(ticketCount) > 0 ? Number(ticketCount) : 1;
  const tickets = count === 1 ? "ticket" : "tickets";

  const headline = authorization
    ? `Your ${tickets} are ${highlight("authorized")}`
    : `Your ticket ${highlight("name change")} is complete`;
  const finalStep = authorization ? "Authorized" : "Name changed";
  const doneWord = authorization ? "authorized" : "name changed";
  const metaLine = [eventDate, venue].filter(Boolean).join(" | ");

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#eef1f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#eef1f7;">
    <tr>
      <td align="center" style="padding:24px 16px;">
        <table role="presentation" width="500" cellpadding="0" cellspacing="0" border="0" style="max-width:500px;width:100%;background-color:#ffffff;border-radius:14px;overflow:hidden;box-shadow:0 4px 18px rgba(0,0,0,0.08);">

          <tr>
            <td style="padding:32px 26px 6px;text-align:center;">
              <h1 style="margin:0 0 18px;font-size:23px;font-weight:800;color:#1a1a1a;line-height:1.35;">${headline}</h1>
              <p style="margin:0 0 8px;font-size:17px;font-weight:700;color:#1a1a1a;line-height:1.4;">${eventName}</p>
              <p style="margin:0 0 24px;font-size:11px;font-weight:600;letter-spacing:0.04em;color:#5b6472;">${metaLine}</p>

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" style="font-size:12px;font-weight:600;color:#007bff;white-space:nowrap;">&#10003; Received</td>
                  <td style="width:34px;"><div style="height:2px;background-color:#d8dde6;"></div></td>
                  <td align="center" style="font-size:12px;font-weight:600;color:#007bff;white-space:nowrap;">&#10003; Accepted</td>
                  <td style="width:34px;"><div style="height:2px;background-color:#d8dde6;"></div></td>
                  <td align="center" style="font-size:12px;font-weight:600;color:#1a1a1a;white-space:nowrap;">&#10003; ${highlight(finalStep)}</td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:26px 26px 30px;">
              ${name ? `<p style="margin:0 0 14px;font-size:15px;color:#1a1a1a;">Hi ${name},</p>` : ""}
              <p style="margin:0 0 14px;font-size:15px;color:#1a1a1a;line-height:1.6;">Your ${count} ${tickets} for ${eventName} ${count === 1 ? "has" : "have"} been ${highlight(doneWord)}.</p>
              <p style="margin:0;font-size:15px;color:#1a1a1a;line-height:1.6;">Your ${tickets} will be available in your account in a few minutes. No action is required from your end.</p>
              ${image ? `<img src="${image}" alt="${eventName}" style="display:block;width:100%;height:auto;margin-top:24px;border-radius:8px;" />` : ""}
            </td>
          </tr>

          <tr>
            <td style="padding:0 26px 24px;text-align:center;">
              <p style="margin:0;font-size:11px;color:#8a93a3;">Ticketek Pty Limited ABN 92 010 129 110</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return {
    subject: authorization
      ? `Your tickets are authorized: ${eventName}`
      : `Your ticket name change is complete: ${eventName}`,
    html,
  };
}