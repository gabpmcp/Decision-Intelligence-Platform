# Chapter 14 — Risk Predictor

Version: 1.0

Status: Draft

---

# Introduction

The previous chapters completed the Observation Layer.

The platform can now:

- reconstruct operational reality;
- detect situations where intervention may create value;
- build a bounded decision context.

However, before generating possible actions, the platform must understand the current operational risk.

The Risk Predictor is the first component of the Decision Construction Layer.

Its responsibility is not deciding what should happen.

Its responsibility is answering:

> What is likely to happen if no action is taken?

---

## Input Preconditions

The Risk Predictor is executed only after a decision opportunity has been identified.

The Risk Predictor does not determine whether a decision should exist.

It evaluates the potential consequences of an already identified decision opportunity.

---

# Purpose

Operational decisions exist because the future may be worse than the present.

The Risk Predictor estimates potential negative outcomes under the current trajectory.

Examples:

Without intervention:

```
Will baggage miss the connection?
```

```
Will the aircraft miss its departure slot?
```

```
Will passenger disruption increase?
```

```
Will resource congestion become critical?
```

The predictor transforms uncertainty into measurable operational risk.

---

# Position in the Decision Pipeline

The Risk Predictor receives the output of the Observation Layer.

```
Decision Context

↓

Risk Predictor

↓

Operational Risk Assessment

↓

Operational Objective Engine

↓

Candidate Generation
```

The predictor does not know possible solutions yet.

It evaluates the current situation before alternatives exist.

---

# Responsibility

The Risk Predictor has one responsibility:

> Predict future consequences associated with a decision opportunity.

It must:

- analyze the Decision Context;
- evaluate current trajectory;
- estimate future risks;
- provide confidence levels;
- expose evidence supporting predictions.

It must not:

- generate actions;
- optimize objectives;
- select candidates;
- modify operational state.

---

# Input

The Risk Predictor receives a Decision Context.

Example:

```json
{
  "episodeId": "EP-421",

  "opportunityType": "BAGGAGE_PROTECTION",

  "connection": {

    "remainingMinutes": 18

  },

  "baggage": {

    "transferStatus": "PENDING"

  },

  "resources": {

    "availableRunners": 2

  }
}
```

---

# Output

The predictor produces an Operational Risk Assessment.

Example:

```json
{
  "episodeId": "EP-421",

  "risks": [

    {
      "type": "BAGGAGE_MISCONNECTION",

      "probability": 0.78,

      "impact": 0.9,

      "confidence": 0.84
    }

  ]
}
```

---

# Risk Is Not a Decision

A critical architectural distinction:

Risk prediction:

```
There is an 78% probability of baggage misconnection.
```

Decision:

```
Assign runner RUNNER-04.
```

The first describes reality.

The second changes reality.

The Risk Predictor only performs the first operation.

---

# Risk Model

Operational risk can be represented as:

```
Risk

=

Probability

×

Impact
```

The platform does not necessarily need a single risk number.

Different operational situations may require different risk dimensions.

Example:

```json
{
  "riskMetrics": {

    "probability": 0.78,

    "customerImpact": 0.95,

    "operationalImpact": 0.7,

    "financialImpact": 0.4

  }
}
```

---

# Prediction Sources

The MVP should support multiple prediction strategies.

The architecture intentionally does not assume a single ML model.

Risk estimation may come from:

---

## Heuristic Rules

The first implementation strategy.

Example:

```javascript
function predictBaggageRisk(context) {

  if (
    context.remainingMinutes < 
    context.transferTime
  ) {

    return {

      probability: 0.8,

      confidence: 0.9

    };

  }

}
```

Advantages:

- deterministic;
- explainable;
- easy to validate.

---

## Historical Analysis

Historical operational data can estimate patterns.

Example:

```
Similar connections in the last 12 months

↓

Average failure probability
```

Useful for:

- seasonal effects;
- airport patterns;
- route behavior.

---

## Machine Learning Models

