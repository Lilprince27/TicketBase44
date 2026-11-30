import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export default function useFeeTransfers() {
  const user = useQuery({ queryKey: ["fee-settings-user"], queryFn: () => base44.auth.me() });
  const options = (entity, ownerField) => ({
    queryKey: ["fee-settings-transfers", entity, user.data?.id],
    enabled: Boolean(user.data),
    initialPageParam: null,
    queryFn: ({ pageParam }) => base44.entities[entity].filter(
      { [ownerField]: user.data.email },
      { sort: "-created_date", limit: 25, ...(pageParam ? { cursor: pageParam } : {}) },
    ),
    getNextPageParam: (page) => page.has_more ? page.next_cursor : undefined,
  });
  const shares = useInfiniteQuery(options("SharedTicket", "owner_email"));
  const transfers = useInfiniteQuery(options("TicketTransfer", "sender_email"));
  return {
    user: user.data,
    loading: user.isPending || shares.isPending || transfers.isPending,
    error: user.error || shares.error || transfers.error,
    groups: [
      { entity: "SharedTicket", title: "Shared tickets", query: shares },
      { entity: "TicketTransfer", title: "Ticket transfers", query: transfers },
    ],
  };
}