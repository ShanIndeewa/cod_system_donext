import { getClient } from "@/lib/rpc/client";
import { useQuery } from "@tanstack/react-query";
import type { SelectProductT } from "core/zod";

export const useGetProductById = (productId: string) => {
  const query = useQuery({
    queryKey: ["product", productId],
    queryFn: async (): Promise<SelectProductT> => {
      const rpcClient = await getClient();

      const response = await rpcClient.api.products[":id"].$get({
        param: { id: productId },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData?.message || "Failed to fetch product");
      }

      const product = await response.json();
      return product;
    },
    enabled: !!productId, // Only run query if productId is provided
  });

  return query;
};
