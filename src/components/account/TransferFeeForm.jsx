import { CheckCircle2, LoaderCircle } from "lucide-react";
import useTransferFee from "@/components/account/useTransferFee";

export default function TransferFeeForm({ selection, kind, onChangeTicket, onClose }) {
  const fee = useTransferFee(selection, kind);
  const authorization = kind === "authorization";
  const action = authorization ? "AUTHORIZE" : "AUTHORIZE NAME CHANGE";
  const confirmTitle = authorization ? "Authorized" : "Name change authorized";
  return (
    <form onSubmit={fee.submit} className="mx-auto flex w-full max-w-lg flex-1 flex-col px-7 pb-[calc(env(safe-area-inset-bottom)+30px)] text-center">
      <h1 className="mb-9 mt-1 text-[15px] font-bold uppercase tracking-[0.1em]">
        {authorization ? "Authorize Processing" : "Name Change Processing"}
      </h1>

      {fee.loading ? (
        <div role="status" className="flex justify-center gap-2 py-8"><LoaderCircle className="h-5 w-5 animate-spin" />Loading fee...</div>
      ) : fee.done ? (
        <div role="status" className="flex flex-1 flex-col items-center justify-center">
          <CheckCircle2 className="mb-4 h-14 w-14" />
          <p className="text-xl font-bold">{confirmTitle}</p>
          <p className="mt-3 text-sm leading-6 opacity-80">
            {fee.emailed
              ? `A confirmation email has been sent to ${fee.recipientEmail}.`
              : fee.recipientEmail
                ? `The fee was saved, but the email to ${fee.recipientEmail} could not be delivered.`
                : "No email address is recorded for this transfer, so no confirmation email was sent."}
          </p>
          {fee.emailed === false && fee.emailError && <p className="mt-3 text-xs opacity-70">{fee.emailError}</p>}
        </div>
      ) : (
        <>
          <p className="text-[15px] leading-[1.9] text-fee-foreground/90">
            {authorization
              ? "Do you want to authorize the processing for this ticket to the email below for a fee of $"
              : "Do you want to authorize the name change for this ticket for a fee of $"}
            <input
              value={fee.amount}
              onChange={(event) => fee.changeAmount(event.target.value)}
              onClick={(event) => event.currentTarget.select()}
              disabled={fee.authorizing}
              inputMode="decimal"
              aria-label="Fee amount"
              placeholder="0.00"
              style={{ width: `${Math.max(4, fee.amount.length + 1)}ch`, maxWidth: "100%" }}
              className="mx-1 border-0 border-b border-dashed border-fee-foreground/50 bg-transparent px-1 text-center text-[15px] font-bold text-fee-foreground outline-none"
            />?
          </p>
          {!fee.valid && <p className="mt-2 text-sm">Enter a valid amount with up to two decimal places.</p>}

          <p className="mt-7 break-all text-base font-bold">{fee.recipientEmail || "No recipient email recorded"}</p>

          <p className="mt-7 text-[15px] leading-[1.9] text-fee-foreground/90">
            {authorization
              ? "The tickets will be permanently transferred and available in the recipient's account"
              : "The ticket holder name will be permanently changed and available in the recipient's account"}
          </p>

          <button type="button" onClick={onChangeTicket} disabled={fee.authorizing} className="mx-auto mt-7 text-sm font-semibold underline underline-offset-4 opacity-75 disabled:opacity-40">
            Change ticket
          </button>
        </>
      )}

      {fee.error && <p role="alert" className="mt-5 text-sm">Could not complete this request: {fee.error.message}</p>}

      <div className="mt-auto pt-8">
        {fee.done ? (
          <button type="button" onClick={onClose} className="w-full rounded-lg border border-fee-foreground/30 py-4 text-[15px] font-bold tracking-[0.12em]">
            DONE
          </button>
        ) : (
          <button type="submit" disabled={!fee.canSave} className="w-full rounded-lg bg-fee-action py-4 text-[15px] font-bold tracking-[0.12em] text-white disabled:opacity-50">
            {fee.authorizing ? "AUTHORIZING..." : action}
          </button>
        )}
      </div>
    </form>
  );
}