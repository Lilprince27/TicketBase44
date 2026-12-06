import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';

const DEFAULT_ENDPOINT = 'https://tickketmaters.pages.dev/api/relaynest/code/connect';
const CODE_PATTERN = /^RN-[A-Z0-9]{4,12}$/;
const PLAN_DAYS = { '2_weeks': 14, '1_month': 30, '3_months': 90, pro_6months: 180, lifetime: 36500 };

// Confirms a Relay Nest connection code with Relay Nest itself and switches the plan on.
// Relay Nest answers: { ok: true, connected: true, rnUsername, rnEmail, rnName, connectedAt }
// (optional plan fields: duration / plan / expiresAt are used when present)
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const code = String(body?.code || '').trim().toUpperCase().replace(/\s+/g, '');
    if (!CODE_PATTERN.test(code)) {
      return Response.json({ error: 'Enter the code exactly as Relay Nest shows it, for example RN-975F42.' }, { status: 400 });
    }

    const saved = secrets.get('RELAY_NEST_REDEEM_URL') || '';
    const endpoint = saved.includes('/api/relaynest') ? saved : DEFAULT_ENDPOINT;
    const name = user.display_name || user.full_name || user.email;

    let relayResponse;
    try {
      relayResponse = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, appUserId: user.id, appEmail: user.email, appDisplayName: name }),
        signal: AbortSignal.timeout(20000),
      });
    } catch (networkError) {
      return Response.json({ error: `Could not reach Relay Nest (${networkError.message}). Try again in a moment.` }, { status: 502 });
    }

    const relay = await relayResponse.json().catch(() => null);
    if (!relayResponse.ok || !relay?.ok || relay?.connected === false) {
      return Response.json(
        { error: relay?.error || 'Relay Nest did not accept this code. Generate a fresh code in Relay Nest and try again.' },
        { status: 400 },
      );
    }

    const returnedPlan = String(relay.duration || relay.plan || relay.planName || '').toLowerCase().replace(/[\s-]+/g, '_');
    const duration = PLAN_DAYS[returnedPlan] ? returnedPlan : '1_month';
    const days = PLAN_DAYS[duration];
    const now = new Date();
    const relayEndDate = relay.expiresAt || relay.endDate;
    const parsedEnd = relayEndDate ? new Date(relayEndDate) : null;
    const hasRelayEnd = parsedEnd instanceof Date && !Number.isNaN(parsedEnd.getTime()) && parsedEnd > now;

    const active = await base44.asServiceRole.entities.Subscription.filter({ user_email: user.email, status: 'active' });
    const current = active.find((sub) => sub.duration === 'lifetime' || new Date(sub.end_date) > now);

    let endDate = current?.end_date || null;
    if (!current) {
      endDate = hasRelayEnd ? parsedEnd.toISOString() : new Date(now.getTime() + days * 86400000).toISOString();
      await base44.asServiceRole.entities.Subscription.create({
        user_email: user.email,
        user_name: name,
        duration,
        start_date: now.toISOString(),
        end_date: endDate,
        status: 'active',
        granted_by: 'Relay Nest',
      });
    } else if (current.duration !== 'lifetime') {
      const base = new Date(current.end_date);
      const extended = hasRelayEnd && parsedEnd > base ? parsedEnd : new Date(base.getTime() + days * 86400000);
      endDate = extended.toISOString();
      await base44.asServiceRole.entities.Subscription.update(current.id, {
        duration,
        end_date: endDate,
        status: 'active',
      });
    }

    await base44.asServiceRole.entities.RelayNestConnection.create({
      user_email: user.email,
      user_name: name,
      code,
      status: 'approved',
      duration,
      granted_by: relay.rnEmail || relay.rnName || 'Relay Nest',
    });

    return Response.json({
      ok: true,
      status: 'approved',
      duration,
      end_date: endDate,
      relay_nest_account: relay.rnEmail || relay.rnName || '',
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}