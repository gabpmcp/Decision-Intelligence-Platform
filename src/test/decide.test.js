import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createStore } from '../infrastructure/event-store/store.js';
import * as runner from '../domains/observation/aggregates/runner.js';
import { createDecide } from '../domains/execution/deciders/decide.js';

const aggregates = { Runner: { apply: runner.apply, commands: { assign: runner.assign, release: runner.release } } };

const makeResolved = (decisionId, runnerId) => ({
  decisionId,
  episodeId: 'EP-test',
  candidateId: `cand-${runnerId}`,
  command: { type: 'AssignRunner', parameters: { runnerId } },
  score: 1,
  intent: { aggregateType: 'Runner', aggregateId: runnerId, commandType: 'assign', commandArgs: { assignmentId: 'A-1' } },
});

test('decide: accepts a valid assignment and emits the operational event', () => {
  const store = createStore();
  store.append({ aggregateId: 'R-1', aggregateType: 'Runner', eventType: 'RunnerCreated', payload: {} }, 0);
  const decide = createDecide({ store, aggregates });

  const result = decide(makeResolved('DEC-1', 'R-1'));
  assert.equal(result.accepted, true);
  assert.equal(result.events[0].eventType, 'RunnerAssigned');
  assert.equal(store.version('EP-test'), 1);
});

test('decide: rejects when the runner is no longer available', () => {
  const store = createStore();
  store.append({ aggregateId: 'R-1', aggregateType: 'Runner', eventType: 'RunnerCreated', payload: {} }, 0);
  store.append({ aggregateId: 'R-1', aggregateType: 'Runner', eventType: 'RunnerAssigned', payload: { assignmentId: 'PRIOR' } }, 1);
  const decide = createDecide({ store, aggregates });

  const result = decide(makeResolved('DEC-2', 'R-1'));
  assert.equal(result.accepted, false);
  assert.equal(result.type, 'RunnerUnavailable');
});

test('decide: idempotent for the same decisionId', () => {
  const store = createStore();
  store.append({ aggregateId: 'R-1', aggregateType: 'Runner', eventType: 'RunnerCreated', payload: {} }, 0);
  const decide = createDecide({ store, aggregates });

  const first = decide(makeResolved('DEC-3', 'R-1'));
  const second = decide(makeResolved('DEC-3', 'R-1'));

  assert.equal(first.accepted, true);
  assert.equal(second.idempotent, true);
  assert.equal(store.version('R-1'), 2); // RunnerCreated + RunnerAssigned only, no duplicate
});
