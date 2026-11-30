/**
 * Name change confirmation sent to the recipient after the sender authorizes a
 * name change from Privacy Policy. Matches the reference layout: dark email,
 * Ticketek header, blue fee banner, "New Details" block and the legal footer.
 */

const esc = (value) => String(value ?? "").replace(/[<>]/g, "");

const SITE = "premier.ticketek.com.au";

const money = (value) => {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) return "$0";
  return `$${amount.toFixed(2).replace(/\.00$/, "")}`;
};

const shortDate = (value) => {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return "";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day}.${month}.${date.getFullYear()}`;
};

const row = (label, value) => (value
  ? `<tr>
        <td style="padding:4px 0;font-size:14px;color:#a9a9ad;white-space:nowrap;vertical-align:top;">${label}:&nbsp;</td>
        <td style="padding:4px 0;font-size:14px;color:#ffffff;line-height:1.5;">${value}</td>
      </tr>`
  : "");

export function buildNameChangeEmail({
  ticket = {},
  recipientName = "",
  recipientFullName = "",
  recipientEmail = "",
  fee = 0,
  ticketCount = 1,
  initiatedDate,
}) {
  const eventName = esc(ticket.event_name) || "your event";
  const name = esc(recipientName).trim();
  const holderName = esc(recipientFullName).trim() || name;
  const email = esc(recipientEmail).trim();
  const count = Number(ticketCount) > 0 ? Number(ticketCount) : 1;
  const orderNumber = esc(ticket.order_number);
  const date = shortDate(initiatedDate);

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#1a1a1c;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#1a1a1c;">
    <tr>
      <td align="center" style="padding:0;">
        <table role="presentation" width="520" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;width:100%;background-color:#1a1a1c;">

          <tr>
            <td style="background-color:#2c2c2e;padding:16px 22px;">
              <span style="display:inline-block;font-size:19px;font-weight:700;color:#ffffff;letter-spacing:0.18em;">&#9733; TICKETEK</span>
            </td>
          </tr>

          <tr>
            <td style="background-color:#1c52b2;padding:14px 22px;">
              <span style="font-size:17px;font-weight:600;color:#ffffff;">Name Change Fee</span>
            </td>
          </tr>

          <tr>
            <td style="padding:24px 22px 8px;">
              ${name ? `<p style="margin:0 0 14px;font-size:16px;color:#ffffff;">Hi ${name},</p>` : ""}
              <p style="margin:0 0 18px;font-size:14px;color:#e4e4e6;line-height:1.7;">
                Thanks for initiating a name change on your ${count === 1 ? "ticket" : "tickets"} on ${date} with
                <a href="https://${SITE}" style="color:#4a90e2;text-decoration:underline;">${SITE}</a>.
                We received your Order ${orderNumber ? `#${orderNumber}` : "details"} and it&#39;s completed.
              </p>

              <p style="margin:0 0 8px;font-size:14px;font-weight:700;color:#ffffff;text-decoration:underline;">New Details</p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;">
                ${row("Event", eventName)}
                ${row("Email", email)}
                ${row("Name", holderName)}
                ${row("Quantity", `${count}x`)}
                ${row("Fee", money(fee))}
              </table>

              <p style="margin:0 0 10px;font-size:13px;color:#b9b9be;line-height:1.7;">
                This email is your ticket activation confirmation, download your new ticket below and discard the old ticket.
              </p>
              <p style="margin:0 0 10px;font-size:13px;color:#b9b9be;line-height:1.7;">
                The old ticket does not grant admittance to the event.
              </p>
              <p style="margin:0 0 24px;font-size:13px;color:#b9b9be;line-height:1.7;">
                Please note that this is an automatically generated email. Requests sent to this address cannot be processed.
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:0 22px 26px;">
              <div style="height:1px;background-color:#3a3a3d;margin-bottom:18px;"></div>
              <p style="margin:0 0 8px;font-size:14px;font-weight:700;color:#ffffff;">Did you know...</p>
              <p style="margin:0;font-size:13px;color:#b9b9be;line-height:1.7;">
                Your payment details are kept secure and are never shared. You can review your order and payment history any time from your
                <a href="https://${SITE}" style="color:#4a90e2;text-decoration:underline;">account</a>.
              </p>
              <p style="margin:20px 0 0;font-size:11px;color:#7d7d82;">Ticketek Pty Limited ABN 92 010 129 110</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return {
    subject: `Your ticket name change is complete: ${eventName}`,
    html,
  };
}