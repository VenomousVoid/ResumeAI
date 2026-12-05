const test = require("node:test");
const assert = require("node:assert/strict");
const diagnosticsChannel = require("node:diagnostics_channel");
const { createServer } = require("node:http");
const { ApiError, GoogleGenAI, Models } = require("@google/genai");
const {
  analyzeResumeText,
  normalizeAnalysis,
  withTimeout,
} = require("../services/ai.service");
const { extractTextFromPdf } = require("../services/pdf.service");

const previousMockAi = process.env.MOCK_AI;
process.env.MOCK_AI = "true";
const app = require("../server");
if (previousMockAi === undefined) delete process.env.MOCK_AI;
else process.env.MOCK_AI = previousMockAi;

function mockGemini(t, generateContent) {
  const previous = {
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_MODEL,
    mockAi: process.env.MOCK_AI,
  };
  process.env.GEMINI_API_KEY = "test-api-key";
  delete process.env.GEMINI_MODEL;
  delete process.env.MOCK_AI;
  t.after(() => {
    if (previous.apiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previous.apiKey;
    if (previous.model === undefined) delete process.env.GEMINI_MODEL;
    else process.env.GEMINI_MODEL = previous.model;
    if (previous.mockAi === undefined) delete process.env.MOCK_AI;
    else process.env.MOCK_AI = previous.mockAi;
  });
  return t.mock.method(
    Models.prototype,
    "generateContentInternal",
    generateContent,
  );
}

test("trusts exactly one proxy hop before handling forwarded client IPs", async (t) => {
  assert.equal(app.get("trust proxy"), 1);
  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));

  const response = await fetch(
    `http://127.0.0.1:${server.address().port}/api/health`,
    { headers: { "x-forwarded-for": "198.51.100.42" } },
  );
  assert.equal(response.status, 200);
});

test("normalizes nested snake-case analysis responses", () => {
  assert.deepEqual(
    normalizeAnalysis({
      data: {
        ats_score: 81,
        formatting_suggestions: ["Use clear section headings."],
        keyword_improvements: "Add role-specific terms.",
        missing_skills: ["CI/CD"],
        summary: "A clear resume with room to add measurable outcomes.",
      },
    }),
    {
      atsScore: 81,
      formattingSuggestions: ["Use clear section headings."],
      keywordImprovements: ["Add role-specific terms."],
      missingSkills: ["CI/CD"],
      feedback: "A clear resume with room to add measurable outcomes.",
    },
  );
});

test("generates and normalizes analysis through the Gemini client", async (t) => {
  const calls = [];
  mockGemini(t, async (request) => {
    calls.push(request);
    return {
      text: JSON.stringify({
        atsScore: 84,
        formattingSuggestions: ["Use clear section headings."],
        keywordImprovements: ["Add role-specific terms."],
        missingSkills: ["CI/CD"],
        feedback: "A strong resume with clear impact and room to tailor.",
      }),
    };
  });

  const result = await analyzeResumeText("Resume text used by this test.");

  assert.equal(calls.length, 1);
  assert.equal(calls[0].model, "gemini-3.8-flash");
  assert.match(calls[0].contents, /Resume text used by this test/);
  assert.equal(calls[0].config.responseMimeType, "application/json");
  assert.equal(calls[0].config.abortSignal instanceof AbortSignal, true);
  assert.equal(result.atsScore, 84);
});

test("returns 401 for Gemini authentication errors without retrying", async (t) => {
  const generateContent = mockGemini(t, async () => {
    throw new ApiError({ status: 401, message: "API key not valid" });
  });

  await assert.rejects(
    analyzeResumeText("Resume text used by this test."),
    (error) =>
      error.status === 401 &&
      error.message.includes("authentication failed"),
  );
  assert.equal(generateContent.mock.callCount(), 1);
});

