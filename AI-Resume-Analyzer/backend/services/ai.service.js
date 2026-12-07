/**
 * Gemini AI integration
 *
 * Responsibilities:
 *   1. Build the prompt
 *   2. Call Gemini with a model fallback chain
 *   3. Parse and normalize the JSON response
 *   4. Validate the result before returning it
 *
 * Timeout:
 *   Gemini can occasionally hang. We wrap each call in a Promise.race()
 *   against a timeout so the request never hangs indefinitely.
 *   Requests are bounded to one minute.
 */

const diagnosticsChannel = require("node:diagnostics_channel");
const { buildResumeAnalysisPrompt } = require("../utils/prompt");

const AI_TIMEOUT_MS = 60_000;
const GEMINI_API_HOST = "generativelanguage.googleapis.com";
const geminiRequests = new WeakMap();

function installGeminiTransportDiagnostics() {
  const started = diagnosticsChannel.channel("undici:request:create");
  const sent = diagnosticsChannel.channel("undici:request:bodySent");
  const headers = diagnosticsChannel.channel("undici:request:headers");
  const completed = diagnosticsChannel.channel("undici:request:trailers");
  const failed = diagnosticsChannel.channel("undici:request:error");

  started.subscribe(({ request }) => {
    if (request.origin?.toString() !== `https://${GEMINI_API_HOST}`) return;
    const now = Date.now();
    geminiRequests.set(request, { startedAt: now });
    console.info(
      "[Gemini transport] request initiated",
      JSON.stringify({
        method: request.method,
        path: request.path.split("?")[0],
        startedAt: new Date(now).toISOString(),
      }),
    );
  });

  sent.subscribe(({ request }) => {
    const timing = geminiRequests.get(request);
    if (!timing) return;
    timing.sentAt = Date.now();
    console.info(
      "[Gemini transport] request body sent",
      JSON.stringify({ elapsedMs: timing.sentAt - timing.startedAt }),
    );
  });

  headers.subscribe(({ request, response }) => {
    const timing = geminiRequests.get(request);
    if (!timing) return;
    timing.headersAt = Date.now();
    timing.status = response.statusCode;
    console.info(
      "[Gemini transport] response headers received",
      JSON.stringify({
        status: response.statusCode,
        elapsedMs: timing.headersAt - timing.startedAt,
      }),
    );
  });

  completed.subscribe(({ request }) => {
    const timing = geminiRequests.get(request);
    if (!timing) return;
    console.info(
      "[Gemini transport] response body completed",
      JSON.stringify({
        status: timing.status,
        elapsedMs: Date.now() - timing.startedAt,
      }),
    );
    geminiRequests.delete(request);
  });

  failed.subscribe(({ request, error }) => {
    const timing = geminiRequests.get(request);
    if (!timing) return;
    console.error(
      "[Gemini transport] request failed",
      JSON.stringify({
        elapsedMs: Date.now() - timing.startedAt,
        errorName: error?.name,
        errorCode: error?.code,
        aborted: error?.name === "AbortError" || error?.code === "UND_ERR_ABORTED",
      }),
    );
    geminiRequests.delete(request);
  });
}

installGeminiTransportDiagnostics();

// ─── Mock response (demo mode) ───────────────────────────────────────────────

function getMockAnalysis() {
  return {
    atsScore: 72,
    formattingSuggestions: [
      "Use consistent section headings (Experience, Education, Skills).",
      "Keep margins uniform and avoid dense blocks of text.",
      "Use bullet points for achievements instead of long paragraphs.",
    ],
    keywordImprovements: [
      "Add role-specific keywords from the job description.",
      "Include measurable outcomes (%, $, time saved).",
      "Mirror industry terms recruiters search for in your field.",
    ],
    missingSkills: [
      "Cloud platforms (AWS/GCP)",
      "CI/CD tooling",
      "Cross-functional collaboration",
    ],
    feedback:
      "Solid foundation. Strengthen impact with metrics and tailor keywords to each job posting for better ATS performance.",
  };
}

// ─── Gemini client ────────────────────────────────────────────────────────────

function getClient() {
  const { GoogleGenAI } = require("@google/genai");

  // API key is validated at startup by config/env.js, but we guard here too
  // in case someone calls this function in isolation (e.g. tests).
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey?.trim()) {
    const err = new Error("GEMINI_API_KEY is not configured on the backend.");
    err.status = 503;
    throw err;
  }
  return new GoogleGenAI({ apiKey });
}

// ─── JSON parsing helpers ─────────────────────────────────────────────────────

/** Strip markdown code fences if Gemini wraps the JSON in ```json ... ``` */
function parseJsonFromAI(text) {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const jsonStr = fenced ? fenced[1].trim() : trimmed;
  return JSON.parse(jsonStr);
}

/** Unwrap nested objects Gemini sometimes returns */
function pickRawPayload(parsed) {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return {};
  }
  return (
    parsed.analysis ||
    parsed.data ||
    parsed.result ||
    parsed.resumeAnalysis ||
    parsed.resume_analysis ||
    parsed
  );
}

