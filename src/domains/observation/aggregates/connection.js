import { domainError } from '../../../shared/errors/index.js';
import { EventType } from '../../../shared/domain-events/types.js';

// Cap.09 — invariant: a connection cannot transition to PROTECTED after DEPARTED.

export const apply = (state, event) => {
  switch (event.eventType) {
    case EventType.ConnectionCreated:
      return { connectionId: event.aggregateId, status: 'CREATED', remainingMinutes: event.payload.remainingMinutes };
    case EventType.ConnectionAtRiskDetected:
      return { ...state, status: 'AT_RISK', remainingMinutes: event.payload.remainingMinutes };
    case EventType.ConnectionProtected:
      return { ...state, status: 'PROTECTED' };
    case EventType.ConnectionDeparted:
      return { ...state, status: 'DEPARTED' };
    default:
      return state;
  }
};

export const protect = (state, command) => {
  if (state.status === 'DEPARTED') {
    throw domainError('InvalidTransition', 'connection cannot be protected after departure', {
      connectionId: state.connectionId,
    });
  }
  return { eventType: EventType.ConnectionProtected, payload: command };
};
