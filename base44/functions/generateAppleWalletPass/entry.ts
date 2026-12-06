import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';

const API = 'https://api.passmint.com';
const TEMPLATE_ID = 'tmpl_dvb3epg8xp8cyt4w2ci4c0j7';
const FIELD_GROUPS = ['headerFields', 'primaryFields', 'secondaryFields', 'auxiliaryFields', 'backFields'];

const fail = (status, error) => Response.json({ error }, { status });

function templateFieldKeys(template) {
  const keys = [];
  for (const group of FIELD_GROUPS) {
    for (const field of (template && template.design && template.design[group]) || []) {
      if (field && field.key) keys.push(field.key);
    }
  }
  return keys;
}

async function resolveTarget(base44, body, user) {
  if (body.ticket_id) {
    if (!user || !user.email) throw Object.assign(new Error('Sign in to add this ticket to Apple Wallet.'), { status: 401 });
    const rows = await base44.asServiceRole.entities.Ticket.filter({ id: String(body.ticket_id) });
    const record = rows[0];
    if (!record) throw Object.assign(new Error('Ticket not found'), { status: 404 });
    if ((record.owner_email || '').toLowerCase() !== user.email.toLowerCase()) {
      throw Object.assign(new Error('You can only add your own tickets to Apple Wallet.'), { status: 403 });
    }
    return { entity: 'Ticket', record, ticket: record, holderName: record.holder_name || '', holderEmail: record.owner_email || '' };
  }
  if (body.share_token) {
    const rows = await base44.asServiceRole.entities.SharedTicket.filter({ share_token: String(body.share_token) });
    const record = rows[0];
    if (!record) throw Object.assign(new Error('This share link is no longer valid.'), { status: 404 });
    if (!record.accepted_by) throw Object.assign(new Error('This ticket can be added to Apple Wallet only after it has been accepted.'), { status: 403 });
    let ticket = {};
    try { ticket = JSON.parse(record.ticket_snapshot || '{}'); } catch { ticket = {}; }
    return { entity: 'SharedTicket', record, ticket, holderName: record.recipient_name || '', holderEmail: record.accepted_by || '' };
  }
  if (body.transfer_token) {
    const rows = await base44.asServiceRole.entities.TicketTransfer.filter({ secure_token: String(body.transfer_token) });
    const record = rows[0];
    if (!record) throw Object.assign(new Error('This transfer link is no longer valid.'), { status: 404 });
    if (record.status !== 'accepted') throw Object.assign(new Error('This ticket can be added to Apple Wallet only after the transfer is accepted.'), { status: 403 });
    let ticket = {};
    try { ticket = JSON.parse(record.ticket_snapshot || '{}'); } catch (e) {}
    return { entity: 'TicketTransfer', record, ticket, holderName: record.recipient_name || '', holderEmail: record.recipient_email || '' };
  }
  throw Object.assign(new Error('A ticket, share or transfer reference is required'), { status: 400 });
}

async function savePass(base44, entity, recordId, pass, url) {
  const data = { wallet_pass_id: pass.id, wallet_pass_url: url };
  if (entity === 'Ticket') return base44.asServiceRole.entities.Ticket.update(recordId, data);
  if (entity === 'SharedTicket') return base44.asServiceRole.entities.SharedTicket.update(recordId, data);
  return base44.asServiceRole.entities.TicketTransfer.update(recordId, data);
}

// Issues an Apple Wallet pass with Passmint for a ticket the caller may hold:
// their own ticket, or a transfer/share they have already accepted. The pass is
// stored on the record, so reopening a ticket reuses it instead of issuing another.
export default async function handler(req) {
  try {
    const base44 = createClientFromRequest(req);
    const apiKey = secrets.get('PASSMINT_API_KEY');
    if (!apiKey) return fail(500, 'Wallet passes are not configured yet.');

    const body = await req.json().catch(() => ({}));
    if (!body.ticket_id && !body.share_token && !body.transfer_token) {
      return fail(400, 'A ticket, share or transfer reference is required');
    }

    const user = await base44.auth.me().catch(() => null);
    const target = await resolveTarget(base44, body, user);
    const { record } = target;
    if (record.wallet_pass_url) {
      return Response.json({ url: record.wallet_pass_url, passId: record.wallet_pass_id || null, reused: true });
    }

    const tplRes = await fetch(`${API}/v1/templates/${TEMPLATE_ID}`, {
      headers: { Authorization: `Bearer ${apiKey}`, Accept: 'application/json' },
    });
    if (!tplRes.ok) return fail(502, 'Could not read the Apple Wallet template. Please try again.');
    const template = await tplRes.json();

    const ticket = target.ticket;
    const rowSeat = ticket.row ? `${ticket.row}/${ticket.seat_number || '-'}` : (ticket.seat_number || '');
    const lookup = {
      eventname: ticket.event_name,
      event: ticket.event_name,
      date: ticket.event_date,
      eventdate: ticket.event_date,
      doors: ticket.event_date,
      venue: ticket.venue_name,
      tickettype: ticket.ticket_type,
      section: ticket.section_bay || ticket.level_stand || '',
      rowseat: rowSeat,
      row: ticket.row,
      seat: ticket.seat_number,
      aisle: ticket.door_area || ticket.entry_gate,
      gate: ticket.entry_gate,
      holder: target.holderName,
      holdername: target.holderName,
      attendee: target.holderName,
      ticketref: ticket.serial_number || ticket.order_number || target.record.id,
      serial: ticket.serial_number,
      serialnumber: ticket.serial_number,
    };
    const fieldValues = {};
    for (const key of templateFieldKeys(template)) {
      const value = lookup[String(key).toLowerCase()];
      if (value) fieldValues[key] = value;
    }

    const createRes = await fetch(`${API}/v1/passes`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `${target.entity}:${target.record.id}`,
      },
      body: JSON.stringify({
        template_id: TEMPLATE_ID,
        holder_name: target.holderName || target.holderEmail || 'Ticket holder',
        holder_email: target.holderEmail || null,
        field_values: fieldValues,
        metadata: {
          app: 'ticketekau',
          ticket_reference: target.ticket.serial_number || '',
          ticket_id: target.record.id,
          source: target.entity,
        },
      }),
      signal: AbortSignal.timeout(20000),
    });

    if (!createRes.ok) return fail(502, 'Apple Wallet pass could not be created. Please try again.');
    const pass = await createRes.json();
    const url = pass.url || pass.download_url;
    if (!url) return fail(502, 'Apple Wallet did not return a pass link.');
    await savePass(base44, target.entity, target.record.id, pass, url);
    return Response.json({ url, passId: pass.id, serialNumber: pass.serial_number || null, mode: pass.mode || null });
  } catch (error) {
    return fail(error.status || 500, error.message || 'Failed to create the wallet pass');
  }
}