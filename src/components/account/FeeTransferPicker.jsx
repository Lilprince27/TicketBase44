import { ChevronRight, LoaderCircle } from "lucide-react";
import FeeTransferDetails from "@/components/account/FeeTransferDetails";
import useFeeTransfers from "@/components/account/useFeeTransfers";

export default function FeeTransferPicker({ title, onSelect }) {
  const { user, items, transfers, loading, error } = useFeeTransfers();
  if (error) return <p role="alert" className="p-6 text-center">Could not load transfers: {error.message}</p>;
  if (loading) return <div role="status" className="flex justify-center gap-2 p-8"><LoaderCircle className="h-5 w-5 animate-spin" />Loading your recent transfers...</div>;
  return (
    <div className="mx-auto w-full max-w-lg p-5">
      <h1 className="mb-3 text-[15px] font-bold uppercase tracking-[0.1em]">{title}</h1>
      <p className="mb-5 text-sm opacity-80">Choose a recent transfer below, newest first. Recipient email and phone come from that transfer automatically. Deleted history and cancelled transfers are excluded.</p>
      <h2 className="mb-2 text-sm font-semibold opacity-70">Recent transfers</h2>
      {!items.length && <p className="py-8 text-center opacity-75">{transfers.hasNextPage ? "No current transfers in this part of your history." : "No current transfers in your retained history."}</p>}
      {items.map(({ entity, record, history }) => (
        <button key={`${entity}:${record.id}`} type="button"
          onClick={() => onSelect({ entity, record, history, userId: user.id, userEmail: user.email })}
          className="mb-3 flex w-full items-center justify-between gap-3 rounded-lg border border-fee-foreground/20 bg-transparent p-4 text-inherit">
          <FeeTransferDetails entity={entity} record={record} history={history} /><ChevronRight className="h-5 w-5 shrink-0 opacity-60" />
        </button>
      ))}
      {transfers.hasNextPage && <button type="button" disabled={transfers.isFetchingNextPage} onClick={() => transfers.fetchNextPage()}
        className="w-full rounded-lg border border-fee-foreground/30 p-3 text-sm disabled:opacity-50">{transfers.isFetchingNextPage ? "Loading..." : "Load more transfers"}</button>}
    </div>
  );
}