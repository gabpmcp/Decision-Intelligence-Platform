import { apply as applyRunner } from '../aggregates/runner.js';

// Cap.11 — resource projection consumed by the Candidate Generator/Outcome Estimator.
// Reuses the aggregate reducer per runner id, folded across every Runner event (not one aggregateId).

export const apply = (state, event) => {
  if (event.aggregateType !== 'Runner') return state;
  return { ...state, [event.aggregateId]: applyRunner(state[event.aggregateId], event) };
};

export const available = (state) => Object.values(state).filter((runner) => runner.status === 'AVAILABLE');
