import "dotenv/config";
import express from "express";
import helmet from "helmet";
import pg from "pg";
import { randomToken, safeEqualHexOrBuffer, sha256, isValidOrigin } from "./security.js";

const { Pool } = pg;
const app = express();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const PORT = Number(process.env.PORT || 8080);
const TTL = Math.min(Math.max(Number(process.env.SESSION_TTL_SECONDS || 300), 60), 900);
const INTERNAL_TOKEN = process.env.INTERNAL_VERIFIER_TOKEN || "";
const rateBuckets = new Map();

app.disable("x-powered-by");
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "16kb", strict: true }));

// CORS is granted only to the exact origins registered for the public app ID.
app.use("/v1", async (req, res, next) => {
  const origin = req.get("Origin");
  if (!origin) return next(); // server-to-server request
  // Browsers omit custom header values on preflight; app_id in the URL is public.
  const appId = req.get("X-AgeVerify-App") || req.query.app_id;
  if (!appId) return res.status(403).json({ error: "missing_app_id" });
  try {
    const result = await pool.query(
      "SELECT allowed_origins, active FROM relying_parties WHERE app_id = $1",
      [appId]
    );
    const party = result.rows[0];
    if (!party || !party.active || !party.allowed_origins.includes(origin)) {
      return res.status(403).json({ error: "origin_not_allowed" });
    }
    res.set("Access-Control-Allow-Origin", origin);
    res.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.set("Access-Control-Allow-Headers", "Accept, Content-Type, Authorization, X-AgeVerify-App");
    res.set("Access-Control-Max-Age", "600");
    res.vary("Origin");
    if (req.method === "OPTIONS") return res.status(204).end();
    next();
  } catch (error) { next(error); }
});

function rateLimit(req, res, next) {
  const now = Date.now();
  const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS || 60_000);
  const max = Number(process.env.RATE_LIMIT_MAX || 30);
  const key = req.ip || req.socket.remoteAddress || "unknown";
  let bucket = rateBuckets.get(key);
  if (!bucket || now - bucket.start > windowMs) bucket = { start: now, count: 0 };
  bucket.count += 1;
  rateBuckets.set(key, bucket);
  if (bucket.count > max) return res.status(429).json({ error: "rate_limited" });
  if (rateBuckets.size > 10_000) {
    for (const [k, v] of rateBuckets) if (now - v.start > windowMs) rateBuckets.delete(k);
  }
  next();
}

function requireInternal(req, res, next) {
  const supplied = req.get("X-Internal-Verifier-Token") || "";
  if (!INTERNAL_TOKEN || !safeEqualHexOrBuffer(sha256(INTERNAL_TOKEN), supplied)) {
    return res.status(401).json({ error: "unauthorized" });
  }
  next();
}

async function loadApp(req, res, next) {
  try {
    const appId = req.get("X-AgeVerify-App");
    if (!appId) return res.status(401).json({ error: "missing_app_id" });
    const result = await pool.query(
      "SELECT app_id, api_key_hash, allowed_origins, active FROM relying_parties WHERE app_id = $1",
      [appId]
    );
    const relyingParty = result.rows[0];
    if (!relyingParty || !relyingParty.active) return res.status(401).json({ error: "unknown_app" });
    const apiKey = (req.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!safeEqualHexOrBuffer(relyingParty.api_key_hash, apiKey)) {
      return res.status(401).json({ error: "invalid_credentials" });
    }
    req.relyingParty = relyingParty;
    next();
  } catch (error) {
    next(error);
  }
}

async function loadBrowserSession(req, res, next) {
  try {
    const token = (req.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!token) return res.status(401).json({ error: "missing_session_token" });
    const result = await pool.query(
      "SELECT id, app_id, browser_token_hash, minimum_age, purpose, status, age_threshold_met, expires_at FROM verification_sessions WHERE id = $1",
      [req.params.sessionId]
    );
    const session = result.rows[0];
    if (!session || !safeEqualHexOrBuffer(session.browser_token_hash, token)) {
      return res.status(404).json({ error: "session_not_found" });
    }
    if (session.status === "pending" && new Date(session.expires_at) <= new Date()) {
      await pool.query("UPDATE verification_sessions SET status = 'expired' WHERE id = $1 AND status = 'pending'", [session.id]);
      session.status = "expired";
    }
    req.session = session;
    next();
  } catch (error) {
    next(error);
  }
}

