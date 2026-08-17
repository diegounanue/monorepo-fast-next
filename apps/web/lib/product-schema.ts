import { z } from "zod";

function isAtMostTwoDecimals(value: number): boolean {
  return Math.round(value * 100) / 100 === value;
}

export const productSchema = z.object({
  nombre: z.string().trim().min(1, "El nombre es obligatorio"),
  precio: z
    .number({ invalid_type_error: "El precio debe ser un número" })
    .positive("El precio debe ser mayor a 0")
    .refine(isAtMostTwoDecimals, "El precio admite hasta 2 decimales"),
});

export type ProductFormValues = z.infer<typeof productSchema>;
