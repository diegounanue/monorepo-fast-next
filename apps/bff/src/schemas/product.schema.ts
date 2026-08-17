export const newProductSchema = {
  type: "object",
  properties: {
    nombre: { type: "string", minLength: 1 },
    precio: { type: "number", exclusiveMinimum: 0 },
  },
  required: ["nombre", "precio"],
  additionalProperties: false,
} as const;

export const productSchema = {
  type: "object",
  properties: {
    id: { type: "number" },
    nombre: { type: "string" },
    precio: { type: "number" },
  },
  required: ["id", "nombre", "precio"],
  additionalProperties: false,
} as const;

export const productListSchema = {
  type: "array",
  items: productSchema,
} as const;
