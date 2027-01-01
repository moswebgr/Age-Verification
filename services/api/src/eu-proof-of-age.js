import { createAvDcApiRequest, verifyAvDcApiResponse } from "@openeudi/openid4vp";

/**
 * Build one EU Proof of Age Digital Credentials API request.
 * Persist encryptionInfo and recipientPrivateJwk in a protected, single-use
 * server-side session store. Never send recipientPrivateJwk to a browser or log it.
 */
export async function createEuProofOfAgeRequest({ ageThreshold = 18 } = {}) {
  if (!Number.isInteger(ageThreshold) || ageThreshold < 1 || ageThreshold > 120) {
    throw new TypeError("ageThreshold must be an integer between 1 and 120");
  }
  const request = await createAvDcApiRequest({ ageThreshold });
  return Object.freeze({
    protocol: request.request.protocol,
    data: request.request.data,
    encryptionInfo: request.encryptionInfo,
    recipientPrivateJwk: request.recipientPrivateJwk,
    ageThreshold: request.ageThreshold,
  });
}

/**
 * Verify a response using the EU AV profile. trustStore MUST be built from
 * the Commission authenticated Age Verification Trusted List.
 * origin must come from the relying-party record stored with the session,
 * never from the incoming response.
 */
export async function verifyEuProofOfAgeResponse({
  response, origin, encryptionInfo, recipientPrivateJwk, ageThreshold, trustStore,
}) {
  if (!response || typeof response !== "object" ||
      typeof response.protocol !== "string" || response.data == null) {
    throw new TypeError("Malformed Digital Credentials API response");
  }
  if (typeof origin !== "string" || !origin.startsWith("https://")) {
    throw new TypeError("A configured HTTPS relying-party origin is required");
  }
  if (!encryptionInfo || !recipientPrivateJwk || !trustStore) {
    throw new Error("EU verifier trust or single-use session context is unavailable");
  }
  if (!Number.isInteger(ageThreshold) || ageThreshold < 1 || ageThreshold > 120) {
    throw new TypeError("Invalid age threshold in verification session");
  }
  const result = await verifyAvDcApiResponse(response, {
    request: { encryptionInfo, ageThreshold },
    origin,
    decryptionKey: recipientPrivateJwk,
    trustStore,
  });
  if (!result.valid) {
    return Object.freeze({ valid: false, ageThresholdMet: false });
  }
  return Object.freeze({
    valid: true,
    ageThresholdMet: result.ageVerified === true,
  });
}
