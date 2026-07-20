import { EventType } from '../../../shared/domain-events/types.js';

// Cap.11 — read model consumed by the Decision Opportunity Detector (pendingTransfer, transferEta).

export const apply = (state, event) => {
  switch (event.eventType) {
    case EventType.BagCreated:
      return { bagId: event.aggregateId, flightId: event.payload.flightId, status: 'CREATED', pendingTransfer: false };
    case EventType.BagLoaded:
      return { ...state, status: 'LOADED' };
    case EventType.BagTransferStarted:
      return { ...state, status: 'TRANSFER_PENDING', pendingTransfer: true, transferEta: event.payload.transferEta };
    case EventType.BagTransferDelayed:
      return { ...state, status: 'TRANSFER_PENDING', pendingTransfer: true, delayed: true };
    case EventType.BagPriorityUpdated:
      return { ...state, priority: event.payload.priority };
    default:
      return state;
  }
};
