import { getClient } from "@/lib/rpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useDeleteWarehouse = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (id: string) => {
      const rpcClient = await getClient();

      const response = await rpcClient.api.warehouses[":id"].$delete({
        param: { id },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData?.message || "Failed to delete warehouse");
      }

      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["warehouses"]);
    },
  });

  return mutation;
};
