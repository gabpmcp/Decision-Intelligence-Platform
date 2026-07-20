# Chapter 19 — Objective Scoring Engine

Version: 1.0

Status: Draft

---

# Introduction

The previous chapters introduced the components responsible for transforming operational uncertainty into measurable alternatives.

The Candidate Generator produces operationally valid actions.

The Outcome Estimator predicts the expected consequences of each action.

The Objective Scoring Engine is responsible for the final comparison.

Its responsibility is not generating decisions.

Its responsibility is ranking already validated alternatives according to the current operational objective.

The engine answers one question:

> Given multiple valid candidates and their expected outcomes, which candidate produces the highest expected business value?

---

# Responsibility

The Objective Scoring Engine has a single responsibility:

Transform predicted outcomes into comparable business value scores.

It does not:

- generate candidates;
- validate operational constraints;
- modify operational state;
- apply business rules;
- invoke AI models.

Those responsibilities belong to other components.

The scoring engine only evaluates the expected value of possible futures.

---

# Position in the Decision Pipeline

The Objective Scoring Engine operates after candidate generation and outcome estimation.

The complete flow is:

Decision Context
↓
Candidate Generator
↓
Valid Operational Candidates
↓
Outcome Estimator
↓
Expected Outcomes
↓
Objective Scoring Engine
↓
Ranked Candidates
↓
Decision Router

At this stage, every candidate is already considered operationally possible.

The remaining question is optimization.

---

# Scoring Principle

The platform evaluates candidates according to expected business impact.

The scoring function is:

> Score(candidate) = Σ(Expected Impact × Objective Weight)


The result represents the expected value of executing a specific candidate under the current operational objective.
---

# Expected Impact

Expected Impact represents the predicted operational consequence of a candidate.

It is produced by the Outcome Estimator.

Examples include:

- recovered passenger connections;
- reduced departure delay;
- recovered baggage;
- improved resource utilization;
- reduced operational disruption.

A candidate can affect multiple operational dimensions simultaneously.

Example:
Candidate:
Assign Additional Runner
Expected Impact:
+5 protected connections
+8 recovered bags
-2 additional resource consumption
+3 minutes estimated delay reduction

The Outcome Estimator transforms these consequences into measurable values.
---

# Objective Weight

Operational situations rarely have a single objective.

The platform continuously balances competing priorities.

The Operational Objective Engine defines the importance of each objective at decision time.

Example:

Protect Passenger Connection: 0.50
Reduce Departure Delay: 0.30
Minimize Resource Consumption: 0.20

These weights represent the current business priorities.

The Objective Scoring Engine applies them when comparing candidates.

---

# Example

Assume the platform evaluates two candidates.

## Candidate A

Expected Impact:
Connection Protection: +10
Delay Reduction: +4
Resource Efficiency: +2

Objective weights:

Connection Protection: 0.5
Delay Reduction: 0.3
Resource Efficiency: 0.2

Score:
(10 × 0.5)

(4 × 0.3)

(2 × 0.2)
=
6.6

---

## Candidate B

Expected Impact:
Connection Protection: +6
Delay Reduction: +8
Resource Efficiency: +5

Score:

(6 × 0.5)

(8 × 0.3)

(5 × 0.2)
=
6.5

The engine ranks Candidate A slightly higher because it better satisfies the current operational objective.

---

# Why Constraints Are Not Penalties

Operational constraints are not represented as negative scores.

They are resolved before scoring.

The pipeline intentionally separates:

Validity
↓
Optimization


The Candidate Generator and domain validation determine whether an action is allowed.

The Objective Scoring Engine determines which allowed action creates more value.

This prevents the scoring layer from becoming a hidden rule engine.

---

# Deterministic Optimization

The Objective Scoring Engine is deterministic.

Given:

- the same Decision Context;
- the same candidates;
- the same predicted outcomes;
- the same objective weights;

the engine must produce the same ranking.

This property enables:

- reproducibility;
- testing;
- replay;
- offline evaluation.

---

# Normalization

Different operational objectives use different units.

Examples:

- minutes;
- passengers;
- bags;
- resources;
- costs.

Before scoring, the platform normalizes expected impacts into comparable values.

The normalization strategy depends on the domain objective.

Examples:

Minutes Saved
↓
Business Value

or:

Connections Protected
↓
Business Value

The scoring engine operates on normalized impact values rather than raw measurements.

---

# Output

The Objective Scoring Engine produces ranked candidates.

Example:

```json
{
  "decisionEpisodeId": "episode-421",

  "candidates": [
    {
      "candidateId": "candidate-A",
      "score": 8.4,
      "rank": 1
    },
    {
      "candidateId": "candidate-B",
      "score": 7.9,
      "rank": 2
    }
  ]
}
```

The output does not represent a final decision.

It represents an ordered set of validated alternatives.

---

# Relationship With AI Reasoning

The scoring engine operates before any LLM involvement.

This is intentional.

The LLM should not evaluate arbitrary actions.

Instead, if reasoning is required, it receives:

- validated candidates;
- expected outcomes;
- objective scores;
- supporting evidence.

The LLM helps resolve trade-offs.

It does not create the optimization space.

---

# Implementation Considerations

The Objective Scoring Engine should remain simple and testable.

Preferred characteristics:

- pure functions;
- deterministic calculations;
- immutable inputs;
- explicit scoring rules;
- no external dependencies.

Example conceptual implementation:

```javascript
const scoreCandidate = (
  impacts,
  objectives
) =>
  Object.entries(objectives)
    .reduce(
      (score, [objective, weight]) =>
        score + impacts[objective] * weight,
      0
    );
```

The implementation should prioritize transparency over abstraction.

---

# Testing Strategy

The component should support deterministic testing.

Examples:

## Same Inputs Produce Same Score

Given:
- same candidate;
- same impacts;
- same objective weights;
the output score must remain identical.
---

# Weight Changes Affect Ranking

Changing objective priorities should change candidate ranking predictably.

Example:

During severe passenger disruption:

```text
Connection Protection Weight increases
```

The preferred candidate should change accordingly.

---

# Invalid Candidates Never Reach Scoring

The scoring engine should assume that candidates are already valid.

Invalid actions must be rejected earlier in the pipeline.

---

# Architectural Benefits

The Objective Scoring Engine provides:

- transparent optimization;
- reproducible ranking;
- separation between validity and value;
- explainable trade-offs;
- independent evolution of business objectives.

Most importantly, it ensures that the platform optimizes decisions without allowing optimization logic to become an uncontrolled rule system.

---

# Looking Ahead

The next chapter introduces the Decision Router.

The Decision Router determines whether a decision can be resolved deterministically or whether additional reasoning through RAG and LLM components is justified.

The scoring engine defines what is valuable.

The router decides how much reasoning is required.