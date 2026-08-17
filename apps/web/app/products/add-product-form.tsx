"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, TextField } from "@repo/ui";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { productSchema, type ProductFormValues } from "@/lib/product-schema";
import { useCreateProduct } from "@/lib/use-create-product";
import styles from "./products.module.css";

export function AddProductForm() {
  const router = useRouter();
  const { mutate, isPending, isError } = useCreateProduct();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
  });

  function onSubmit(values: ProductFormValues) {
    mutate(values, {
      onSuccess: () => {
        reset();
        router.refresh();
      },
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={styles.formCard}>
      <div className={styles.formFields}>
        <TextField label="Nombre" {...register("nombre")} error={errors.nombre?.message} />
        <TextField
          label="Precio"
          type="number"
          step="0.01"
          {...register("precio", { valueAsNumber: true })}
          error={errors.precio?.message}
        />
      </div>
      {isError ? (
        <p role="alert" className={styles.formError}>
          No se pudo crear el producto. Intenta de nuevo.
        </p>
      ) : null}
      <Button type="submit" disabled={isPending}>
        Agregar producto
      </Button>
    </form>
  );
}
