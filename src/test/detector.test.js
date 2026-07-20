import { test } from 'node:test';
import assert from 'node:assert/strict';

import { detect } from '../domains/observation/detectors/baggageRisk.js';

test('detector: flags opportunity when transfer ETA exceeds remaining connection time', () => {
  const result = detect({
    connection: { remainingMinutes: 18 },
    baggage: { pendingTransfer: true, transferEta: 25 },
  });
  assert.equal(result.decisionRequired, true);
  assert.equal(result.decisionOpportunityType, 'connection_protection');
});

test('detector: no opportunity when within acceptable thresholds (prefer false negatives)', () => {
  const result = detect({
    connection: { remainingMinutes: 40 },
    baggage: { pendingTransfer: true, transferEta: 25 },
  });
  assert.equal(result.decisionRequired, false);
});

test('detector: no opportunity when baggage is not pending transfer', () => {
  const result = detect({
    connection: { remainingMinutes: 5 },
    baggage: { pendingTransfer: false, transferEta: 25 },
  });
  assert.equal(result.decisionRequired, false);
});
