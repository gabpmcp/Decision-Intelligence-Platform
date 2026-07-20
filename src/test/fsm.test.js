import { test } from 'node:test';
import assert from 'node:assert/strict';

import * as connectionFsm from '../domains/decision/candidates/fsm/connection.js';
import * as runnerFsm from '../domains/decision/candidates/fsm/runner.js';

test('connection FSM: AT_RISK allows AssignRunner and PrioritizeBaggage', () => {
  const commands = connectionFsm.allowedCommands('AT_RISK').map((t) => t.command);
  assert.deepEqual(commands.sort(), ['AssignRunner', 'PrioritizeBaggage']);
  assert.equal(connectionFsm.canTransition('AT_RISK', 'AssignRunner'), true);
});

test('runner FSM: AVAILABLE -> COMPLETED directly is rejected', () => {
  assert.equal(runnerFsm.canTransition('AVAILABLE', 'Complete'), false);
  assert.equal(runnerFsm.canTransition('AVAILABLE', 'Assign'), true);
});

test('runner FSM: full lifecycle path is allowed step by step', () => {
  assert.equal(runnerFsm.canTransition('AVAILABLE', 'Assign'), true);
  assert.equal(runnerFsm.canTransition('ASSIGNED', 'Execute'), true);
  assert.equal(runnerFsm.canTransition('EXECUTING', 'Complete'), true);
  assert.equal(runnerFsm.canTransition('COMPLETED', 'Reset'), true);
});
