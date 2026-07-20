import { EventType } from '../../../shared/domain-events/types.js';

// Cap.11 — read model, eventually consistent, reconstructible by replay.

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
