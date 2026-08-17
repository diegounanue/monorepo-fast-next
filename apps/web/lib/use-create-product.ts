import { useMutation } from "@tanstack/react-query";
import { createProduct } from "./bff-client";

export function useCreateProduct() {
  return useMutation({
    mutationFn: createProduct,
  });
}
