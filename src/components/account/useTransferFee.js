import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { buildTicketAuthorizedEmail } from "@/lib/ticketAuthorizedEmail";
import { sendEmailWithRetry } from "@/lib/sendEmailWithRetry";
import { resolveProfileName, firstRealName } from "@/lib/profileName";

/**
 * One fee setting per transferred ticket, so a sender can authorize different
 * tickets for different recipients and events. Authorizing saves the fee and
 * emails the confirmation to that transfer's recipient.
 */
export default function useTransferFee(selection, kind) {
  const { entity, record, userId } = selection;
  const field = kind === "authorization" ? "authorization_fee" : "name_change_fee";
  const recipientEmail = record.recipient_email || (entity === "SharedTicket" ? record.accepted_by : "");
  const queryClient = useQueryClient();
  const queryKey = ["transfer-fee-setting", userId, entity, record.id];
  const [amount, setAmount] = useState("");
  const setting = useQuery({
    queryKey,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const page = await base44.entities.TransferFeeSetting.filter(
        { created_by_id: userId, transfer_entity: entity, transfer_id: record.id },
        { sort: "-created_date", limit: 1 },
      );
      return page.items[0] || null;
    },
  });
  useEffect(() => {
    if (setting.isSuccess) setAmount(Number(setting.data?.[field] ?? 0).toFixed(2));
  }, [setting.isSuccess, setting.data, field]);

  const mutation = useMutation({
    mutationFn: async (value) => {
      const saved = setting.data
        ? await base44.entities.TransferFeeSetting.update(setting.data.id, { [field]: value })
        : await base44.entities.TransferFeeSetting.create({ transfer_entity: entity, transfer_id: record.id, [field]: value });
      if (!recipientEmail) return { saved, emailed: false };
      const ticket = JSON.parse(record.ticket_snapshot || "{}");
      const profileName = await resolveProfileName(recipientEmail);
      const { subject, html } = buildTicketAuthorizedEmail({
        ticket,
        kind,
        recipientName: firstRealName(profileName, record.recipient_name, ticket.recipient_name),
        recipientFullName: profileName || record.recipient_name || ticket.recipient_name || "",
        ticketCount: record.ticket_count || 1,
        recipientEmail,
        fee: value,
        initiatedDate: record.created_date,
      });
      const result = await sendEmailWithRetry({ to: recipientEmail, subject, body: html });
      return { saved, emailed: result.ok, emailError: result.error };
    },
    onSuccess: ({ saved }) => queryClient.setQueryData(queryKey, saved),
  });

  const valid = /^\d+(\.\d{0,2})?$/.test(amount.trim()) && Number.isFinite(Number(amount)) && Number(amount) >= 0;
  return {
    amount, valid, recipientEmail,
    loading: setting.isPending,
    authorizing: mutation.isPending,
    done: mutation.isSuccess,
    emailed: mutation.data?.emailed,
    emailError: mutation.data?.emailError,
    error: setting.error || mutation.error,
    canSave: setting.isSuccess && valid && !mutation.isPending,
    changeAmount: (value) => { setAmount(value); mutation.reset(); },
    submit: (event) => {
      event.preventDefault();
      if (setting.isSuccess && valid && !mutation.isPending) mutation.mutate(Number(amount.trim()));
    },
  };
}