# Chapter 15 — Operational Objective Engine

Version: 1.0

Status: Draft

---

# Introduction

The previous chapter introduced the Risk Predictor.

The platform can now estimate possible future operational risks.

However, identifying risks is not enough.

Operational environments constantly involve competing objectives.

A decision that improves one metric may negatively affect another.

Examples:

- protecting baggage may increase operational cost;
- reducing delay may consume additional resources;
- improving passenger experience may affect resource availability.

The Operational Objective Engine transforms business priorities into an explicit optimization objective.

Its responsibility is answering:

> Given the current operational situation, what outcomes should the platform optimize?

---

# Purpose

The Operational Objective Engine creates the bridge between business strategy and technical decision making.

Without this component, the platform would only know:

```
What risks exist
```

but not:

```
Which risks matter most right now
```

The objective engine converts operational priorities into measurable criteria.

---

# Position in the Decision Pipeline

The component receives risk information and produces the objective used by all future decision stages.

```
Decision Context

↓

Risk Predictor

↓

Operational Risk Assessment

↓

Operational Objective Engine

↓

Candidate Generator

↓

Outcome Estimator

↓

Objective Scoring Engine
```

---

# Responsibility

The Operational Objective Engine has one responsibility:

> Define the business objective that will guide candidate evaluation.

It must:

- analyze current operational priorities;
- translate business goals into measurable metrics;
- assign relative importance;
- produce a normalized objective definition.

It must not:

- generate actions;
- select candidates;
- execute decisions;
- calculate final candidate scores.

---

# The Difference Between Risk and Objective

A common architectural mistake is mixing risk with priority.

They are different concepts.

Risk:

```
What may happen?
```

Objective:

```
What matters most?
```

Example:

Risk Assessment:

```json
{
  "baggageFailure": 0.8,

  "departureDelay": 0.5
}
```

Operational Objective:

```json
{
  "protectBaggage": 0.6,

  "maintainPunctuality": 0.3,

  "minimizeCost": 0.1
}
```

The objective determines how alternatives will later be evaluated.

---

# Operational Objectives as Optimization Functions

The platform represents objectives as weighted metrics.

Conceptually:

```
Objective Score

=

Metric 1 × Weight 1

+

Metric 2 × Weight 2

+

Metric 3 × Weight 3
```

The objective defines:

- which metrics matter;
- their relative importance;
- how trade-offs are evaluated.

---

# Example

A baggage protection scenario may produce:

```json
{
  "objective": {

    "metrics": [

      {

        "name": "BAGGAGE_PROTECTION",

        "weight": 0.5

      },

      {

        "name": "PUNCTUALITY",

        "weight": 0.3

      },

      {

        "name": "RESOURCE_EFFICIENCY",

        "weight": 0.2

      }

    ]

  }
}
```

The objective does not select a solution.

It only defines what a good solution means.

---

# Sources of Operational Objectives

The objective should not come exclusively from the LLM.

It should be generated deterministically.

Possible sources include:

---

# Business Rules

The initial MVP approach.

Example:

```javascript
function buildObjective(context) {

  if (
    context.opportunityType === 
    "BAGGAGE_PROTECTION"
  ) {

    return {

      baggageProtection: 0.5,

      punctuality: 0.3,

      cost: 0.2

    };

  }

}
```

Advantages:

- explainable;
- predictable;
- easy to validate.

---

# Operational Policies

Objectives may depend on airport policies.

Example:

Normal operation:

```
Cost optimization priority
```

Disruption mode:

```
Passenger protection priority
```

---

# Historical Optimization

Future versions may learn objective patterns from previous decisions.

Example:

Historical analysis shows:

```
During severe weather:

protecting passenger connections

produces higher business value
```

The objective engine can adapt weights accordingly.

---

# Human Configuration

Operational teams may define strategic priorities.

Example:

```json
{
  "scenario": "PEAK_OPERATION",

  "weights": {

    "punctuality": 0.5,

    "resourceEfficiency": 0.3,

    "cost": 0.2

  }
}
```

---

# Objective Generation Flow

The complete process:

```
Decision Context

+

Risk Assessment

+

Operational Policies

+

Business Rules

↓

Operational Objective

↓

Candidate Evaluation
```

