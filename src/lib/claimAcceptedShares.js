import { base44 } from "@/api/base44Client";
import { resolveProfileName } from "@/lib/profileName";

/**
 * Moves every ticket a user has accepted but not yet claimed into their
 * wallet, so it appears on the Tickets page.
 */
export async function claimAcceptedShares(userEmail) {
  if (!userEmail) return 0;
  const shares = await base44.entities.SharedTicket.filter({ accepted_by: userEmail });
  // The name saved on the recipient's profile page is what their ticket shows
  const profileName = await resolveProfileName(userEmail);
  let claimed = 0;
  for (const share of shares) {
    if (share.claimed_date) continue;
    let ticketData = null;
    try {
      ticketData = JSON.parse(share.ticket_snapshot);
    } catch {
      continue;
    }
    await base44.entities.Ticket.create({
      ...ticketData,
      ...(profileName ? { holder_name: profileName } : {}),
      owner_email: userEmail,
    });
    await base44.entities.SharedTicket.update(share.id, {
      claimed_date: new Date().toISOString(),
      ...(profileName ? { recipient_name: profileName } : {}),
    });
    claimed += 1;
  }
  return claimed;
}