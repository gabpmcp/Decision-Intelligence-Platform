import { test } from 'node:test';
import assert from 'node:assert/strict';

import { score } from '../domains/decision/scoring/score.js';

// Golden test — Cap.19 literal example.
// weights: Connection Protection 0.5, Delay Reduction 0.3, Resource Efficiency 0.2
// Candidate A: +10, +4, +2 -> 6.6
// Candidate B: +6, +8, +5 -> the doc states "6.5", but (6*0.5)+(8*0.3)+(5*0.2) = 3+2.4+1.0 = 6.4.
// This is an arithmetic typo in Cap.19 itself — the test asserts the mathematically correct value,
// not the doc's stated one. The qualitative conclusion ("A ranks slightly higher than B") still holds.
const close = (a, b) => Math.abs(a - b) < 1e-9;

test('score: replicates the literal Cap.19 example (with corrected Candidate B arithmetic)', () => {
  const weights = { connectionProtection: 0.5, delayReduction: 0.3, resourceEfficiency: 0.2 };
  const candidateA = { connectionProtection: 10, delayReduction: 4, resourceEfficiency: 2 };
  const candidateB = { connectionProtection: 6, delayReduction: 8, resourceEfficiency: 5 };

  assert.ok(close(score(weights)(candidateA), 6.6));
  assert.ok(close(score(weights)(candidateB), 6.4));
  assert.ok(score(weights)(candidateA) > score(weights)(candidateB));
});