---

# Objective Output Contract

The output should be explicit and versioned.

Example:

```json
{
  "objectiveId": "OBJ-BAGGAGE-001",

  "version": 1,

  "metrics": [

    {

      "name": "BAGGAGE_PROTECTION",

      "weight": 0.5

    },

    {

      "name": "PUNCTUALITY",

      "weight": 0.3

    },

    {

      "name": "RESOURCE_EFFICIENCY",

      "weight": 0.2

    }

  ]
}
```

---

# Relationship With Candidate Generation

The Candidate Generator does not optimize.

It only creates valid alternatives.

Example:

Candidate Generator:

```
Candidate A:
Assign Runner

Candidate B:
Prioritize Bag Transfer

Candidate C:
Accept Risk
```

Objective Engine:

```
Defines what should be optimized
```

---

# Relationship With Outcome Estimation

The Outcome Estimator predicts consequences.

Example:

Candidate:

```
Assign Runner
```

Expected Outcome:

```
95% baggage recovery probability

+

10 minutes resource usage
```

The objective determines how valuable that outcome is.

---

# Relationship With Objective Scoring Engine

The Objective Scoring Engine is responsible for applying the objective.

Flow:

```
Operational Objective

+

Candidate Outcome

↓

Objective Score
```

Example:

Candidate A:

```
Baggage Protection: 0.95

Punctuality: 0.8

Cost Efficiency: 0.5
```

Objective:

```
Baggage: 50%

Punctuality: 30%

Cost: 20%
```

Result:

```
Final Objective Score
```

---

# Dynamic Objectives

Operational objectives should change according to context.

Example:

Same airport.

Different situations.

---

## Normal Operation

```
Punctuality
40%

Cost
40%

Resource Efficiency
20%
```

---

## Passenger Disruption

```
Passenger Protection
60%

Punctuality
30%

Cost
10%
```

---

## Safety Event

```
Safety
90%

Everything else
10%
```

The objective is contextual.

---

# MVP Implementation Strategy

The first MVP should use deterministic objective generation.

Recommended approach:

---

## Phase 1

Static objective profiles.

Example:

```
BAGGAGE_PROTECTION_PROFILE

CONNECTION_RECOVERY_PROFILE

STAND_OPTIMIZATION_PROFILE
```

---

## Phase 2

Context-aware rules.

Example:

```
IF disruptionLevel = HIGH

THEN increase passenger protection weight
```

---

## Phase 3

Learning-based optimization.

Example:

```
Historical decisions

↓

Business outcome analysis

↓

Improved objective weights
```

---

# Implementation Pattern

Example:

```javascript
function buildOperationalObjective(
  context,
  riskAssessment
) {

  return {

    metrics: [

      {
        name: "BAGGAGE_PROTECTION",
        weight: 0.5
      },

      {
        name: "PUNCTUALITY",
        weight: 0.3
      },

      {
        name: "RESOURCE_EFFICIENCY",
        weight: 0.2
      }

    ]

  };

}
```

The function remains deterministic and replaceable.

---

# Testing Strategy

The Operational Objective Engine should be tested for:

---

## Consistency

Same context:

```
Same objective
```

---

## Business Alignment

Weights represent operational priorities.

---

## Explainability

Every weight has a documented reason.

---

## Stability

Changes require explicit versioning.

---

# Agent Implementation Guidance

An implementation agent should follow these rules:

1. Do not allow LLMs to generate objectives directly.

2. Keep objective generation deterministic in the MVP.

3. Version objective definitions.

4. Separate business priorities from candidate scoring.

5. Preserve objectives inside the Decision Episode.

6. Make objective generation replayable.

7. Avoid excessive optimization complexity initially.

---

# Architectural Consequences

The Operational Objective Engine introduces explicit business intent into the decision pipeline.

The platform now knows:

- what may happen;
- what matters most;
- how future alternatives should be evaluated.

The next stage can now generate possible actions because the system understands the criteria by which those actions will be judged.

---

# Looking Ahead

The next chapter introduces the Finite State Machine.

Before generating candidates, the platform needs a deterministic representation of operational states and allowed transitions.

The FSM defines which actions are possible in each operational situation and becomes the foundation for safe candidate generation.