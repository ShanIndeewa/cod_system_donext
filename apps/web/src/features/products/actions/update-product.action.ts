import { getClient } from "@/lib/rpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UpdateProductT, SelectProductT } from "core/zod";

export const useUpdateProduct = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      productId,
      data,
    }: {
      productId: string;
      data: UpdateProductT;
    }) => {
      const rpcClient = await getClient();

      const cleanedData = Object.fromEntries(
        Object.entries(data as Record<string, unknown>).filter(([, value]) => value !== undefined)
      );

      const response = await rpcClient.api.products[":id"].$patch({
        param: { id: productId },
        json: cleanedData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData?.message || "Failed to update product");
      }

      const updated: SelectProductT = await response.json();
      return updated;
    },
    onSuccess: (updated: SelectProductT) => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["product", updated.id] });
    },
  });

  return mutation;
};
