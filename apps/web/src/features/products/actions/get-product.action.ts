import { getClient } from "@/lib/rpc/client";
import { useQuery } from "@tanstack/react-query";
import type { GetAllProductsResponseT } from "core/zod";

export const useGetProducts = (params: {
  page?: number;
  limit?: number;
  sort?: "asc" | "desc";
  search?: string;
} = {}) => {
  const query = useQuery({
    queryKey: ["products", params],
    queryFn: async (): Promise<GetAllProductsResponseT> => {
      const rpcClient = await getClient();

      const response = await rpcClient.api.products.$get({
        query: params,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData?.message || "Failed to fetch products");
      }

      const data = await response.json();
      return data;
    },
  });

  return query;
};
