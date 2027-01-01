const MIN_INTERNAL_TOKEN_BYTES = 32;

export function validateRuntimeConfig(env = process.env) {
  const errors = [];
  if (!env.DATABASE_URL || !/^postgres(?:ql)?:\/\//i.test(env.DATABASE_URL)) {
    errors.push("DATABASE_URL must be a PostgreSQL connection URL");
  }

  if (env.NODE_ENV === "production") {
    if (!env.PUBLIC_BASE_URL) {
      errors.push("PUBLIC_BASE_URL is required in production");
    } else {
      try {
        const url = new URL(env.PUBLIC_BASE_URL);
        if (url.protocol !== "https:" || url.username || url.password ||
            url.pathname !== "/" || url.search || url.hash) {
          errors.push("PUBLIC_BASE_URL must be an HTTPS origin without credentials, path, query, or fragment");
        }
      } catch {
        errors.push("PUBLIC_BASE_URL must be a valid HTTPS origin");
      }
    }

    const tokenBytes = Buffer.byteLength(env.INTERNAL_VERIFIER_TOKEN || "", "utf8");
    if (tokenBytes < MIN_INTERNAL_TOKEN_BYTES) {
      errors.push("INTERNAL_VERIFIER_TOKEN must contain at least 32 bytes in production");
    }
    if (env.ENABLE_DEMO_VERIFIER === "true") {
      errors.push("ENABLE_DEMO_VERIFIER must never be enabled in production");
    }
  }

  return errors;
}

export function assertRuntimeConfig(env = process.env) {
  const errors = validateRuntimeConfig(env);
  if (errors.length) {
    throw new Error(`Invalid AgeVerify runtime configuration:\n- ${errors.join("\n- ")}`);
  }
}
