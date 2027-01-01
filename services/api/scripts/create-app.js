import "dotenv/config";
import { randomBytes } from "node:crypto";
import pg from "pg";
import { sha256 } from "../src/security.js";

const { Pool } = pg;
const appId = process.env.APP_ID;
const name = process.env.APP_NAME || appId;
const origins = (process.env.APP_ORIGINS || "").split(",").map(x => x.trim()).filter(Boolean);

if (!process.env.DATABASE_URL || !appId || !/^[a-zA-Z0-9_-]{3,64}$/.test(appId) ||
    !origins.length || origins.some(origin => {
      try { const u = new URL(origin); return (u.protocol !== "https:" && !(u.protocol === "http:" && u.hostname === "localhost")) || u.origin !== origin; }
      catch { return true; }
    })) {
  console.error("Set DATABASE_URL, APP_ID, and APP_ORIGINS (comma-separated exact origins).");
  process.exit(1);
}

const apiKey = randomBytes(32).toString("base64url");
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
try {
  await pool.query(
    `INSERT INTO relying_parties (app_id, name, api_key_hash, allowed_origins)
     VALUES ($1, $2, $3, $4)`,
    [appId, name, sha256(apiKey), origins]
  );
  console.log("Application provisioned. Save this API key now; it cannot be retrieved later:");
  console.log(apiKey);
} finally {
  await pool.end();
}
