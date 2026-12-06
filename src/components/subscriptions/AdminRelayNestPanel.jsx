import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";

const PLANS = [
  { value: "2_weeks", label: "2 Weeks", days: 14 },
  { value: "1_month", label: "1 Month", days: 30 },
  { value: "3_months", label: "3 Months", days: 90 },
  { value: "pro_6months", label: "Pro 6 Months", days: 180 },
  { value: "lifetime", label: "Lifetime", days: 36500 },
];

export default function AdminRelayNestPanel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState({});
  const [working, setWorking] = useState(null);

  const load = async () => {
    const page = await base44.entities.RelayNestConnection.filter({ status: "pending" }, { sort: "-created_date", limit: 50 });
    setItems(page.items);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const approve = async (connection) => {
    setWorking(connection.id);
    const me = await base44.auth.me();
    const duration = plans[connection.id] || "1_month";
    const days = PLANS.find((p) => p.value === duration).days;
    await base44.entities.Subscription.create({
      user_email: connection.user_email,
      user_name: connection.user_name || connection.user_email,
      duration,
      start_date: new Date().toISOString(),
      end_date: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString(),
      status: "active",
      granted_by: me.email,
    });
    await base44.entities.RelayNestConnection.update(connection.id, {
      status: "approved",
      duration,
      granted_by: me.email,
    });
    await load();
    setWorking(null);
  };

  const reject = async (connection) => {
    setWorking(connection.id);
    await base44.entities.RelayNestConnection.update(connection.id, { status: "rejected" });
    await load();
    setWorking(null);
  };

  if (loading) return <div className="text-center py-4 text-gray-400">Loading...</div>;

  return (
    <div className="border border-gray-200 rounded-xl p-5 mb-4">
      <h3 className="text-base font-bold text-gray-800 mb-1">Admin: Relay Nest Codes</h3>
      <p className="text-xs text-gray-400 mb-4">Codes users pasted under Ticket Settings. Approving adds the plan to their account.</p>
      {items.length === 0 ? (
        <p className="text-sm text-gray-400">No codes waiting for approval.</p>
      ) : (
        <div className="space-y-3">
          {items.map((connection) => (
            <div key={connection.id} className="rounded-lg border border-gray-100 p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-gray-800 break-all">{connection.user_email}</div>
                  <div className="text-xs text-gray-400 mt-0.5">Code {connection.code}</div>
                </div>
                <div className="text-xs text-gray-400 whitespace-nowrap">
                  {new Date(`${connection.created_date}Z`).toLocaleDateString("en-AU")}
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {PLANS.map((plan) => {
                  const selected = (plans[connection.id] || "1_month") === plan.value;
                  return (
                    <button
                      key={plan.value}
                      type="button"
                      onClick={() => setPlans((prev) => ({ ...prev, [connection.id]: plan.value }))}
                      className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold border cursor-pointer ${selected ? "text-white border-transparent" : "bg-white border-gray-200 text-gray-600"}`}
                      style={selected ? { backgroundColor: "#003057" } : {}}
                    >
                      {plan.label}
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => approve(connection)}
                  disabled={working === connection.id}
                  className="flex-1 py-2.5 rounded-lg text-white text-xs font-bold border-none cursor-pointer disabled:opacity-50"
                  style={{ backgroundColor: "#418029" }}
                >
                  {working === connection.id ? "..." : "Approve & activate"}
                </button>
                <button
                  type="button"
                  onClick={() => reject(connection)}
                  disabled={working === connection.id}
                  className="flex-1 py-2.5 rounded-lg bg-white text-red-600 text-xs font-bold border border-red-200 cursor-pointer disabled:opacity-50"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}