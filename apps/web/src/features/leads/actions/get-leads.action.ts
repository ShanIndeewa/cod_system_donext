import { getClient } from "@/lib/rpc/client";
import { useQuery } from "@tanstack/react-query";
import type { GetAllLeadsResponseT } from "core/zod";

export const useGetLeads = (params: {
  page?: number;
  limit?: number;
  sort?: "asc" | "desc";
  search?: string;
} = {}) => {
  const query = useQuery({
    queryKey: ["leads", params],
    queryFn: async (): Promise<GetAllLeadsResponseT> => {
      const rpcClient = await getClient();

      const response = await rpcClient.api.leads.$get({
        query: params,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData?.message || "Failed to fetch leads");
      }

      const data = await response.json();
      return data;
    },
  });

  return query;
};
