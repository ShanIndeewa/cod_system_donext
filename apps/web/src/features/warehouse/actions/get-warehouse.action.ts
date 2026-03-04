import { getClient } from "@/lib/rpc/client";
import { useQuery } from "@tanstack/react-query";
import type { GetAllWarehousesResponseT } from "core/zod";

export const useGetWarehouses = (params: {
  page?: number;
  limit?: number;
  sort?: "asc" | "desc";
  search?: string;
} = {}) => {
  const query = useQuery({
    queryKey: ["warehouses", params],
    queryFn: async (): Promise<GetAllWarehousesResponseT> => {
      const rpcClient = await getClient();

      const response = await rpcClient.api.warehouses.$get({
        query: params,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData?.message || "Failed to fetch warehouses");
      }

      const data = await response.json();
      return data;
    },
  });

  return query;
};
