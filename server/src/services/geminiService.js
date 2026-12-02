
const CATEGORIES = [
  "Pothole",
  "Garbage",
  "Water Leakage",
  "Streetlight",
  "Drainage",
  "Road Damage",
  "Other",
];

const SEVERITIES = ["Low", "Medium", "High", "Critical"];

async function analyzeCivicImage(imageBuffer, mimeType) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing from .env");
  }

  const prompt = `
You are an AI assistant for NagarikLens, a civic issue reporting platform.

Analyze the uploaded image carefully.

Identify whether it shows a real civic infrastructure or public cleanliness issue.

Return ONLY valid JSON with these exact fields:
{
  "isCivicIssue": true,
  "category": "Pothole",
  "severity": "High",
  "department": "Road Maintenance Department",
  "description": "Short description of the visible issue.",
  "safetyRisk": "Explain the possible public safety risk."
}

Allowed categories:
${CATEGORIES.join(", ")}

Allowed severity:
${SEVERITIES.join(", ")}

Rules:
1. A visible pothole must be classified as Pothole.
2. Garbage accumulation must be classified as Garbage.
3. Water pipeline leakage must be classified as Water Leakage.
4. Broken streetlights must be classified as Streetlight.
5. Drainage problems must be classified as Drainage.
6. Other visible road damage must be classified as Road Damage.
7. Use Other only when the issue does not match these categories.
8. Do not classify a visible civic issue as non-civic.
9. Do not invent details that cannot be seen in the image.
10. Set isCivicIssue to false only if the image does not show a civic issue.
11. Return valid JSON only. Do not include Markdown.
`;

  const url =
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";

  const requestBody = {
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inline_data: {
              mime_type: mimeType,
              data: imageBuffer.toString("base64"),
            },
          },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: "application/json",
      maxOutputTokens: 500,
    },
  };

  let response;
  let result;

  // Maximum 3 attempts
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      console.log(`Gemini API attempt ${attempt}/3...`);

      response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify(requestBody),
      });

      result = await response.json();

      if (response.ok) {
        break;
      }

      const errorMessage =
        result.error?.message || "Gemini API request failed";

      const retryableStatuses = [429, 500, 502, 503, 504];

      if (
        !retryableStatuses.includes(response.status) ||
        attempt === 3
      ) {
        throw new Error(
          `Gemini API error ${response.status}: ${errorMessage}`
        );
      }

      const delay = attempt * 2000;

      console.log(
        `Gemini temporarily unavailable. Retrying in ${delay / 1000} seconds...`
      );

      await new Promise((resolve) => setTimeout(resolve, delay));
    } catch (error) {
      if (error.message.startsWith("Gemini API error")) {
        throw error;
      }

      if (attempt === 3) {
        throw new Error(`Gemini request failed: ${error.message}`);
      }

      const delay = attempt * 2000;

      console.log(`Network error. Retrying in ${delay / 1000} seconds...`);

      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  if (!response || !response.ok) {
    throw new Error("Gemini failed after all retry attempts");
  }

  const generatedText = result.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || "")
    .join("")
    .trim();

  if (!generatedText) {
    throw new Error("Gemini returned an empty response");
  }

  let analysis;

  try {
    analysis = JSON.parse(generatedText);
  } catch {
    throw new Error("Gemini returned invalid JSON");
  }

  if (
    typeof analysis.isCivicIssue !== "boolean" ||
    !CATEGORIES.includes(analysis.category) ||
    !SEVERITIES.includes(analysis.severity) ||
    typeof analysis.department !== "string" ||
    typeof analysis.description !== "string" ||
    typeof analysis.safetyRisk !== "string"
  ) {
    throw new Error("Gemini returned an invalid analysis structure");
  }

  console.log("Gemini AI analysis completed:", analysis);

  return analysis;
}

module.exports = { analyzeCivicImage };
