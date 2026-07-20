import { domainError } from '../../../shared/errors/index.js';
import { EventType } from '../../../shared/domain-events/types.js';

// Cap.09 — invariant: a runner cannot receive a new assignment while executing another operation.

export const apply = (state, event) => {
  switch (event.eventType) {
    case EventType.RunnerCreated:
      return { runnerId: event.aggregateId, status: 'AVAILABLE' };
    case EventType.RunnerAssigned:
      return { ...state, status: 'ASSIGNED', assignmentId: event.payload.assignmentId };
    case EventType.RunnerReleased:
      return { ...state, status: 'AVAILABLE', assignmentId: undefined };
    default:
      return state;
  }
};

export const assign = (state, command) => {
  if (state.status !== 'AVAILABLE') {
    throw domainError('RunnerUnavailable', 'runner cannot receive a new assignment while executing another operation', {
      runnerId: state.runnerId,
      status: state.status,
    });
  }
  return { eventType: EventType.RunnerAssigned, payload: command };
};

export const release = (state, command) => {
  if (state.status !== 'ASSIGNED' && state.status !== 'EXECUTING') {
    throw domainError('RunnerNotAssigned', 'runner has no active assignment to release', { runnerId: state.runnerId });
  }
  return { eventType: EventType.RunnerReleased, payload: command };
};
