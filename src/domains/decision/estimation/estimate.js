// Cap.18 — deterministic heuristic estimator (no ML/simulation in the MVP).
// estimateRecovery(candidate) literal rule: AssignRunner -> {probability: 0.9, confidence: 0.7}, else -> {probability: 0.4, confidence: 0.6}.
// Mapping that probability into per-objective metricScores/impact is an MVP interpretation — not literal in the doc.

const recovery = (command) =>
  command.type === 'AssignRunner' ? { probability: 0.9, confidence: 0.7 } : { probability: 0.4, confidence: 0.6 };

const byCommandType = {
  AssignRunner: { punctuality: 1.0, resourceEfficiency: 0.58, operationalCost: 0.25, delayReductionMinutes: 8 },
  PrioritizeBaggage: { punctuality: 0.5, resourceEfficiency: 0.9, operationalCost: 0.1, delayReductionMinutes: 3 },
};

export const estimate = (candidate) => {
  const { probability, confidence } = recovery(candidate.command);
  const profile = byCommandType[candidate.command.type] ?? byCommandType.PrioritizeBaggage;

  return {
    candidateId: candidate.candidateId,
    command: candidate.command,
    expectedOutcome: {
      metricScores: {
        baggageProtection: probability,
        punctuality: profile.punctuality,
        resourceEfficiency: profile.resourceEfficiency,
      },
      operationalCost: profile.operationalCost,
      impact: { delayReductionMinutes: profile.delayReductionMinutes, connectionRecoveryProbability: probability },
      confidence,
    },
  };
};
