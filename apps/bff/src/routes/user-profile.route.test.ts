import assert from "node:assert/strict";
import { test } from "node:test";
import { buildApp } from "../app.js";

test("GET /api/user-profile returns 401 when Authorization header is missing", async () => {
  const app = await buildApp();
  const response = await app.inject({ method: "GET", url: "/api/user-profile" });

  assert.equal(response.statusCode, 401);
});

test("GET /api/user-profile returns the user and fiscal status shape", async () => {
  const app = await buildApp();
  const response = await app.inject({
    method: "GET",
    url: "/api/user-profile",
    headers: { authorization: "Bearer test-token" },
  });

  assert.equal(response.statusCode, 200);
  const body = response.json();
  assert.equal(typeof body.user.id, "string");
  assert.equal(typeof body.user.email, "string");
  assert.equal(typeof body.fiscalStatus.taxId, "string");
  assert.equal(typeof body.fiscalStatus.lastFiledYear, "number");
});
