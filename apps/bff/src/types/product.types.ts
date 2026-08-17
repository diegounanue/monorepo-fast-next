import type { FromSchema } from "json-schema-to-ts";
import type { newProductSchema, productSchema } from "../schemas/product.schema.js";

export type NewProduct = FromSchema<typeof newProductSchema>;
export type Product = FromSchema<typeof productSchema>;
