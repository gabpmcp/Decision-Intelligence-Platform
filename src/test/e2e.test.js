import { test } from 'node:test';
import assert from 'node:assert/strict';

import { chain } from '../shared/chain.js';
import { createStore } from '../infrastructure/event-store/store.js';

import * as connectionAgg from '../domains/observation/aggregates/connection.js';
import * as baggageAgg from '../domains/observation/aggregates/baggage.js';
import * as runnerAgg from '../domains/observation/aggregates/runner.js';

import { apply as applyConnectionView } from '../domains/observation/projections/connection.js';
import { apply as applyBaggageView } from '../domains/observation/projections/baggage.js';
import { apply as applyRunnerView, available } from '../domains/observation/projections/runner.js';

import { detect } from '../domains/observation/detectors/baggageRisk.js';
import { buildContext } from '../domains/observation/context/buildContext.js';

import { allowedCommands as connectionAllowedCommands } from '../domains/decision/candidates/fsm/connection.js';
import { generate } from '../domains/decision/candidates/generate.js';
import { estimate } from '../domains/decision/estimation/estimate.js';
import { defaultWeights } from '../domains/decision/objectives/weights.js';
import { rank } from '../domains/decision/scoring/score.js';
import { resolve } from '../domains/decision/resolution/resolve.js';

import { createDecide } from '../domains/execution/deciders/decide.js';
import { createDispatchRunner } from '../domains/execution/handlers/dispatchRunner.js';

test('e2e: Slice 1 — Protect Baggage Connection runs deterministically end to end', () => {
  const store = createStore();
  const CONNECTION_ID = 'CONN-123';
  const BAG_ID = 'BAG-001';
  const RUNNERS = ['RUNNER-04', 'RUNNER-07'];

  store.append({ aggregateId: CONNECTION_ID, aggregateType: 'Connection', eventType: 'ConnectionCreated', payload: { remainingMinutes: 30 } }, 0);
  store.append({ aggregateId: CONNECTION_ID, aggregateType: 'Connection', eventType: 'ConnectionAtRiskDetected', payload: { remainingMinutes: 18 } }, 1);
  store.append({ aggregateId: BAG_ID, aggregateType: 'Baggage', eventType: 'BagCreated', payload: { flightId: 'LA302' } }, 0);
  store.append({ aggregateId: BAG_ID, aggregateType: 'Baggage', eventType: 'BagLoaded', payload: {} }, 1);
  store.append({ aggregateId: BAG_ID, aggregateType: 'Baggage', eventType: 'BagTransferStarted', payload: { transferEta: 25 } }, 2);
  store.append({ aggregateId: BAG_ID, aggregateType: 'Baggage', eventType: 'BagTransferDelayed', payload: {} }, 3);
  RUNNERS.forEach((runnerId) => store.append({ aggregateId: runnerId, aggregateType: 'Runner', eventType: 'RunnerCreated', payload: {} }, 0));

  const connection = store.replay(CONNECTION_ID, applyConnectionView, undefined);
  const baggage = store.replay(BAG_ID, applyBaggageView, undefined);
  const runners = store.all().reduce(applyRunnerView, {});
  const resources = { available: available(runners) };

  const opportunity = detect({ connection, baggage });
  assert.equal(opportunity.decisionRequired, true);

  const context = buildContext(opportunity, { connection, baggage, resources });

  const allowedCommands = connectionAllowedCommands(connection.status).map(({ command }) =>
    command === 'AssignRunner' ? { type: 'AssignRunner', eligibleRunners: resources.available.map((r) => r.runnerId) } : { type: command },
  );

  const ranked = chain(allowedCommands)
    .then(generate)
    .then((candidates) => candidates.map(estimate))
    .then(rank(defaultWeights))
    .value();

  assert.equal(ranked[0].command.type, 'AssignRunner');

  const resolved = resolve(context.episodeId, { connectionId: connection.connectionId, bagId: baggage.bagId })(ranked);

  const aggregates = {
    Runner: { apply: runnerAgg.apply, commands: { assign: runnerAgg.assign, release: runnerAgg.release } },
    Connection: { apply: connectionAgg.apply, commands: { protect: connectionAgg.protect } },
    Baggage: { apply: baggageAgg.apply, commands: { prioritize: baggageAgg.prioritize, assignFlight: baggageAgg.assignFlight } },
  };
  const decide = createDecide({ store, aggregates });
  const decision = decide(resolved);
  assert.equal(decision.accepted, true);
  assert.equal(decision.events[0].eventType, 'RunnerAssigned');

  const dispatchRunner = createDispatchRunner({ store });
  const dispatch = dispatchRunner(decision.events[0], baggage.bagId);
  assert.equal(dispatch.events[0].eventType, 'BagPriorityUpdated');

  const finalRunners = store.all().reduce(applyRunnerView, {});
  assert.equal(finalRunners[resolved.intent.aggregateId].status, 'ASSIGNED');

  const finalBaggage = store.replay(BAG_ID, applyBaggageView, undefined);
  assert.equal(finalBaggage.priority, 'HIGH');
});
