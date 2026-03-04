import { getClient } from "@/lib/rpc/client";
import { useQuery } from "@tanstack/react-query";
import type { SelectWarehouseT } from "core/zod";

export const useGetWarehouseById = (warehouseId: string) => {
  const query = useQuery({
    queryKey: ["warehouse", warehouseId],
    queryFn: async (): Promise<SelectWarehouseT> => {
      const rpcClient = await getClient();

      const response = await rpcClient.api.warehouses[":id"].$get({
        param: { id: warehouseId },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData?.message || "Failed to fetch warehouse");
      }

      const warehouse = await response.json();
      return warehouse;
    },
    enabled: !!warehouseId, // Only run query if warehouseId is provided
  });

  return query;
};
