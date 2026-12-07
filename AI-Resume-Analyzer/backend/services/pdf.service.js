/**
 * STEP 3 — PDF text extraction
 *
 * Input:  req.file.buffer (raw PDF bytes from Multer — already in memory)
 * Output: plain text string for the AI prompt
 *
 * Why a minimum text length?
 *   Scanned/image-only PDFs contain no machine-readable text. We reject
 *   these early with a clear message rather than sending garbage to Gemini.
 */

const MIN_TEXT_LENGTH = 50; // Characters — anything less is likely a blank/image PDF

async function extractTextFromPdf(buffer) {
  // Guard: buffer must exist and be non-empty
  if (!buffer || buffer.length === 0) {
    const err = new Error("Received an empty file buffer.");
    err.status = 400;
    throw err;
  }

  try {
    const { extractText, getDocumentProxy } = await import("unpdf");
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    const { text } = await extractText(pdf, { mergePages: true });
    const normalizedText = (text || "").trim();

    if (normalizedText.length < MIN_TEXT_LENGTH) {
      const err = new Error(
        "This PDF has no readable text. Please upload a text-based PDF instead of a scanned image.",
      );
      err.status = 422; // Unprocessable Entity — file is valid PDF but unusable
      throw err;
    }

    return normalizedText;
  } catch (err) {
    // Re-throw errors we already created with a status
    if (err.status) throw err;

    // PDF parse errors include corrupt, password-protected, and unreadable files.
    const wrapped = new Error(
      "Failed to read the PDF. Make sure it is not password-protected or corrupted.",
    );
    wrapped.status = 400;
    throw wrapped;
  }
}

module.exports = { extractTextFromPdf };
