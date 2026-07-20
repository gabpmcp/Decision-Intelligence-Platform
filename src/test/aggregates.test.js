import { test } from 'node:test';
import assert from 'node:assert/strict';

import * as runner from '../domains/observation/aggregates/runner.js';
import * as connection from '../domains/observation/aggregates/connection.js';
import * as baggage from '../domains/observation/aggregates/baggage.js';

test('runner: assign rejected unless AVAILABLE', () => {
  const created = runner.apply(undefined, { aggregateId: 'R-1', eventType: 'RunnerCreated', payload: {} });
  const draft = runner.assign(created, { assignmentId: 'A-1' });
  assert.equal(draft.eventType, 'RunnerAssigned');

  const assigned = runner.apply(created, { eventType: 'RunnerAssigned', payload: { assignmentId: 'A-1' } });
  assert.throws(() => runner.assign(assigned, { assignmentId: 'A-2' }), /cannot receive a new assignment/i);
});

test('runner: replay is deterministic (same stream -> same state)', () => {
  const events = [
    { aggregateId: 'R-1', eventType: 'RunnerCreated', payload: {} },
    { eventType: 'RunnerAssigned', payload: { assignmentId: 'A-1' } },
  ];
  const a = events.reduce(runner.apply, undefined);
  const b = events.reduce(runner.apply, undefined);
  assert.deepEqual(a, b);
  assert.equal(a.status, 'ASSIGNED');
});

test('connection: cannot protect after DEPARTED', () => {
  const departed = { connectionId: 'CONN-1', status: 'DEPARTED' };
  assert.throws(() => connection.protect(departed, {}), /departure/i);

  const atRisk = { connectionId: 'CONN-1', status: 'AT_RISK' };
  assert.equal(connection.protect(atRisk, {}).eventType, 'ConnectionProtected');
});

test('baggage: belongs to exactly one outbound flight', () => {
  const state = { bagId: 'BAG-1', flightId: 'LA302' };
  assert.throws(() => baggage.assignFlight(state, { flightId: 'LA999' }), /exactly one/i);
  assert.doesNotThrow(() => baggage.assignFlight(state, { flightId: 'LA302' }));
});
