import { useState } from "react";
import { Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import YearWrapped from "./YearWrapped";

export default function YearWrappedButton({ userEmail, displayName }) {
  const [open, setOpen] = useState(false);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);

  const year = new Date().getFullYear();

  const openWrapped = async () => {
    if (!userEmail) return;
    setLoading(true);
    const list = await base44.entities.Ticket.filter({ owner_email: userEmail }).catch(() => []);
    setTickets(list || []);
    setLoading(false);
    setOpen(true);
  };

  return (
    <>
      <button
        onClick={openWrapped}
        className="w-full py-4 rounded-lg font-bold text-base border-2 cursor-pointer mb-3 flex items-center justify-center gap-2"
        style={{ color: "#003057", borderColor: "#003057", background: "white" }}
      >
        <Sparkles size={18} />
        {loading ? "Loading your year…" : `Your ${year} Wrapped`}
      </button>

      {open && (
        <YearWrapped
          tickets={tickets}
          displayName={displayName}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}