test("preserves Gemini invalid-request and permission status codes", async (t) => {
  const generateContent = mockGemini(t, async () => {
    throw new ApiError({ status: 400, message: "Invalid request" });
  });
  await assert.rejects(
    analyzeResumeText("Resume text used by this test."),
    (error) => error.status === 400,
  );
  generateContent.mock.mockImplementation(async () => {
    throw new ApiError({ status: 403, message: "Permission denied" });
  });
  await assert.rejects(
    analyzeResumeText("Resume text used by this test."),
    (error) => error.status === 403,
  );
  assert.equal(generateContent.mock.callCount(), 2);
});

test("preserves structured Google API error response details safely", async (t) => {
  const resumeText = "PRIVATE RESUME CONTENT";
  const generateContent = mockGemini(t, async () => {
    throw new ApiError({
      status: 400,
      message: JSON.stringify({
        error: {
          code: 400,
          status: "INVALID_ARGUMENT",
          message: `Invalid response configuration for ${resumeText}`,
          details: [{ field: "generationConfig.responseMimeType" }],
        },
      }),
    });
  });

  await assert.rejects(
    analyzeResumeText(resumeText),
    (error) => {
      assert.equal(error.status, 400);
      assert.equal(error.upstreamDetails.httpStatus, 400);
      assert.equal(error.upstreamDetails.googleApiCode, 400);
      assert.equal(error.upstreamDetails.googleApiStatus, "INVALID_ARGUMENT");
      assert.match(error.upstreamDetails.message, /Invalid response configuration/);
      assert.deepEqual(error.upstreamDetails.details, [
        { field: "generationConfig.responseMimeType" },
      ]);
      assert.doesNotMatch(JSON.stringify(error.upstreamDetails), /PRIVATE RESUME CONTENT/);
      return true;
    },
  );
  assert.equal(generateContent.mock.callCount(), 1);
});

test("SDK exposes structured HTTP 400 body without retry or message loss", async (t) => {
  const errorBody = {
    error: {
      code: 400,
      status: "INVALID_ARGUMENT",
      message: "Invalid generation configuration",
      details: [{ field: "generationConfig.responseMimeType" }],
    },
  };
  const fetch = t.mock.method(global, "fetch", async () =>
    new Response(JSON.stringify(errorBody), {
      status: 400,
      headers: { "content-type": "application/json" },
    }),
  );
  const client = new GoogleGenAI({ apiKey: "test-api-key" });

  await assert.rejects(
    client.models.generateContent({
      model: "gemini-3.8-flash",
      contents: "Reply with OK",
      config: { responseMimeType: "application/json" },
    }),
    (error) => {
      assert.equal(error.status, 400);
      assert.deepEqual(JSON.parse(error.message), errorBody);
      return true;
    },
  );
  assert.equal(fetch.mock.callCount(), 1);
});

test("returns 429 for quota exhaustion without retrying", async (t) => {
  const generateContent = mockGemini(t, async () => {
    throw new ApiError({ status: 429, message: "Resource exhausted" });
  });

  await assert.rejects(
    analyzeResumeText("Resume text used by this test."),
    (error) => error.status === 429 && error.message.includes("quota"),
  );
  assert.equal(generateContent.mock.callCount(), 1);
});

test("preserves upstream 504 without retrying the request", async (t) => {
  const generateContent = mockGemini(t, async () => {
    throw new ApiError({
      status: 504,
      message: '{"error":{"status":"DEADLINE_EXCEEDED","code":504}}',
    });
  });

  await assert.rejects(
    analyzeResumeText("Resume text used by this test."),
    (error) =>
      error.status === 504 &&
      error.message.includes("upstream request deadline"),
  );
  assert.equal(generateContent.mock.callCount(), 1);
});

test("tries model fallbacks after model-not-found responses", async (t) => {
  const models = [];
  const generateContent = mockGemini(t, async ({ model }) => {
    models.push(model);
    throw new ApiError({ status: 404, message: "Model not found" });
  });

  await assert.rejects(
    analyzeResumeText("Resume text used by this test."),
    (error) => error.status === 404,
  );
  assert.deepEqual(models, [
    "gemini-3.8-flash",
    "gemini-flash-latest",
    "gemini-flash-lite-latest",
  ]);
  assert.equal(generateContent.mock.callCount(), 3);
});