ML models can capture complex relationships.

Examples:

- connection failure prediction;
- delay propagation;
- resource congestion.

The output remains an estimate.

The model never decides.

---

## Simulation

Some scenarios require exploring possible futures.

Example:

```
Simulate airport operation

with current resource availability

↓

Estimate possible outcomes
```

Useful for:

- complex disruptions;
- cascading effects.

---

# Prediction Evidence

Every prediction should include supporting evidence.

Example:

```json
{
  "prediction": {

    "risk": "BAGGAGE_MISCONNECTION"

  },

  "evidence": [

    {

      "factor": "TRANSFER_TIME",

      "value": "18 minutes"

    },

    {

      "factor": "BAG_STATUS",

      "value": "NOT_TRANSFERRED"

    }

  ]
}
```

Evidence enables:

- explainability;
- debugging;
- model evaluation.

---

# Confidence Estimation

Predictions are uncertain.

The predictor should communicate confidence.

Example:

```json
{
  "prediction": {

    "value": 0.78,

    "confidence": 0.84

  }
}
```

Confidence may depend on:

- data completeness;
- model performance;
- similarity with historical cases;
- prediction horizon.

---

# Multiple Risks

An operational situation may contain several risks simultaneously.

Example:

```json
{
  "risks": [

    {
      "type": "BAGGAGE_FAILURE",

      "score": 0.78

    },

    {
      "type": "PASSENGER_DISRUPTION",

      "score": 0.62

    },

    {
      "type": "DEPARTURE_DELAY",

      "score": 0.35

    }

  ]
}
```

The Operational Objective Engine later determines which risks matter most.

---

# Relationship With Operational Objective Engine

The Risk Predictor and Operational Objective Engine have different responsibilities.

Risk Predictor:

```
What could go wrong?
```

Operational Objective Engine:

```
What matters most right now?
```

Example:

Risk:

```
Baggage failure probability = 0.8
```

Objective:

```
Protect baggage has priority = 50%
```

The objective converts risk information into business priorities.

---

# MVP Implementation Strategy

The first MVP should avoid unnecessary ML complexity.

Recommended evolution:

---

## Phase 1

Deterministic heuristics.

Examples:

- remaining connection time;
- baggage status;
- resource availability.

---

## Phase 2

Historical models.

Examples:

- previous connection outcomes;
- airport patterns.

---

## Phase 3

Machine learning.

Examples:

- predictive models;
- anomaly detection;
- optimization inputs.

---

# Implementation Pattern

The predictor should expose a simple contract.

Example:

```javascript
function predictRisk(decisionContext) {

  return {

    risks: [

      {

        type: "BAGGAGE_MISCONNECTION",

        probability: 0.78,

        confidence: 0.84

      }

    ]

  };

}
```

The implementation behind the function can evolve independently.

---

# Testing Strategy

The Risk Predictor should be evaluated by:

---

## Accuracy

Did predicted risks occur?

---

## Calibration

Does confidence represent reality?

---

## Explainability

Can the system explain why it predicted the risk?

---

## Stability

Does the same context produce reproducible predictions?

---

# Agent Implementation Guidance

An implementation agent should follow these rules:

1. Keep risk prediction independent from decision generation.

2. Start with deterministic heuristics.

3. Preserve prediction evidence.

4. Store model versions when ML is introduced.

5. Never allow the predictor to emit commands.

6. Keep predictions immutable inside the Decision Episode.

7. Make predictions replayable.

---

# Architectural Consequences

The Risk Predictor introduces the first probabilistic component of the Decision Construction Layer.

It provides:

- future awareness;
- measurable uncertainty;
- evidence-based reasoning;
- inputs for optimization.

The platform now understands not only what is happening, but what may happen next.

---

# Looking Ahead

The next chapter introduces the Operational Objective Engine.

Once risks are understood, the platform must determine which business outcomes should be prioritized.

The objective engine transforms operational priorities into an explicit optimization function used by the remaining decision pipeline.
