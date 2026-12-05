const test = require("node:test");
const assert = require("node:assert/strict");
const {
  analyzeResumeText,
  normalizeAnalysis,
  withTimeout,
} = require("../services/ai.service");
const { extractTextFromPdf } = require("../services/pdf.service");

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

test("aborts the client request when the AI timeout expires", async () => {
  let aborted = false;

  await assert.rejects(
    withTimeout(
      (signal) =>
        new Promise((_, reject) => {
          signal.addEventListener("abort", () => {
            aborted = true;
            reject(new Error("Request aborted."));
          });
        }),
      10,
    ),
    (error) => error.status === 504,
  );

  assert.equal(aborted, true);
});

test("rejects empty PDF buffers as a bad request", async () => {
  await assert.rejects(
    extractTextFromPdf(Buffer.alloc(0)),
    (error) => error.status === 400,
  );
});
