import { LoaderCircle } from "lucide-react";
import FeeTransferDetails from "@/components/account/FeeTransferDetails";
import useTransferFee from "@/components/account/useTransferFee";

export default function TransferFeeForm({ selection, kind, onChangeTicket }) {
  const fee = useTransferFee(selection, kind);
  const authorization = kind === "authorization";
  return (
    <form onSubmit={fee.submit} className="mx-auto flex w-full max-w-lg flex-1 flex-col px-7 pb-8 text-center">
      <h2 className="mb-8 mt-4 text-sm font-bold uppercase tracking-widest">{authorization ? "Authorize Processing" : "Name Change Processing"}</h2>
      {fee.loading ? <div role="status" className="flex justify-center gap-2 py-8"><LoaderCircle className="h-5 w-5 animate-spin" />Loading fee...</div> : (
        <>
          <p className="text-base leading-8 text-fee-foreground/90">
            {authorization ? "Do you want to authorize the processing for this ticket for a fee of $" : "Do you want to authorize the name change for this ticket for a fee of $"}
            <input value={fee.amount} onChange={(event) => fee.changeAmount(event.target.value)} onClick={(event) => event.currentTarget.select()}
              disabled={fee.saving} inputMode="decimal" aria-label="Fee amount" placeholder="0.00"
              style={{ width: `${Math.max(4, fee.amount.length + 1)}ch`, maxWidth: "100%" }}
              className="mx-1 border-0 border-b border-dashed border-fee-foreground/50 bg-transparent px-1 text-center text-base font-bold text-fee-foreground outline-none" />?
          </p>
          {!fee.valid && <p className="mt-2 text-sm">Enter a valid amount with up to two decimal places.</p>}
          <div className="my-6 rounded-lg border border-fee-foreground/20 p-4">
            <FeeTransferDetails entity={selection.entity} record={selection.record} />
            <button type="button" onClick={onChangeTicket} disabled={fee.saving} className="mt-4 text-sm font-semibold underline underline-offset-4 disabled:opacity-50">Change ticket</button>
          </div>
          <p className="mb-6 text-sm leading-6 opacity-80">This fee is saved only for the selected ticket and recipient.</p>
        </>
      )}
      {fee.error && <p role="alert" className="mb-4 text-sm">Could not save or load this fee: {fee.error.message}</p>}
      <div className="mt-auto pt-5">
        {fee.saved && <p role="status" className="mb-4 text-sm">Fee saved for this ticket.</p>}
        <button type="submit" disabled={!fee.canSave} className="w-full rounded-lg bg-fee-action py-4 text-sm font-bold tracking-widest text-fee-foreground disabled:opacity-50">{fee.saving ? "SAVING..." : "SAVE FEE"}</button>
      </div>
    </form>
  );
}