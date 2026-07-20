// Cap.13 — immutable Decision Context. Built once from a snapshot; the episode is evaluated
// against this snapshot even if operational state changes afterwards.

export const buildContext = (opportunity, projections, policies = [], constraints = []) => ({
  episodeId: `EP-${crypto.randomUUID().slice(0, 8)}`,
  opportunity,
  operationalState: {
    connection: projections.connection,
    baggage: projections.baggage,
    resources: projections.resources,
  },
  constraints,
  policies,
  timestamp: new Date().toISOString(),
});
