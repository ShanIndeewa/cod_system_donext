import { getClient } from "@/lib/rpc/client";
import { useQuery } from "@tanstack/react-query";
import type { SelectLeadT } from "core/zod";

export const useGetLeadById = (leadId: string) => {
  const query = useQuery({
    queryKey: ["lead", leadId],
    queryFn: async (): Promise<SelectLeadT> => {
      const rpcClient = await getClient();

      const response = await rpcClient.api.leads[":id"].$get({
        param: { id: leadId },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData?.message || "Failed to fetch lead");
      }

      const lead = await response.json();
      return lead;
    },
    enabled: !!leadId, // Only run query if leadId is provided
  });

  return query;
};
