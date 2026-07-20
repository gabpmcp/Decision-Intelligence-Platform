import { domainError } from '../../../shared/errors/index.js';
import { EventType } from '../../../shared/domain-events/types.js';

// Cap.09 / Cap.05 — invariant: a baggage item belongs to exactly one outbound flight.

export const apply = (state, event) => {
  switch (event.eventType) {
    case EventType.BagCreated:
      return { bagId: event.aggregateId, flightId: event.payload.flightId, status: 'CREATED' };
    case EventType.BagLoaded:
      return { ...state, status: 'LOADED' };
    case EventType.BagTransferStarted:
      return { ...state, status: 'TRANSFER_PENDING', transferEta: event.payload.transferEta };
    case EventType.BagTransferDelayed:
      return { ...state, status: 'TRANSFER_PENDING', delayed: true };
    case EventType.BagPriorityUpdated:
      return { ...state, priority: event.payload.priority };
    default:
      return state;
  }
};

export const prioritize = (state, command) => ({ eventType: EventType.BagPriorityUpdated, payload: command });

export const assignFlight = (state, command) => {
  if (state.flightId && state.flightId !== command.flightId) {
    throw domainError('BagAlreadyAssigned', 'a baggage item belongs to exactly one outbound flight', {
      bagId: state.bagId,
      currentFlightId: state.flightId,
      requestedFlightId: command.flightId,
    });
  }
  return { eventType: EventType.BagCreated, payload: command };
};
