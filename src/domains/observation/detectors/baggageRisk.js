// Cap.12 — Decision Opportunity Detector. Only answers "is it worth reasoning about this?".
// Rule (literal): state.baggage.pendingTransfer && state.connection.remainingMinutes < state.baggage.transferEta
// urgency/confidence formulas are not given literally by the doc — this is a deterministic MVP heuristic.

export const detect = (state) => {
  const atRisk = state.baggage.pendingTransfer && state.connection.remainingMinutes < state.baggage.transferEta;

  if (!atRisk) {
    return { decisionRequired: false, reason: 'Operational deviation within acceptable thresholds' };
  }

  const gapMinutes = state.baggage.transferEta - state.connection.remainingMinutes;

  return {
    decisionRequired: true,
    decisionOpportunityType: 'connection_protection',
    urgency: state.connection.remainingMinutes <= 10 ? 'high' : 'medium',
    triggerReason: `Baggage transfer ETA (${state.baggage.transferEta}m) exceeds remaining connection time (${state.connection.remainingMinutes}m)`,
    confidence: Math.min(0.95, Math.max(0.5, gapMinutes / state.baggage.transferEta)),
  };
};
