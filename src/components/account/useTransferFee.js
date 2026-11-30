import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export default function useTransferFee(selection, kind) {
  const { entity, record, userId } = selection;
  const field = kind === "authorization" ? "authorization_fee" : "name_change_fee";
  const queryClient = useQueryClient();
  const queryKey = ["transfer-fee-setting", userId, entity, record.id];
  const [amount, setAmount] = useState("");
  const [saved, setSaved] = useState(false);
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
    mutationFn: (value) => setting.data
      ? base44.entities.TransferFeeSetting.update(setting.data.id, { [field]: value })
      : base44.entities.TransferFeeSetting.create({ transfer_entity: entity, transfer_id: record.id, [field]: value }),
    onSuccess: (result) => {
      queryClient.setQueryData(queryKey, result);
      setSaved(true);
    },
  });
  const valid = /^\d+(\.\d{0,2})?$/.test(amount.trim()) && Number.isFinite(Number(amount)) && Number(amount) >= 0;
  return {
    amount, saved, valid,
    loading: setting.isPending,
    saving: mutation.isPending,
    error: setting.error || mutation.error,
    canSave: setting.isSuccess && valid && !mutation.isPending,
    changeAmount: (value) => { setAmount(value); setSaved(false); mutation.reset(); },
    submit: (event) => {
      event.preventDefault();
      if (setting.isSuccess && valid && !mutation.isPending) mutation.mutate(Number(amount.trim()));
    },
  };
}