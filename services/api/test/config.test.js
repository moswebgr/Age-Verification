import test from "node:test";
import assert from "node:assert/strict";
import { validateRuntimeConfig, assertRuntimeConfig } from "../src/config.js";

const base = {
  NODE_ENV: "production",
  DATABASE_URL: "postgres://ageverify:secret@db.example/ageverify",
  PUBLIC_BASE_URL: "https://verify.example",
  INTERNAL_VERIFIER_TOKEN: "a".repeat(48),
};

test("accepts a minimally secure production configuration", () => {
  assert.deepEqual(validateRuntimeConfig(base), []);
  assert.doesNotThrow(() => assertRuntimeConfig(base));
});

test("rejects insecure or incomplete production settings", () => {
  const errors = validateRuntimeConfig({
    ...base,
    PUBLIC_BASE_URL: "http://verify.example",
    INTERNAL_VERIFIER_TOKEN: "short",
    ENABLE_DEMO_VERIFIER: "true",
  });
  assert.equal(errors.length, 3);
});

test("rejects malformed database URLs", () => {
  assert.ok(validateRuntimeConfig({ ...base, DATABASE_URL: "sqlite://local.db" })
    .some((error) => error.includes("DATABASE_URL")));
});

test("does not apply production-only URL and secret rules in development", () => {
  assert.deepEqual(validateRuntimeConfig({
    NODE_ENV: "development",
    DATABASE_URL: "postgres://localhost/ageverify",
  }), []);
});
