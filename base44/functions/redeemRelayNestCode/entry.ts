import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';

const CODE_PATTERN = /^RN-[A-Z0-9]{4,12}$/;
const PLAN_DAYS = { '2_weeks': 14, '1_month': 30, '3_months': 90, pro_6months: 180, lifetime: 36500 };

// Confirms a Relay Nest connection code with Relay Nest and switches the plan on.
//
// Request sent to RELAY_NEST_REDEEM_URL (header x-bridge-secret: RELAY_NEST_SECRET):
//   { "code": "RN-975F42", "user_email": "user@example.com", "user_name": "Jane Doe" }
// Expected reply:
//   { "ok": true, "duration": "1_month" }   one of 2_weeks, 1_month, 3_months, pro_6months, lifetime
//   { "ok": false, "error": "Code expired" }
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

    const endpoint = secrets.get('RELAY_NEST_REDEEM_URL');
    const bridgeSecret = secrets.get('RELAY_NEST_SECRET');
    if (!endpoint || !bridgeSecret) {
      return Response.json({ error: 'Relay Nest is not connected yet. Add its confirm address and secret in the app secrets, then try again.' }, { status: 503 });
    }

    const name = user.display_name || user.full_name || user.email;
    const relayResponse = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-bridge-secret': bridgeSecret },
      body: JSON.stringify({ code, user_email: user.email, user_name: name }),
      signal: AbortSignal.timeout(15000),
    });
    const relay = await relayResponse.json().catch(() => ({}));
    if (!relayResponse.ok || !relay?.ok) {
      return Response.json({ error: relay?.error || 'Relay Nest did not accept this code. Check the code and try again.' }, { status: 400 });
    }

    const duration = PLAN_DAYS[relay.duration] ? relay.duration : '1_month';
    const days = PLAN_DAYS[duration];
    const now = new Date();

    const active = await base44.asServiceRole.entities.Subscription.filter({ user_email: user.email, status: 'active' });
    const current = active.find((sub) => sub.duration === 'lifetime' || new Date(sub.end_date) > now);

    let endDate = current?.end_date || null;
    if (!current) {
      endDate = new Date(now.getTime() + days * 86400000).toISOString();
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
      endDate = new Date(new Date(current.end_date).getTime() + days * 86400000).toISOString();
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
      granted_by: 'Relay Nest',
    });

    return Response.json({ ok: true, status: 'approved', duration, end_date: endDate });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}