app.get("/healthz", async (_req, res, next) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", service: "ageverify-api" });
  } catch (error) { next(error); }
});

// Public browser bootstrap. The public app ID is not a secret; origin allow-listing
// and short-lived per-session bearer tokens limit browser access.
app.post("/v1/sessions", rateLimit, async (req, res, next) => {
  try {
    const appId = req.get("X-AgeVerify-App");
    const origin = req.get("Origin");
    if (!appId || !origin || !isValidOrigin(origin)) {
      return res.status(400).json({ error: "invalid_app_or_origin" });
    }
    const partyResult = await pool.query(
      "SELECT app_id, allowed_origins, active FROM relying_parties WHERE app_id = $1",
      [appId]
    );
    const party = partyResult.rows[0];
    if (!party || !party.active || !party.allowed_origins.includes(origin)) {
      return res.status(403).json({ error: "origin_not_allowed" });
    }

    const minimumAge = Number(req.body?.minimum_age ?? 18);
    const purpose = String(req.body?.purpose || "access").trim();
    const jurisdiction = req.body?.jurisdiction == null ? null : String(req.body.jurisdiction).trim();
    if (!Number.isInteger(minimumAge) || minimumAge < 1 || minimumAge > 120 ||
        !/^[a-z0-9][a-z0-9._:-]{1,79}$/i.test(purpose) ||
        (jurisdiction && !/^[A-Z]{2}(-[A-Z0-9]{2,3})?$/.test(jurisdiction))) {
      return res.status(400).json({ error: "invalid_session_request" });
    }

    const sessionId = randomToken(32);
    const browserToken = randomToken(32);
    const expiresAt = new Date(Date.now() + TTL * 1000);
    await pool.query(
      `INSERT INTO verification_sessions
       (id, app_id, browser_token_hash, minimum_age, purpose, jurisdiction, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [sessionId, appId, sha256(browserToken), minimumAge, purpose, jurisdiction, expiresAt]
    );

    const base = process.env.PUBLIC_BASE_URL || `http://localhost:${PORT}`;
    res.status(201).set("Cache-Control", "no-store").json({
      session_id: sessionId,
      session_token: browserToken,
      authorization_url: `${base.replace(/\/$/, "")}/authorize/${sessionId}`,
      status_url: `/v1/sessions/${sessionId}`,
      expires_at: expiresAt.toISOString()
    });
  } catch (error) { next(error); }
});

// Server-to-server session creation for trusted integrations such as Discord bots.
// Unlike the browser bootstrap route, this endpoint authenticates the relying party
// with its private API key and does not depend on a browser Origin header.
app.post("/v1/partner/sessions", rateLimit, loadApp, async (req, res, next) => {
  try {
    const minimumAge = Number(req.body?.minimum_age ?? 18);
    const purpose = String(req.body?.purpose || "access").trim();
    const jurisdiction = req.body?.jurisdiction == null ? null : String(req.body.jurisdiction).trim();

    if (!Number.isInteger(minimumAge) || minimumAge < 1 || minimumAge > 120 ||
        !/^[a-z0-9][a-z0-9._:-]{1,79}$/i.test(purpose) ||
        (jurisdiction && !/^[A-Z]{2}(-[A-Z0-9]{2,3})?$/.test(jurisdiction))) {
      return res.status(400).json({ error: "invalid_session_request" });
    }

    const sessionId = randomToken(32);
    const browserToken = randomToken(32);
    const expiresAt = new Date(Date.now() + TTL * 1000);

    await pool.query(
      `INSERT INTO verification_sessions
       (id, app_id, browser_token_hash, minimum_age, purpose, jurisdiction, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [sessionId, req.relyingParty.app_id, sha256(browserToken), minimumAge, purpose, jurisdiction, expiresAt]
    );

    const base = process.env.PUBLIC_BASE_URL || `http://localhost:${PORT}`;
    res.status(201).set("Cache-Control", "no-store").json({
      session_id: sessionId,
      authorization_url: `${base.replace(/\/$/, "")}/authorize/${sessionId}`,
      expires_at: expiresAt.toISOString()
    });
  } catch (error) {
    next(error);
  }
});

app.get("/v1/sessions/:sessionId", loadBrowserSession, (req, res) => {
  res.set("Cache-Control", "no-store").json({
    status: req.session.status,
    // Expose only the boolean threshold outcome to the holder of this
    // short-lived session token; never expose identity or birth-date data.
    ...(req.session.status === "verified"
      ? { age_threshold_met: req.session.age_threshold_met === true }
      : {})
  });
});

// This route is for a trusted verifier adapter running server-side only.
// It may be called ONLY after the adapter has validated the EU proof, issuer trust,
// signature, expiry, one-time use, audience, and replay protection.
app.post("/v1/internal/sessions/:sessionId/complete", requireInternal, async (req, res, next) => {
  try {
    const { age_threshold_met, verifier_reference } = req.body || {};
    if (typeof age_threshold_met !== "boolean") {
      return res.status(400).json({ error: "invalid_verifier_result" });
    }
    const result = await pool.query(
      `UPDATE verification_sessions
       SET status = 'verified', age_threshold_met = $2,
           verifier_reference = $3, completed_at = NOW()
       WHERE id = $1 AND status = 'pending' AND expires_at > NOW()
       RETURNING id`,
      [req.params.sessionId, age_threshold_met, verifier_reference ? String(verifier_reference).slice(0, 128) : null]
    );
    if (!result.rowCount) return res.status(409).json({ error: "session_not_pending_or_expired" });
    res.set("Cache-Control", "no-store").json({ status: "accepted" });
  } catch (error) { next(error); }
});

app.post("/v1/internal/sessions/:sessionId/deny", requireInternal, async (req, res, next) => {
  try {
    const result = await pool.query(
      `UPDATE verification_sessions SET status = 'denied', completed_at = NOW()
       WHERE id = $1 AND status = 'pending' AND expires_at > NOW() RETURNING id`,
      [req.params.sessionId]
    );
    if (!result.rowCount) return res.status(409).json({ error: "session_not_pending_or_expired" });
    res.json({ status: "accepted" });
  } catch (error) { next(error); }
});

// Partner backend endpoint: the only place where a platform gets an authoritative outcome.
app.get("/v1/partner/sessions/:sessionId/result", loadApp, async (req, res, next) => {
  try {
    await pool.query(
      "UPDATE verification_sessions SET status = 'expired' WHERE id = $1 AND app_id = $2 AND status = 'pending' AND expires_at <= NOW()",
      [req.params.sessionId, req.relyingParty.app_id]
    );
    const result = await pool.query(
      `SELECT id, minimum_age, status, age_threshold_met, expires_at
       FROM verification_sessions WHERE id = $1 AND app_id = $2`,
      [req.params.sessionId, req.relyingParty.app_id]
    );
    const session = result.rows[0];
    if (!session) return res.status(404).json({ error: "session_not_found" });
    if (session.status !== "verified") {
      return res.status(409).set("Cache-Control", "no-store").json({ status: session.status });
    }
    res.set("Cache-Control", "no-store").json({
      status: "verified",
      minimum_age: session.minimum_age,
      age_threshold_met: session.age_threshold_met
    });
  } catch (error) { next(error); }
});

app.get("/authorize/:sessionId", (_req, res) => {
  res.status(503).type("html").send(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Age verification</title><body style="font:16px system-ui;max-width:560px;margin:12vh auto;padding:24px;color:#172554"><h1>Secure age verification</h1><p>The API and session service are running, but no EU wallet / proof verifier is configured yet.</p><p>This session cannot be approved in this environment. No age check has been completed.</p><script>setTimeout(function(){window.close()},1200)</script></body></html>`);
});

app.use((err, _req, res, _next) => {
  console.error("AgeVerify API error:", err.message);
  res.status(500).json({ error: "internal_error" });
});

const server = app.listen(PORT, () => {
  console.log(`AgeVerify API listening on :${PORT}`);
});

async function shutdown() {
  server.close();
  await pool.end();
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
