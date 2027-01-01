import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export function randomToken(bytes = 32) {
  return randomBytes(bytes).toString("base64url");
}

export function sha256(value) {
  return createHash("sha256").update(value, "utf8").digest();
}

export function safeEqualHexOrBuffer(expected, supplied) {
  if (!supplied) return false;
  const actualHash = sha256(supplied);
  const expectedBuffer = Buffer.isBuffer(expected) ? expected : Buffer.from(expected);
  return expectedBuffer.length === actualHash.length && timingSafeEqual(expectedBuffer, actualHash);
}

export function isValidOrigin(value) {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.hostname === "localhost") &&
      url.origin === value.replace(/\/$/, "") &&
      !url.username && !url.password;
  } catch {
    return false;
  }
}
