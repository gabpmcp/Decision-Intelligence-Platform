import { domainError } from '../../shared/errors/index.js';
import { makeEvent } from '../../shared/domain-events/types.js';

// Cap.10: append-only, optimistic concurrency, version = count of prior events for that aggregate.
export const createStore = () => {
  const events = [];

  const stream = (aggregateId) => events.filter((e) => e.aggregateId === aggregateId);

  const version = (aggregateId) => stream(aggregateId).length;

  const append = (draft, expectedVersion) => {
    const current = version(draft.aggregateId);
    if (current !== expectedVersion) {
      throw domainError('ConcurrencyConflict', `expected version ${expectedVersion}, got ${current}`, {
        aggregateId: draft.aggregateId,
        expectedVersion,
        currentVersion: current,
      });
    }
    const event = makeEvent({ ...draft, version: current + 1 });
    events.push(event);
    return event;
  };

  const replay = (aggregateId, apply, initial) => stream(aggregateId).reduce(apply, initial);

  const all = () => [...events];

  return { append, stream, version, replay, all };
};
