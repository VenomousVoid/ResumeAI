/**
 * STEP 1 — Server entry point
 *
 * Request lifecycle:
 *   Client → CORS → globalLimiter → express.json()
 *          → route handler → uploadResume → analyzeLimiter → analyzeResume
 *          → errorHandler
 */

// Load .env FIRST — so process.env.* is available for everything below
require("dotenv").config({ quiet: true });

// Validate required env vars before starting — exits with a clear message if missing
const { validateEnv } = require("./config/env");
validateEnv();

const express = require("express");
const cors = require("cors");
const { globalLimiter } = require("./middleware/rateLimit.middleware");
const healthRoutes = require("./routes/health.routes");
const analyzeRoutes = require("./routes/analyze.routes");
const errorHandler = require("./middleware/error.middleware");

const app = express();
const TRUST_PROXY = Number(process.env.TRUST_PROXY ?? 1);
app.set("trust proxy", TRUST_PROXY);
const PORT = process.env.PORT || 5000;
const IS_PROD = process.env.NODE_ENV === "production";

// ─── CORS ────────────────────────────────────────────────────────────────────
// Build the list of allowed origins from environment variables.
// In development: localhost:5173 is always allowed.
// In production: set FRONTEND_URL to your deployed frontend origin.
//
// Why not use "*" (allow all)?
//   Wildcard CORS means ANY website can call your API — including malicious ones.
//   Restricting to known origins is a simple, effective security layer.

const allowedOrigins = new Set([
  "http://localhost:5173",
  "http://localhost:4173", // vite preview
]);

if (process.env.FRONTEND_URL) {
  process.env.FRONTEND_URL.split(",")
    .map((url) => url.trim())
    .filter(Boolean)
    .forEach((value) => {
      let url;
      try {
        url = new URL(value);
      } catch {
        throw new Error(`Invalid FRONTEND_URL entry: ${value}`);
      }
      if (!["http:", "https:"].includes(url.protocol)) {
        throw new Error(`FRONTEND_URL must use HTTP or HTTPS: ${value}`);
      }
      allowedOrigins.add(url.origin);
    });
}

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no origin (curl, Postman, server-to-server)
      if (!origin) return callback(null, true);
      if (allowedOrigins.has(origin)) return callback(null, true);
      callback(
        Object.assign(new Error("Origin is not allowed by CORS."), {
          status: 403,
        }),
      );
    },
    methods: ["GET", "POST"],
  }),
);

// ─── Global rate limiter ─────────────────────────────────────────────────────
// Applied to ALL routes. Protects the server from general flooding.
app.use(globalLimiter);

// ─── Body parser ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: "1mb" }));

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use("/api", healthRoutes); // GET  /api/health
app.use("/api", analyzeRoutes); // POST /api/analyze

// Root route — useful when you open the backend URL in a browser
app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "ResumeAI backend — use GET /api/health to verify",
  });
});

// ─── 404 handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ─── Global error handler (must be last) ─────────────────────────────────────
app.use(errorHandler);

// ─── Start ───────────────────────────────────────────────────────────────────
function startServer() {
  return app.listen(PORT, () => {
    console.log(`✓ Server running at http://localhost:${PORT}`);
    console.log(`✓ Health check:  GET  http://localhost:${PORT}/api/health`);
    console.log(`✓ Analyze API:   POST http://localhost:${PORT}/api/analyze`);
    console.log(`✓ Environment:   ${IS_PROD ? "production" : "development"}`);
    console.log(`✓ Allowed origins: ${[...allowedOrigins].join(", ")}`);
  });
}

if (require.main === module) startServer();

module.exports = app;
