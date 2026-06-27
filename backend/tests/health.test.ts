import { describe, it, before } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

process.env.JWT_SECRET =
  process.env.JWT_SECRET || "test-secret-for-ci-minimum-32-characters";

import { createApp } from "../src/app";
import type { Express } from "express";

describe("HTTP health endpoints", () => {
  let app: Express;

  before(() => {
    app = createApp();
  });

  it("GET /health returns 200", async () => {
    const response = await request(app).get("/health");

    assert.equal(response.status, 200);
    assert.equal(response.body.status, true);
    assert.equal(response.body.message, "OK");
    assert.ok(response.body.data.uptime >= 0);
  });

  it("GET /api-docs.json returns OpenAPI spec", async () => {
    const response = await request(app).get("/api-docs.json");

    assert.equal(response.status, 200);
    assert.equal(response.body.openapi, "3.0.3");
    assert.equal(response.body.info.title, "SAM Amman API");
    assert.ok(response.body.paths["/health"]);
  });

  it("GET / returns welcome payload", async () => {
    const response = await request(app).get("/");

    assert.equal(response.status, 200);
    assert.equal(response.body.message, "Successfully");
  });

  it("unknown route returns 404 JSON", async () => {
    const response = await request(app).get("/does-not-exist");

    assert.equal(response.status, 404);
    assert.equal(response.body.status, false);
  });
});

describe("Auth validation", () => {
  let app: Express;

  before(() => {
    app = createApp();
  });

  it("POST /api/v1/login/user rejects empty body", async () => {
    const response = await request(app)
      .post("/api/v1/login/user")
      .send({})
      .set("Content-Type", "application/json");

    assert.equal(response.status, 400);
    assert.equal(response.body.status, false);
  });

  it("POST /api/v1/login/user rejects invalid credential enum", async () => {
    const response = await request(app)
      .post("/api/v1/login/user")
      .send({
        username: "admin",
        password: "secret",
        credential: "Root",
      })
      .set("Content-Type", "application/json");

    assert.equal(response.status, 400);
    assert.equal(response.body.status, false);
  });
});
