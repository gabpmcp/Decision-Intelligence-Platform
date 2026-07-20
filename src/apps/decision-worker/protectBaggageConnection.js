import { chain } from '../../shared/chain.js';
import { createStore } from '../../infrastructure/event-store/store.js';

import * as connectionAgg from '../../domains/observation/aggregates/connection.js';
import * as baggageAgg from '../../domains/observation/aggregates/baggage.js';
import * as runnerAgg from '../../domains/observation/aggregates/runner.js';

import { apply as applyConnectionView } from '../../domains/observation/projections/connection.js';
import { apply as applyBaggageView } from '../../domains/observation/projections/baggage.js';
import { apply as applyRunnerView, available } from '../../domains/observation/projections/runner.js';

import { detect } from '../../domains/observation/detectors/baggageRisk.js';
import { buildContext } from '../../domains/observation/context/buildContext.js';

import { allowedCommands as connectionAllowedCommands } from '../../domains/decision/candidates/fsm/connection.js';
import { generate } from '../../domains/decision/candidates/generate.js';
import { estimate } from '../../domains/decision/estimation/estimate.js';
import { defaultWeights } from '../../domains/decision/objectives/weights.js';
import { rank } from '../../domains/decision/scoring/score.js';
import { resolve } from '../../domains/decision/resolution/resolve.js';

import { createDecide } from '../../domains/execution/deciders/decide.js';
import { createDispatchRunner } from '../../domains/execution/handlers/dispatchRunner.js';

// Slice 1 — Protect Baggage Connection (Cap.07 Principle 9), fully deterministic, no LLM/RAG.

const store = createStore();
const CONNECTION_ID = 'CONN-123';
const BAG_ID = 'BAG-001';
const RUNNERS = ['RUNNER-04', 'RUNNER-07'];

// 1. Observation — seed the operational fixture.
store.append({ aggregateId: CONNECTION_ID, aggregateType: 'Connection', eventType: 'ConnectionCreated', payload: { remainingMinutes: 30 } }, 0);
store.append({ aggregateId: CONNECTION_ID, aggregateType: 'Connection', eventType: 'ConnectionAtRiskDetected', payload: { remainingMinutes: 18 } }, 1);
store.append({ aggregateId: BAG_ID, aggregateType: 'Baggage', eventType: 'BagCreated', payload: { flightId: 'LA302' } }, 0);
store.append({ aggregateId: BAG_ID, aggregateType: 'Baggage', eventType: 'BagLoaded', payload: {} }, 1);
store.append({ aggregateId: BAG_ID, aggregateType: 'Baggage', eventType: 'BagTransferStarted', payload: { transferEta: 25 } }, 2);
store.append({ aggregateId: BAG_ID, aggregateType: 'Baggage', eventType: 'BagTransferDelayed', payload: {} }, 3);
RUNNERS.forEach((runnerId) => store.append({ aggregateId: runnerId, aggregateType: 'Runner', eventType: 'RunnerCreated', payload: {} }, 0));

// 2. Rebuild read models from the event stream.
const connection = store.replay(CONNECTION_ID, applyConnectionView, undefined);
const baggage = store.replay(BAG_ID, applyBaggageView, undefined);
const runners = store.all().reduce(applyRunnerView, {});
const resources = { available: available(runners) };

console.log('--- operational state ---');
console.log({ connection, baggage, resources });

// 3. Decision Opportunity Detection.
const opportunity = detect({ connection, baggage });
console.log('\n--- decision opportunity ---');
console.log(opportunity);

if (!opportunity.decisionRequired) {
  console.log('No decision required — exiting.');
  process.exit(0);
}

// 4. Decision Context Builder (immutable snapshot).
const context = buildContext(opportunity, { connection, baggage, resources });
console.log('\n--- decision context ---');
console.log(context);

// 5. FSM -> Candidate Generator -> Outcome Estimator -> Objective Scoring.
const allowedFsmCommands = connectionAllowedCommands(connection.status);
const allowedCommands = allowedFsmCommands.map(({ command }) =>
  command === 'AssignRunner'
    ? { type: 'AssignRunner', eligibleRunners: resources.available.map((r) => r.runnerId) }
    : { type: command },
);

const ranked = chain(allowedCommands)
  .then(generate)
  .then((candidates) => candidates.map(estimate))
  .then(rank(defaultWeights))
  .value();

console.log('\n--- ranked candidates ---');
console.log(ranked);

// 6. Candidate Resolution (skips Decision Router/RAG/LLM — one candidate clearly dominates).
const resolved = resolve(context.episodeId, { connectionId: connection.connectionId, bagId: baggage.bagId })(ranked);
console.log('\n--- resolved decision ---');
console.log(resolved);

// 7. Decider — final domain authority.
const aggregates = {
  Runner: { apply: runnerAgg.apply, commands: { assign: runnerAgg.assign, release: runnerAgg.release } },
  Connection: { apply: connectionAgg.apply, commands: { protect: connectionAgg.protect } },
  Baggage: { apply: baggageAgg.apply, commands: { prioritize: baggageAgg.prioritize, assignFlight: baggageAgg.assignFlight } },
};
const decide = createDecide({ store, aggregates });
const decision = decide(resolved);
console.log('\n--- decider outcome ---');
console.log(decision);

// 8. Event Handlers — mock external effect closing the loop.
if (decision.accepted && resolved.command.type === 'AssignRunner') {
  const dispatchRunner = createDispatchRunner({ store });
  const dispatch = dispatchRunner(decision.events[0], baggage.bagId);
  console.log('\n--- dispatch handler outcome ---');
  console.log(dispatch);
}

// 9. Final state.
console.log('\n--- final projections ---');
console.log({
  connection: store.replay(CONNECTION_ID, applyConnectionView, undefined),
  baggage: store.replay(BAG_ID, applyBaggageView, undefined),
  runners: store.all().reduce(applyRunnerView, {}),
});

console.log('\n--- full event log ---');
console.log(store.all().map((e) => `${e.aggregateType}/${e.aggregateId} v${e.version} ${e.eventType}`));
