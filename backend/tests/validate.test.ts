import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";

const loginBody = z.object({
  username: z.string().trim().min(1, "username is required"),
  password: z.string().min(1, "password is required"),
  credential: z.enum(["Operator", "Admin", "Superadmin"]),
});

describe("auth validation schemas", () => {
  it("accepts valid login payload", () => {
    const result = loginBody.safeParse({
      username: "admin",
      password: "secret123",
      credential: "Admin",
    });

    assert.equal(result.success, true);
  });

  it("rejects empty username", () => {
    const result = loginBody.safeParse({
      username: "",
      password: "secret123",
      credential: "Admin",
    });

    assert.equal(result.success, false);
  });

  it("rejects invalid credential", () => {
    const result = loginBody.safeParse({
      username: "admin",
      password: "secret123",
      credential: "Root",
    });

    assert.equal(result.success, false);
  });
});

describe("schedule validation schemas", () => {
  const createScheduleBody = z.object({
    samIds: z.array(z.string().trim().min(1)).min(1),
    startTime: z.string().trim().min(1),
    type: z.enum(["daily", "12h"]),
  });

  it("accepts valid schedule payload", () => {
    const result = createScheduleBody.safeParse({
      samIds: ["SAM01"],
      startTime: "23:00:00",
      type: "daily",
    });
    assert.equal(result.success, true);
  });

  it("rejects invalid schedule type", () => {
    const result = createScheduleBody.safeParse({
      samIds: ["SAM01"],
      startTime: "23:00:00",
      type: "12hours",
    });
    assert.equal(result.success, false);
  });
});
