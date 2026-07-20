/**
 * @typedef {Object} DomainEvent
 * @property {string} eventId
 * @property {string} aggregateId
 * @property {string} aggregateType
 * @property {string} eventType
 * @property {number} version
 * @property {Object} payload
 * @property {string} occurredAt
 */

// Cap.10 base shape: { eventId, aggregateId, aggregateType, eventType, version, payload, occurredAt }

export const EventType = Object.freeze({
  // operational stream
  BagCreated: 'BagCreated',
  BagLoaded: 'BagLoaded',
  BagTransferStarted: 'BagTransferStarted',
  BagTransferDelayed: 'BagTransferDelayed',
  ConnectionCreated: 'ConnectionCreated',
  ConnectionAtRiskDetected: 'ConnectionAtRiskDetected',
  ConnectionProtected: 'ConnectionProtected',
  ConnectionDeparted: 'ConnectionDeparted',
  RunnerCreated: 'RunnerCreated',
  RunnerAssigned: 'RunnerAssigned',
  RunnerReleased: 'RunnerReleased',
  BagPriorityUpdated: 'BagPriorityUpdated',
  // decision stream
  DecisionOpportunityDetected: 'DecisionOpportunityDetected',
  CandidatesGenerated: 'CandidatesGenerated',
  CandidateSelected: 'CandidateSelected',
  DecisionValidated: 'DecisionValidated',
  DecisionRejected: 'DecisionRejected',
});

/** @param {{aggregateId: string, aggregateType: string, eventType: string, version: number, payload: Object, occurredAt?: string}} draft
 *  @returns {DomainEvent} */
export const makeEvent = (draft) => ({
  eventId: crypto.randomUUID(),
  occurredAt: new Date().toISOString(),
  ...draft,
});
