// Cap.19 — Score(candidate) = Σ(Expected Impact × Objective Weight). Constraints/invariants are
// resolved before this stage; this function assumes every candidate it receives is already valid.

export const score = (weights) => (impacts) =>
  Object.entries(weights).reduce((total, [objective, weight]) => total + (impacts[objective] ?? 0) * weight, 0);

export const rank = (weights) => (estimated) =>
  estimated
    .map((candidate) => ({ ...candidate, score: score(weights)(candidate.expectedOutcome.metricScores) }))
    .sort((a, b) => b.score - a.score)
    .map((candidate, index) => ({ ...candidate, rank: index + 1 }));
