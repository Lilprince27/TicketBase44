import { ChevronRight, LoaderCircle } from "lucide-react";
import FeeTransferDetails from "@/components/account/FeeTransferDetails";
import useFeeTransfers from "@/components/account/useFeeTransfers";

export default function FeeTransferPicker({ title, onSelect }) {
  const { user, groups, loading, error } = useFeeTransfers();
  if (error) return <p role="alert" className="p-6 text-center">Could not load transfers: {error.message}</p>;
  if (loading) return <div role="status" className="flex justify-center gap-2 p-8"><LoaderCircle className="h-5 w-5 animate-spin" />Loading your transfers...</div>;
  const empty = groups.every(({ query }) => query.data.pages.every((page) => page.items.length === 0));
  return (
    <div className="mx-auto w-full max-w-lg p-5">
      <h1 className="mb-3 text-[15px] font-bold uppercase tracking-[0.1em]">{title}</h1>
      <p className="mb-5 text-sm opacity-80">Choose the ticket, event and recipient this fee applies to. Recipient details come from that transfer automatically.</p>
      {empty && <p className="py-8 text-center opacity-75">No transferred tickets yet.</p>}
      {groups.map(({ entity, title, query }) => (
        <section key={entity} className="mb-6">
          {query.data.pages.some((page) => page.items.length > 0) && <h2 className="mb-2 text-sm font-semibold opacity-70">{title}</h2>}
          {query.data.pages.flatMap((page) => page.items).map((record) => (
            <button key={record.id} type="button" onClick={() => onSelect({ entity, record, userId: user.id })}
              className="mb-3 flex w-full items-center justify-between gap-3 rounded-lg border border-fee-foreground/20 bg-transparent p-4 text-inherit">
              <FeeTransferDetails entity={entity} record={record} /><ChevronRight className="h-5 w-5 shrink-0 opacity-60" />
            </button>
          ))}
          {query.hasNextPage && <button type="button" disabled={query.isFetchingNextPage} onClick={() => query.fetchNextPage()}
            className="w-full rounded-lg border border-fee-foreground/30 p-3 text-sm disabled:opacity-50">{query.isFetchingNextPage ? "Loading..." : `Load more ${title.toLowerCase()}`}</button>}
        </section>
      ))}
    </div>
  );
}