function toStringArray(value) {
  if (Array.isArray(value)) {
    return value.map((item) =>
      typeof item === "string" ? item : JSON.stringify(item),
    );
  }
  if (typeof value === "string" && value.trim()) {
    return [value];
  }
  return [];
}

/**
 * normalizeAnalysis — maps any Gemini response shape to our standard shape.
 * Handles camelCase, snake_case, and common aliases.
 */
function normalizeAnalysis(raw) {
  const r = pickRawPayload(raw);

  const atsScore = Math.min(
    100,
    Math.max(
      0,
      Number(
        r.atsScore ?? r.ats_score ?? r.ATSScore ?? r.score ?? r.ats ?? 0,
      ) || 0,
    ),
  );

  const formattingSuggestions = toStringArray(
    r.formattingSuggestions ??
      r.formatting_suggestions ??
      r.formatting ??
      r.formatSuggestions,
  );

  const keywordImprovements = toStringArray(
    r.keywordImprovements ??
      r.keyword_improvements ??
      r.keywords ??
      r.keywordSuggestions,
  );

  const missingSkills = toStringArray(
    r.missingSkills ?? r.missing_skills ?? r.skills ?? r.skillGaps,
  );

  const feedback = String(
    r.feedback ??
      r.summary ??
      r.overallFeedback ??
      r.overall_feedback ??
      r.assessment ??
      "",
  ).trim();

  return {
    atsScore,
    formattingSuggestions,
    keywordImprovements,
    missingSkills,
    feedback:
      feedback ||
      "Your resume was analyzed. Review the suggestions below to improve it further.",
  };
}

function isValidAnalysis(analysis) {
  const hasScore =
    typeof analysis.atsScore === "number" && analysis.atsScore > 0;
  const hasContent =
    analysis.feedback.length > 20 ||
    analysis.formattingSuggestions.length > 0 ||
    analysis.keywordImprovements.length > 0 ||
    analysis.missingSkills.length > 0;
  return hasScore || hasContent;
}

// ─── Timeout wrapper ──────────────────────────────────────────────────────────

/**
 * Aborts the client request and rejects if it doesn't resolve within `ms`.
 */
function withTimeout(operation, ms) {
  const controller = new AbortController();
  const startedAt = Date.now();
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      console.error(
        "[Gemini] client timeout reached",
        JSON.stringify({ elapsedMs: Date.now() - startedAt }),
      );
      reject(
        Object.assign(
          new Error(
            `AI request timed out after ${ms / 1000}s. Please try again.`,
          ),
          { status: 504, code: "AI_TIMEOUT" },
        ),
      );
      controller.abort();
    }, ms);
  });
  const request = Promise.resolve().then(() => operation(controller.signal));
  // The SDK can abort its client request with this signal; Gemini may still
  // process a request it has already received.
  return Promise.race([request, timeout]).finally(() => clearTimeout(timer));
}

function getGeminiStatus(err) {
  const status = Number(err?.status ?? err?.statusCode);
  if (Number.isInteger(status) && status >= 400 && status <= 599) {
    return status;
  }

  const apiError = getApiErrorBody(err);
  const code = String(
    err?.code ?? apiError?.status ?? apiError?.code ?? "",
  ).toUpperCase();
  return {
    INVALID_ARGUMENT: 400,
    UNAUTHENTICATED: 401,
    API_KEY_INVALID: 401,
    PERMISSION_DENIED: 403,
    NOT_FOUND: 404,
    RESOURCE_EXHAUSTED: 429,
  }[code] || 0;
}

function getApiErrorBody(err) {
  if (err?.error && typeof err.error === "object") return err.error;
  try {
    const body = JSON.parse(err?.message || "");
    return body?.error && typeof body.error === "object"
      ? body.error
      : undefined;
  } catch {
    return undefined;
  }
}

function redactSensitive(value, sensitiveValues) {
  if (typeof value === "string") {
    return sensitiveValues.reduce(
      (redacted, sensitive) =>
        sensitive ? redacted.replaceAll(sensitive, "[REDACTED]") : redacted,
      value,
    );
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactSensitive(item, sensitiveValues));
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        redactSensitive(item, sensitiveValues),
      ]),
    );
  }
  return value;
}

