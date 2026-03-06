import { getClient } from "@/lib/rpc/client";
import { useQuery } from "@tanstack/react-query";
import type { GetAllOrdersResponseT } from "core/zod";

export const useGetOrders = (
  params: {
    page?: number;
    limit?: number;
    sort?: "asc" | "desc";
    search?: string;
  } = {}
) => {
  return useQuery({
    queryKey: ["orders", params],
    queryFn: async (): Promise<GetAllOrdersResponseT> => {
      const rpcClient = await getClient();

      const response = await rpcClient.api.orders.$get({
        query: params,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error((errorData as any)?.message || "Failed to fetch orders");
      }

      return response.json();
    },
  });
};
