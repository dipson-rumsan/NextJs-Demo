"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchProducts, fetchProductById, createProduct, updateProduct, deleteProduct } from "@/services/product";

export const useProductsQuery = () => {
  return useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
  });
};

export const useProductByIdQuery = (id: string | number) => {
  const queryClient = useQueryClient();
  
  return useQuery({
    queryKey: ["product", id],
    queryFn: () => fetchProductById(id),
    initialData: () => {
      const products = queryClient.getQueryData(["products"]);
      if (Array.isArray(products)) {
        return products.filter((product: any) => product.id === id)[0];
      }
      return undefined;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useCreateProductMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProduct,
    onMutate: async (newProduct) => {
      // Cancel outgoing queries
      await queryClient.cancelQueries({ queryKey: ["products"] });

      // Get previous data
      const previousData = queryClient.getQueryData(["products"]);

      // Create temporary ID for optimistic update
      const tempProduct = {
        ...newProduct,
        id: `temp-${Date.now()}`,
      };

      // Optimistically update cache with new product
      if (previousData) {
        queryClient.setQueryData(["products"], (old: any) => ({
          ...old,
          data: {
            ...old.data,
            products: [...(old.data?.products || []), tempProduct],
          },
        }));
      }

      return { previousData, tempProduct };
    },
    onSuccess: (response, variables, context: any) => {
      // Handle Promise.all response structure
      let realProduct = response?.data;
      
      if (Array.isArray(response)) {
        // If response is array of promises, get the first fulfilled value
        const fulfilledItem = response.find((item: any) => item.status === "fulfilled");
        realProduct = fulfilledItem?.value?.data || fulfilledItem?.value;
      }
      
      if (realProduct && context?.tempProduct) {
        queryClient.setQueryData(["products"], (old: any) => ({
          ...old,
          data: {
            ...old.data,
            products: (old.data?.products || []).map((product: any) =>
              product.id === context.tempProduct.id ? realProduct : product
            ),
          },
        }));
      }
    },
    onError: (err, newProduct, context: any) => {
      if (context?.previousData) {
        queryClient.setQueryData(["products"], context.previousData);
      }
    },
  });
};

export const useUpdateProductMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      updateProduct(id, data),
    onMutate: async (variables) => {
      // Cancel outgoing queries
      await queryClient.cancelQueries({ queryKey: ["products"] });

      // Get previous data
      const previousData = queryClient.getQueryData(["products"]);

      // Optimistically update cache
      if (previousData) {
        queryClient.setQueryData(["products"], (old: any) => ({
          ...old,
          data: {
            ...old.data,
            products: (old.data?.products || []).map((product: any) =>
              product.id === variables.id ? { ...product, ...variables.data } : product
            ),
          },
        }));
      }

      return { previousData };
    },
    onError: (err, variables, context: any) => {
      if (context?.previousData) {
        queryClient.setQueryData(["products"], context.previousData);
      }
    },
  });
};

export const useDeleteProductMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteProduct,
    onMutate: async (productId) => {
      // Cancel outgoing queries
      await queryClient.cancelQueries({ queryKey: ["products"] });

      // Get previous data
      const previousData = queryClient.getQueryData(["products"]);

      // Optimistically update cache by removing product
      if (previousData) {
        queryClient.setQueryData(["products"], (old: any) => ({
          ...old,
          data: {
            ...old.data,
            products: (old.data?.products || []).filter((product: any) => product.id !== productId),
          },
        }));
      }

      return { previousData };
    },
    onSuccess: () => {
      // Keep the optimistic update - no need to refetch
    },
    onError: (err, productId, context: any) => {
      if (context?.previousData) {
        queryClient.setQueryData(["products"], context.previousData);
      }
    },
  });
};;
