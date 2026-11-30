import { useEffect } from "react";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import loadFeeTransfers from "@/lib/loadFeeTransfers";

export default function useFeeTransfers() {
  const queryClient = useQueryClient();
  const user = useQuery({ queryKey: ["fee-settings-user"], queryFn: () => base44.auth.me() });
  const transfers = useInfiniteQuery({
    queryKey: ["fee-settings-recent-history", user.data?.id],
    enabled: Boolean(user.data),
    initialPageParam: null,
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    queryFn: ({ pageParam }) => loadFeeTransfers(user.data.email, pageParam),
    getNextPageParam: (page) => page.has_more ? page.next_cursor : undefined,
  });
  useEffect(() => {
    if (!user.data) return;
    const refresh = () => queryClient.invalidateQueries({ queryKey: ["fee-settings-recent-history", user.data.id] });
    const subscriptions = ["SharedTicket", "TicketTransfer", "TicketHistory"].map((entity) =>
      base44.entities[entity].subscribe(refresh),
    );
    return () => subscriptions.forEach((unsubscribe) => unsubscribe());
  }, [user.data?.id, queryClient]);
  return {
    user: user.data,
    loading: user.isPending || transfers.isPending,
    error: user.error || transfers.error,
    transfers,
    items: transfers.data?.pages.flatMap((page) => page.items) || [],
  };
}