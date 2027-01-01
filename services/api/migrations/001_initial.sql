CREATE TABLE IF NOT EXISTS relying_parties (
  app_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  api_key_hash BYTEA NOT NULL,
  allowed_origins TEXT[] NOT NULL DEFAULT '{}',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS verification_sessions (
  id TEXT PRIMARY KEY,
  app_id TEXT NOT NULL REFERENCES relying_parties(app_id),
  browser_token_hash BYTEA NOT NULL,
  minimum_age SMALLINT NOT NULL CHECK (minimum_age BETWEEN 1 AND 120),
  purpose TEXT NOT NULL,
  jurisdiction TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'verified', 'denied', 'expired', 'failed')),
  age_threshold_met BOOLEAN,
  verifier_reference TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  completed_at TIMESTAMPTZ,
  CHECK (
    (status = 'verified' AND age_threshold_met IS NOT NULL AND completed_at IS NOT NULL)
    OR status <> 'verified'
  )
);

CREATE INDEX IF NOT EXISTS verification_sessions_app_created_idx
  ON verification_sessions(app_id, created_at DESC);
CREATE INDEX IF NOT EXISTS verification_sessions_expiry_idx
  ON verification_sessions(expires_at) WHERE status = 'pending';
