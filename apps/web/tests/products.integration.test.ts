import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../bff/src/app";
import { createProduct, getProducts } from "@/lib/bff-client";

describe("products integration (real in-process BFF)", () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeAll(async () => {
    app = await buildApp();
    await app.listen({ port: 0, host: "127.0.0.1" });
    const address = app.server.address();
    if (address === null || typeof address === "string") {
      throw new Error("Expected the BFF to listen on a TCP port");
    }
    process.env.BFF_URL = `http://127.0.0.1:${address.port}`;
  });

  afterAll(async () => {
    await app.close();
  });

  it("returns the seeded catalog from getProducts()", async () => {
    const products = await getProducts();

    expect(products).toEqual([
      { id: 1, nombre: "Teclado Mecánico", precio: 80 },
      { id: 2, nombre: "Mouse Inalámbrico", precio: 45 },
    ]);
  });

  it("reflects a newly created product in a subsequent getProducts() call", async () => {
    await createProduct({ nombre: "Monitor 4K", precio: 350 });

    const products = await getProducts();

    expect(products).toContainEqual(
      expect.objectContaining({ nombre: "Monitor 4K", precio: 350 }),
    );
  });
});
