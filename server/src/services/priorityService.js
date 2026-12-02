
const severityValues = {
  Low: 25,
  Medium: 50,
  High: 75,
  Critical: 100,
};

const impactValues = {
  Low: 25,
  Medium: 50,
  High: 75,
  Critical: 100,
};

// Estimate safety score from Gemini's written risk assessment.
// This is a rule-based estimate, not a certified safety assessment.
function getSafetyScore(safetyRisk = "") {
  const risk = safetyRisk.toLowerCase();

  if (
    /life-threatening|fatal|death|electrocution|collapse|severe accident/.test(
      risk
    )
  ) {
    return 100;
  }

  if (
    /significant hazard|high risk|serious risk|major risk|accident|injury|fall|loss of control/.test(
      risk
    )
  ) {
    return 80;
  }

  if (
    /moderate risk|potential hazard|may cause|could cause|dangerous/.test(
      risk
    )
  ) {
    return 60;
  }

  if (/minor risk|low risk/.test(risk)) {
    return 25;
  }

  return 0;
}

// Age score increases over seven days for unresolved complaints.
function getAgeScore(createdAt, status) {
  if (["Resolved", "Rejected"].includes(status)) {
    return 0;
  }

  const ageInHours =
    (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60);

  if (!Number.isFinite(ageInHours) || ageInHours <= 0) {
    return 0;
  }

  const sevenDaysInHours = 7 * 24;

  return Math.min(
    100,
    Math.round((ageInHours / sevenDaysInHours) * 100)
  );
}

function getPriorityLevel(score) {
  if (score >= 80) return "Critical";
  if (score >= 60) return "High";
  if (score >= 40) return "Medium";
  return "Low";
}

function calculatePriority({
  severity = "Medium",
  safetyRisk = "",
  publicImpact = "Medium",
  createdAt = new Date(),
  status = "Submitted",
}) {
  const severityScore = severityValues[severity] ?? 50;
  const safetyScore = getSafetyScore(safetyRisk);
  const publicImpactScore = impactValues[publicImpact] ?? 50;
  const ageScore = getAgeScore(createdAt, status);

  const weightedScore =
    severityScore * 0.4 +
    safetyScore * 0.3 +
    publicImpactScore * 0.2 +
    ageScore * 0.1;

  const priorityScore = Math.min(
    100,
    Math.max(0, Math.round(weightedScore))
  );

  return {
    priorityScore,
    priorityLevel: getPriorityLevel(priorityScore),
    priorityBreakdown: {
      severityScore,
      safetyScore,
      publicImpactScore,
      ageScore,
      calculatedAt: new Date(),
    },
  };
}

module.exports = { calculatePriority };
