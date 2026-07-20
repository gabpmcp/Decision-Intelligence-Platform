import { EventType } from '../../../shared/domain-events/types.js';

// Cap.25 — mock Operational Handler. Real "Baggage System API" integration is step 14, out of
// scope for this slice: this simulates the external effect and closes the loop with BagPriorityUpdated.
// Idempotent per assignmentId.

export const createDispatchRunner = ({ store }) => {
  const dispatched = new Set();

  return (runnerAssignedEvent, bagId) => {
    const { assignmentId } = runnerAssignedEvent.payload;
    if (dispatched.has(assignmentId)) {
      return { dispatched: true, idempotent: true, events: [] };
    }

    // Simulated external call: "Baggage System API" prioritizes the bag for the assigned runner.
    const event = store.append(
      {
        aggregateId: bagId,
        aggregateType: 'Baggage',
        eventType: EventType.BagPriorityUpdated,
        payload: { priority: 'HIGH', reason: 'runner dispatched', assignmentId },
      },
      store.version(bagId),
    );

    dispatched.add(assignmentId);
    return { dispatched: true, events: [event] };
  };
};