test("aborts the SDK HTTP request when the timeout expires", async (t) => {
  let transportSignal;
  const fetch = t.mock.method(global, "fetch", async (_url, options) => {
    transportSignal = options.signal;
    return new Promise((_, reject) => {
      options.signal.addEventListener(
        "abort",
        () => reject(new DOMException("Aborted", "AbortError")),
        { once: true },
      );
    });
  });
  const client = new GoogleGenAI({
    apiKey: "test-api-key",
    httpOptions: { retryOptions: { attempts: 1 } },
  });

  await assert.rejects(
    withTimeout(
      (signal) =>
        client.models.generateContent({
          model: "gemini-3.8-flash",
          contents: "Reply with OK",
          config: { abortSignal: signal },
        }),
      10,
    ),
    (error) => error.status === 504,
  );
  assert.equal(fetch.mock.callCount(), 1);
  assert.equal(transportSignal.aborted, true);
});

test("logs sanitized Gemini transport lifecycle events", (t) => {
  const logged = [];
  t.mock.method(console, "info", (...args) => logged.push(args));
  t.mock.method(console, "error", (...args) => logged.push(args));
  const request = {
    origin: "https://generativelanguage.googleapis.com",
    method: "POST",
    path: "/v1beta/models/gemini-3.8-flash:generateContent?key=secret",
  };
  const publish = (name, message) =>
    diagnosticsChannel.channel(`undici:request:${name}`).publish(message);

  publish("create", { request });
  publish("bodySent", { request });
  publish("headers", { request, response: { statusCode: 504 } });
  publish("trailers", { request });
  const abortedRequest = {
    ...request,
    path: "/v1beta/models/gemini-3.8-flash:generateContent?key=also-secret",
  };
  publish("create", { request: abortedRequest });
  publish("bodySent", { request: abortedRequest });
  publish("error", {
    request: abortedRequest,
    error: { name: "AbortError", code: "UND_ERR_ABORTED" },
  });

  const output = JSON.stringify(logged);
  assert.match(output, /request initiated/);
  assert.match(output, /request body sent/);
  assert.match(output, /response headers received/);
  assert.match(output, /response body completed/);
  assert.match(output, /request failed/);
  assert.match(output, /aborted/);
  assert.match(output, /504/);
  assert.doesNotMatch(output, /secret/);
});

test("returns 502 for malformed Gemini JSON", async (t) => {
  mockGemini(t, async () => ({ text: "not JSON" }));

  await assert.rejects(
    analyzeResumeText("Resume text used by this test."),
    (error) => error.status === 502,
  );
});

test("retries an upstream 500 once and preserves its status", async (t) => {
  const generateContent = mockGemini(t, async () => {
    throw new ApiError({ status: 500, message: "Temporary upstream failure" });
  });

  await assert.rejects(
    analyzeResumeText("Resume text used by this test."),
    (error) => error.status === 500,
  );
  assert.equal(generateContent.mock.callCount(), 2);
});

test("demo mode returns the expected analysis shape without a Gemini key", async () => {
  const previousMockAi = process.env.MOCK_AI;
  const previousApiKey = process.env.GEMINI_API_KEY;
  process.env.MOCK_AI = "true";
  delete process.env.GEMINI_API_KEY;

  try {
    const analysis = await analyzeResumeText("Resume text used by this test.");
    assert.equal(analysis.atsScore, 72);
    assert.ok(analysis.formattingSuggestions.length > 0);
    assert.ok(analysis.keywordImprovements.length > 0);
    assert.ok(analysis.missingSkills.length > 0);
    assert.ok(analysis.feedback.length > 20);
  } finally {
    if (previousMockAi === undefined) delete process.env.MOCK_AI;
    else process.env.MOCK_AI = previousMockAi;

    if (previousApiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousApiKey;
  }
});

test("rejects empty PDF buffers as a bad request", async () => {
  await assert.rejects(
    extractTextFromPdf(Buffer.alloc(0)),
    (error) => error.status === 400,
  );
});
