/**
 * Environment variable validation
 *
 * Called once at startup (in server.js) BEFORE anything else runs.
 * If a required variable is missing, the process exits immediately with
 * a clear message — much better than a cryptic crash later at request time.
 *
 * Why validate at startup?
 *   Catch a missing GEMINI_API_KEY at boot so deployment configuration
 *   problems are visible before the first resume is submitted.
 */

// MOCK_AI=true returns a sample analysis and never calls Gemini,
// so a key is not required in that mode.
const REQUIRED_VARS =
  process.env.MOCK_AI === "true" ? [] : ["GEMINI_API_KEY"];

function validateEnv() {
  const missing = REQUIRED_VARS.filter((key) => !process.env[key]?.trim());
  const trustProxy = process.env.TRUST_PROXY;

  if (missing.length > 0) {
    console.error("─────────────────────────────────────────────");
    console.error("  STARTUP ERROR: Missing environment variables");
    console.error("─────────────────────────────────────────────");
    missing.forEach((key) => {
      console.error(`  ✗ ${key} is not set`);
    });
    console.error("");
    console.error("  Set the missing variable in your deployment dashboard,");
    console.error("  or add it to backend/.env for local development.");
    console.error("─────────────────────────────────────────────");
    process.exit(1); // Non-zero exit = deployment platforms mark it as failed
  }

  if (
    trustProxy !== undefined &&
    (!/^\d+$/.test(trustProxy.trim()) || !Number.isSafeInteger(Number(trustProxy)))
  ) {
    console.error(
      "  STARTUP ERROR: TRUST_PROXY must be a non-negative integer number of trusted proxy hops.",
    );
    process.exit(1);
  }
}

module.exports = { validateEnv };
