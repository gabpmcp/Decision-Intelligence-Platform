import { EventType } from '../../../shared/domain-events/types.js';

// Cap.24 — "AI can recommend. The domain decides." Final authority before any operational event
// is emitted. Flow: load aggregates -> validate state -> check invariants -> check concurrency ->
// accept or reject -> emit domain events. Idempotent per decisionId.

export const createDecide = ({ store, aggregates }) => {
  const processed = new Set();

  return (resolved) => {
    if (processed.has(resolved.decisionId)) {
      return { accepted: true, idempotent: true, events: [] };
    }

    const { aggregateType, aggregateId, commandType, commandArgs } = resolved.intent;
    const aggregate = aggregates[aggregateType];
    const state = store.replay(aggregateId, aggregate.apply, undefined);
    const expectedVersion = store.version(aggregateId);

    try {
      const draft = aggregate.commands[commandType](state, commandArgs);
      const operationalEvent = store.append(
        { aggregateId, aggregateType, eventType: draft.eventType, payload: draft.payload },
        expectedVersion,
      );

      store.append(
        {
          aggregateId: resolved.episodeId,
          aggregateType: 'DecisionEpisode',
          eventType: EventType.DecisionValidated,
          payload: { decisionId: resolved.decisionId, candidateId: resolved.candidateId, score: resolved.score },
        },
        store.version(resolved.episodeId),
      );

      processed.add(resolved.decisionId);
      return { accepted: true, events: [operationalEvent] };
    } catch (error) {
      store.append(
        {
          aggregateId: resolved.episodeId,
          aggregateType: 'DecisionEpisode',
          eventType: EventType.DecisionRejected,
          payload: { decisionId: resolved.decisionId, reason: error.message, type: error.type },
        },
        store.version(resolved.episodeId),
      );
      return { accepted: false, reason: error.message, type: error.type };
    }
  };
};
