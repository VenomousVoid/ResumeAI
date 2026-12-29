/**
 * Normalize API response so UI always gets expected camelCase fields.
 * Handles snake_case, null, or missing keys from the backend/AI.
 */
export function mapAnalysis(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;

  const rawScore = data.atsScore ?? data.ats_score ?? data.score;
  const numericScore =
    typeof rawScore === "number" ||
    (typeof rawScore === "string" && rawScore.trim())
      ? Number(rawScore)
      : Number.NaN;
  const rawFileName = data.fileName ?? data.file_name;
  const rawFeedback = data.feedback ?? data.summary;

  const toStringList = (value) =>
    Array.isArray(value)
      ? value.filter((item) => typeof item === "string" && item.trim())
      : [];

  return {
    fileName:
      typeof rawFileName === "string" && rawFileName.trim()
        ? rawFileName
        : "resume.pdf",
    atsScore: Number.isFinite(numericScore) ? numericScore : null,
    formattingSuggestions: toStringList(
      data.formattingSuggestions ?? data.formatting_suggestions,
    ),
    keywordImprovements: toStringList(
      data.keywordImprovements ?? data.keyword_improvements,
    ),
    missingSkills: toStringList(data.missingSkills ?? data.missing_skills),
    feedback: typeof rawFeedback === "string" ? rawFeedback : "",
  };
}

export function hasAnalysisContent(mapped) {
  if (!mapped) return false;
  return (
    Number.isFinite(mapped.atsScore) ||
    (typeof mapped.feedback === "string" && mapped.feedback.trim().length > 0) ||
    (Array.isArray(mapped.formattingSuggestions) &&
      mapped.formattingSuggestions.length > 0) ||
    (Array.isArray(mapped.keywordImprovements) &&
      mapped.keywordImprovements.length > 0) ||
    (Array.isArray(mapped.missingSkills) && mapped.missingSkills.length > 0)
  );
}