function toGeminiError(err, sensitiveContent = []) {
  const apiError = getApiErrorBody(err);
  const upstreamStatus = getGeminiStatus(err);
  const status = [400, 401, 403, 404, 429, 500, 502, 503, 504].includes(
    upstreamStatus,
  )
    ? upstreamStatus
    : 502;
  const messages = {
    400: "Gemini rejected the analysis request.",
    401: "Gemini authentication failed. Verify GEMINI_API_KEY on the backend.",
    403: "Gemini denied access. Check the API key permissions and project configuration.",
    404: "The configured Gemini model was not found or is unavailable.",
    429: "Gemini quota exceeded. Please try again later.",
    500: "Gemini encountered an internal service error.",
    502: "Gemini returned an unexpected response.",
    503: "Gemini is temporarily unavailable. Please try again later.",
    504: "Gemini's upstream request deadline expired.",
  };
  const sensitiveValues = [
    process.env.GEMINI_API_KEY,
    ...sensitiveContent,
  ].filter(Boolean);
  const upstreamMessage = redactSensitive(
    String(apiError?.message || err?.message || "Unknown Gemini API error"),
    sensitiveValues,
  ).slice(0, 1000);
  const details = redactSensitive(apiError?.details, sensitiveValues);

  console.error(
    "[Gemini upstream]",
    JSON.stringify({
      status: upstreamStatus || undefined,
      message: upstreamMessage,
    }),
  );

  return Object.assign(
    new Error(messages[status]),
    {
      status,
      upstreamDetails: {
        httpStatus: upstreamStatus || undefined,
        googleApiCode: apiError?.code,
        googleApiStatus: apiError?.status,
        message: upstreamMessage,
        details,
      },
    },
  );
}

function isRetryableGeminiError(err) {
  const status = getGeminiStatus(err);
  if ([500, 502, 503].includes(status)) return true;
  return [
    "ECONNRESET",
    "ECONNREFUSED",
    "EAI_AGAIN",
    "ENOTFOUND",
    "ETIMEDOUT",
  ].includes(String(err?.code || "").toUpperCase());
}

// ─── Model fallback chain ─────────────────────────────────────────────────────

async function generateWithFallback(prompt, resumeText) {
  // MOCK_AI=true means "demo mode": never call Gemini, never burn quota.
  if (process.env.MOCK_AI === "true") return null;

  const client = getClient();
  const models = [
    ...new Set([
      process.env.GEMINI_MODEL || "gemini-3.8-flash",
      "gemini-flash-latest",
      "gemini-flash-lite-latest",
    ]),
  ];
  const deadline = Date.now() + AI_TIMEOUT_MS;
  let lastModelError;

  for (const modelName of models) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const remainingMs = deadline - Date.now();
      if (remainingMs <= 0) {
        throw Object.assign(
          new Error(
            `AI request timed out after ${AI_TIMEOUT_MS / 1000}s. Please try again.`,
          ),
          { status: 504, code: "AI_TIMEOUT" },
        );
      }

      const startedAt = new Date().toISOString();
      const startedAtMs = Date.now();
      const promptCharacters = prompt.length;
      const approximatePromptTokens = Math.ceil(promptCharacters / 4);
      try {
        console.info(
          "[Gemini] generation started",
          JSON.stringify({
            model: modelName,
            startedAt,
            timeoutMs: remainingMs,
            promptCharacters,
            approximatePromptTokens,
          }),
        );

        const response = await withTimeout(
          (signal) =>
            client.models.generateContent({
              model: modelName,
              contents: prompt,
              config: {
                responseMimeType: "application/json",
                abortSignal: signal,
              },
            }),
          remainingMs,
        );
        console.info(
          "[Gemini] generation completed",
          JSON.stringify({
            model: modelName,
            startedAt,
            elapsedMs: Date.now() - startedAtMs,
          }),
        );
        return response.text || "";
      } catch (err) {
        console.error(
          "[Gemini] generation failed",
          JSON.stringify({
            model: modelName,
            startedAt,
            elapsedMs: Date.now() - startedAtMs,
            status: getGeminiStatus(err) || undefined,
            code: err.code,
            timedOut: err.code === "AI_TIMEOUT",
          }),
        );
        if (err.code === "AI_TIMEOUT") throw err;

        // Only model-not-found advances the fallback chain; quota and auth
        // failures are terminal, and transient upstream failures get one retry.
        if (getGeminiStatus(err) === 404) {
          lastModelError = err;
          break;
        }
        if (attempt === 0 && isRetryableGeminiError(err)) {
          await new Promise((resolve) => setTimeout(resolve, 200));
          continue;
        }
        throw toGeminiError(err, [prompt, resumeText]);
      }
    }
  }

  throw toGeminiError(
    lastModelError || {
      status: 404,
      message: `None of the configured models are available: ${models.join(", ")}`,
    },
    [prompt, resumeText],
  );
}

// ─── Public API ───────────────────────────────────────────────────────────────

async function analyzeResumeText(resumeText) {
  const prompt = buildResumeAnalysisPrompt(resumeText);
  const text = await generateWithFallback(prompt, resumeText);

  // null means MOCK_AI fallback was used
  if (text === null) {
    return getMockAnalysis();
  }

  let parsed;
  try {
    parsed = parseJsonFromAI(text);
  } catch {
    const err = new Error(
      "AI returned an unreadable response. Please try again.",
    );
    err.status = 502;
    throw err;
  }

  const analysis = normalizeAnalysis(parsed);

  if (!isValidAnalysis(analysis)) {
    const err = new Error(
      "AI response was empty or incomplete. Please try again in a moment.",
    );
    err.status = 502;
    throw err;
  }

  return analysis;
}

module.exports = { analyzeResumeText, normalizeAnalysis, withTimeout };
