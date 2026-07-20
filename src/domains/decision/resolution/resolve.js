// Cap.06/23 — when one candidate clearly dominates, resolve directly to an operational command,
// skipping Decision Router / RAG / LLM (added in later phases, not part of this slice).

const toIntent = {
  AssignRunner: (command, context) => ({
    aggregateType: 'Runner',
    aggregateId: command.parameters.runnerId,
    commandType: 'assign',
    commandArgs: { assignmentId: `ASSIGN-${crypto.randomUUID().slice(0, 8)}`, connectionId: context.connectionId },
  }),
  PrioritizeBaggage: (command, context) => ({
    aggregateType: 'Baggage',
    aggregateId: context.bagId,
    commandType: 'prioritize',
    commandArgs: { priority: 'HIGH' },
  }),
};

export const resolve = (episodeId, context) => (ranked) => {
  const [selected] = ranked;
  return {
    decisionId: `DEC-${crypto.randomUUID().slice(0, 8)}`,
    episodeId,
    candidateId: selected.candidateId,
    command: selected.command,
    score: selected.score,
    intent: toIntent[selected.command.type](selected.command, context),
  };
};
