import assert from "node:assert/strict";
import { test } from "node:test";
import { buildApp } from "../app.js";

test("GET /api/products returns the current catalog", async () => {
  const app = await buildApp();
  const response = await app.inject({ method: "GET", url: "/api/products" });

  assert.equal(response.statusCode, 200);
  const products = response.json();
  assert.ok(Array.isArray(products));
  assert.ok(products.length > 0);
  assert.equal(typeof products[0].nombre, "string");
  assert.equal(typeof products[0].precio, "number");
});

test("POST /api/products creates a product with valid input", async () => {
  const app = await buildApp();
  const response = await app.inject({
    method: "POST",
    url: "/api/products",
    payload: { nombre: "Monitor", precio: 199.99 },
  });

  assert.equal(response.statusCode, 201);
  const product = response.json();
  assert.equal(product.nombre, "Monitor");
  assert.equal(product.precio, 199.99);
});

test("POST /api/products rejects a missing nombre", async () => {
  const app = await buildApp();
  const response = await app.inject({
    method: "POST",
    url: "/api/products",
    payload: { precio: 10 },
  });

  assert.equal(response.statusCode, 400);
});

test("POST /api/products rejects a non-positive precio", async () => {
  const app = await buildApp();
  const response = await app.inject({
    method: "POST",
    url: "/api/products",
    payload: { nombre: "Silla", precio: -5 },
  });

  assert.equal(response.statusCode, 400);
});

test("POST /api/products strips unexpected extra fields instead of persisting them", async () => {
  const app = await buildApp();
  const response = await app.inject({
    method: "POST",
    url: "/api/products",
    payload: { nombre: "Silla", precio: 10, extra: "nope" },
  });

  assert.equal(response.statusCode, 201);
  const product = response.json();
  assert.equal("extra" in product, false);
});
