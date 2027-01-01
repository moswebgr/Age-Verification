import test from "node:test";
import assert from "node:assert/strict";
import { randomToken, sha256, safeEqualHexOrBuffer, isValidOrigin } from "../src/security.js";

test("randomToken returns high-entropy URL-safe token", () => {
  const token = randomToken();
  assert.match(token, /^[A-Za-z0-9_-]{40,}$/);
});

test("sha256 credential comparison accepts only matching secrets", () => {
  const secret = "a-secret-that-is-never-shipped-to-browser";
  assert.equal(safeEqualHexOrBuffer(sha256(secret), secret), true);
  assert.equal(safeEqualHexOrBuffer(sha256(secret), "wrong-secret"), false);
  assert.equal(safeEqualHexOrBuffer(sha256(secret), ""), false);
});

test("origin validator accepts secure origins and local development", () => {
  assert.equal(isValidOrigin("https://social.example"), true);
  assert.equal(isValidOrigin("http://localhost:3000"), true);
  assert.equal(isValidOrigin("http://social.example"), false);
  assert.equal(isValidOrigin("https://social.example/path"), false);
  assert.equal(isValidOrigin("https://user:pass@social.example"), false);
});
