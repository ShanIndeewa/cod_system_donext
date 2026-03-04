import { getClient } from "@/lib/rpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UpdateWarehouseT, SelectWarehouseT } from "core/zod";

export const useUpdateWarehouse = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      warehouseId,
      data,
    }: {
      warehouseId: string;
      data: UpdateWarehouseT;
    }) => {
      const rpcClient = await getClient();

      const cleanedData = Object.fromEntries(
        Object.entries(data as Record<string, unknown>).filter(([, value]) => value !== undefined)
      );

      const response = await rpcClient.api.warehouses[":id"].$patch({
        param: { id: warehouseId },
        json: cleanedData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData?.message || "Failed to update warehouse");
      }

      const updated: SelectWarehouseT = await response.json();
      return updated;
    },
    onSuccess: (updated: SelectWarehouseT) => {
      queryClient.invalidateQueries({ queryKey: ["warehouses"] });
      queryClient.invalidateQueries({ queryKey: ["warehouse", updated.id] });
    },
  });

  return mutation;
};
