
const Complaint = require("../models/Complaint");

const MAX_DISTANCE_METERS = 100;
const LOOKBACK_DAYS = 30;
const SIMILARITY_THRESHOLD = 25;

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "near", "this",
  "that", "from", "there", "their", "have",
  "has", "was", "are", "our", "please", "kindly",
  "road", "area", "issue", "problem",
]);

function getTokens(text) {
  return new Set(
    String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(
        (word) => word.length > 2 && !STOP_WORDS.has(word)
      )
  );
}

function calculateTextSimilarity(textA, textB) {
  const tokensA = getTokens(textA);
  const tokensB = getTokens(textB);

  if (tokensA.size === 0 || tokensB.size === 0) {
    return 0;
  }

  const intersection = [...tokensA].filter(
    (word) => tokensB.has(word)
  ).length;

  const union = new Set([...tokensA, ...tokensB]).size;

  return Math.round((intersection / union) * 100);
}

function calculateDistance(lat1, lng1, lat2, lng2) {
  const earthRadius = 6371000;

  const toRadians = (degrees) => (degrees * Math.PI) / 180;

  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(earthRadius * c);
}

async function findPossibleDuplicates({
  category,
  title,
  description,
  latitude,
  longitude,
}) {
  const lookbackDate = new Date();
  lookbackDate.setDate(
    lookbackDate.getDate() - LOOKBACK_DAYS
  );

  const candidates = await Complaint.find({
    category,
    status: { $ne: "Rejected" },
    createdAt: { $gte: lookbackDate },

    "location.coordinates": {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [longitude, latitude],
        },
        $maxDistance: MAX_DISTANCE_METERS,
      },
    },
  })
    .select("_id complaintId title description location")
    .limit(50)
    .lean();

  const newText = `${title} ${description}`;

  const matches = candidates
    .map((candidate) => {
      const oldText = `${candidate.title} ${candidate.description}`;

      const similarityScore = calculateTextSimilarity(
        newText,
        oldText
      );

      const coordinates =
        candidate.location?.coordinates?.coordinates || [];

      const [candidateLng, candidateLat] = coordinates;

      const distanceMeters = calculateDistance(
        latitude,
        longitude,
        candidateLat,
        candidateLng
      );

      return {
        complaint: candidate._id,
        complaintId: candidate.complaintId,
        similarityScore,
        distanceMeters,
      };
    })
    .filter(
      (match) =>
        match.similarityScore >= SIMILARITY_THRESHOLD &&
        match.distanceMeters <= MAX_DISTANCE_METERS
    )
    .sort(
      (a, b) => b.similarityScore - a.similarityScore
    );

  return {
    isPossibleDuplicate: matches.length > 0,
    matchCount: matches.length,
    matches,
    checkedAt: new Date(),
  };
}

module.exports = {
  findPossibleDuplicates,
};
