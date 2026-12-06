import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const CODE_PATTERN = /^RN-[A-Z0-9]{4,12}$/;

// A signed-in user submits the connection code shown on Relay Nest.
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

    const existing = await base44.entities.RelayNestConnection.filter(
      { user_email: user.email },
      { sort: '-created_date', limit: 20 },
    );
    if (existing.items.some((item) => item.code === code && item.status === 'approved')) {
      return Response.json({ ok: true, status: 'approved' });
    }
    if (existing.items.some((item) => item.code === code && item.status === 'pending')) {
      return Response.json({ ok: true, status: 'pending', alreadySubmitted: true });
    }

    const created = await base44.entities.RelayNestConnection.create({
      user_email: user.email,
      user_name: user.display_name || user.full_name || user.email,
      code,
      status: 'pending',
    });

    return Response.json({ ok: true, status: 'pending', id: created.id });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}