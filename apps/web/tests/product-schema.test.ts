import { describe, expect, it } from "vitest";
import { productSchema } from "@/lib/product-schema";

describe("productSchema", () => {
  it("accepts a valid name and price", () => {
    const result = productSchema.safeParse({ nombre: "Teclado", precio: 80 });

    expect(result.success).toBe(true);
  });

  it("rejects an empty name", () => {
    const result = productSchema.safeParse({ nombre: "   ", precio: 80 });

    expect(result.success).toBe(false);
  });

  it("rejects a non-positive price", () => {
    const result = productSchema.safeParse({ nombre: "Teclado", precio: 0 });

    expect(result.success).toBe(false);
  });

  it("rejects a price with more than 2 decimal places", () => {
    const result = productSchema.safeParse({ nombre: "Teclado", precio: 80.123 });

    expect(result.success).toBe(false);
  });

  it("accepts a price with exactly 2 decimal places", () => {
    const result = productSchema.safeParse({ nombre: "Teclado", precio: 80.12 });

    expect(result.success).toBe(true);
  });
});
