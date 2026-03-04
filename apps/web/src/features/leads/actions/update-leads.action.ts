import { getClient } from "@/lib/rpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UpdateLeadT, SelectLeadT } from "core/zod";

export const useUpdateLead = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      leadId,
      data,
    }: {
      leadId: string;
      data: UpdateLeadT;
    }) => {
      const rpcClient = await getClient();

      const cleanedData = Object.fromEntries(
        Object.entries(data as Record<string, unknown>).filter(([, value]) => value !== undefined)
      );

      const response = await rpcClient.api.leads[":id"].$patch({
        param: { id: leadId },
        json: cleanedData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData?.message || "Failed to update lead");
      }

      const updated: SelectLeadT = await response.json();
      return updated;
    },
    onSuccess: (updated: SelectLeadT) => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      queryClient.invalidateQueries({ queryKey: ["lead", updated.id] });
    },
  });

  return mutation;
};
