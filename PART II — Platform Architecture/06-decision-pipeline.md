# Chapter 06 — Decision Pipeline

Version: 1.1

Status: Draft

---

# Introduction

The previous chapters introduced the conceptual model behind Decision Intelligence and specialized it for airport operations.

This chapter defines the complete execution pipeline of the platform.

The Decision Pipeline describes how the system transforms operational reality into validated business decisions.

The platform should not be understood as an AI system where a model receives information and produces actions.

Instead, it is a controlled sequence of transformations where:

- deterministic components establish safety boundaries;
- predictive components estimate possible futures;
- reasoning components compare validated alternatives;
- domain components authorize execution.

Each stage produces an explicit artifact consumed by the next stage.

Each transformation reduces uncertainty until a single executable decision remains.

---

# Pipeline Overview

Every Decision Episode traverses the same conceptual pipeline.

```
Operational Events

        |
        v
Operational State Reconstruction
        |
        v
Decision Opportunity Detector
        |
        v
Decision Gate
        |
        +-------------------------+
        |                         |
        v                         v

No Decision Required        Decision Required

Continue Monitoring              |
                                 v

                         Decision Context Builder
                                 |
                                 v
                         Risk Predictor
                                 |
                                 v
                         Candidate Generator
                                 |
                                 v
                         Outcome Estimator
                                 |
                                 v
                         Objective Scoring Engine

                                 |
                                 v

                         Decision Routing

↓

Candidate Resolution

↓

Domain Validation

↓

Domain Events

↓

Execution

↓

Observed Reality

↓

Learning
```

The pipeline is intentionally asymmetric.

The system spends most of its effort narrowing the decision space before involving probabilistic reasoning.

---

## Decision Gate

The Decision Gate is the transition point between operational observation and decision construction.

Its purpose is to answer:

> Should the platform create a decision episode for this situation?

Only situations that justify intervention continue into the decision pipeline.

This prevents:

- unnecessary model execution;
- excessive decision generation;
- operational noise amplification;
- artificial automation.

---

# Artifact Transformation Model

Each stage transforms one artifact into another.

Conceptually:

```
OperationalEvent[]

↓

OperationalState

↓

DecisionGateResult

↓

DecisionOpportunity (when decisionRequired is true)

↓

DecisionContext

↓

RiskAssessment

↓

OperationalObjective

↓

AllowedCommand[]

↓

Candidate[]

↓

EstimatedOutcome[]

↓

ScoredCandidate[]

↓

SelectedCandidate

↓

DomainEvent[]
```

These artifacts define the contracts between components.

A component should not depend on internal implementation details of previous stages.

---

# Stage 1 — Observe

## Responsibility

The first stage reconstructs operational reality.

Reality itself is never accessed directly.

The platform observes immutable operational events produced by external systems.

Examples:

```
FlightDelayed
```

```
BagLoaded
```

```
GateChanged
```

```
RunnerReleased
```

```
WeatherUpdated
```

These events represent facts that already happened.

No reasoning exists at this stage.

---

## Output

The result is an operational state representation.

```
Operational Events

↓

Event Store

↓

Operational Projections

↓

Operational State
```

The platform now understands:

> What is happening?

It does not yet know:

> Should something be done?

---

# Stage 2 — Detect Decision Opportunity

## Responsibility

Not every operational change requires reasoning.

The Decision Opportunity Detector evaluates the operational state and determines whether intervention may create business value.

Examples:

```
FlightDelayed

+

Reduced Connection Time

+

Baggage Transfer Risk
```

creates:

```
Protect Connection Opportunity
```

---

## Constraints

The detector must not:

- recommend actions;
- calculate final risk;
- invoke AI;
- generate candidates.

Its responsibility is only identifying situations worth evaluating.

---

## Output

Possible outputs:

```
No Decision Opportunity
```

or:

```
Decision Opportunity Created
```

If no opportunity exists, the pipeline stops.

---

# Stage 3 — Build Decision Context

## Responsibility

Once a Decision Opportunity exists, the platform creates a bounded Decision Context.

The context contains only information required for this specific decision.

Example:

```
Decision Opportunity

↓

Relevant Aggregates

↓

Operational State

↓

Historical Signals

↓

Available Resources

↓

Temporal Constraints

↓

Business Policies

↓

Decision Context
```

---

## Purpose

The Decision Context prevents uncontrolled information growth.

Every downstream component reasons about the same representation of reality.

This improves:

- reproducibility;
- testing;
- explainability;
- performance.

---

# Stage 4 — Risk Assessment

## Responsibility

The Risk Predictor estimates what may happen if no intervention occurs.

Examples:

- baggage misconnection probability;
- passenger disruption probability;
- stand conflict probability;
- operational congestion probability.

---

## Important Boundary

Risk prediction does not produce actions.

It only answers:

> What is the expected risk under the current situation?

Example:

```json
{
  "riskType": "BAGGAGE_MISCONNECTION",

  "probability": 0.82,

  "factors": [
    "LOW_TRANSFER_TIME",
    "BAG_NOT_AVAILABLE"
  ]
}
```

---

# Stage 5 — Define Operational Objective

## Responsibility

The Operational Objective Engine converts business priorities into measurable optimization goals.

Operational objectives depend on context.

Example:

Normal operation:

```
RESOURCE_EFFICIENCY

+

PUNCTUALITY
```

Disruption:

```
BAGGAGE_PROTECTION

+

PASSENGER_CONNECTION_PROTECTION
```

---

## Output

The objective becomes an explicit optimization model.

Example:

```
BAGGAGE_PROTECTION: 0.50

PUNCTUALITY: 0.30

RESOURCE_EFFICIENCY: 0.20
```

Every later scoring decision uses this objective.

---

# Stage 6 — Generate Allowed Commands

## Responsibility

The platform never asks an LLM:

> What should we do?

Instead, deterministic software generates all operationally valid commands.

Examples:

```
AssignRunner
```

```
PrioritizeBagHandling
```

```
RecommendSegregation
```

```
ReassignStand
```

---

## Safety Boundary

The Finite State Machine defines which commands are currently allowed.

The Candidate Generator cannot create arbitrary actions.

It can only instantiate commands from the approved operational vocabulary.

---

## Output

Example:

```json
[
  {
    "command": "AssignRunner",
    "parameters": {
      "runnerId": "RUNNER-04"
    }
  },

  {
    "command": "PrioritizeBagHandling",
    "parameters": {
      "bagId": "BAG-123"
    }
  }
]
```

---

# Stage 7 — Estimate Outcomes

## Responsibility

Each candidate represents a possible future.

The Outcome Estimator predicts the consequences of each candidate.

Examples:

- expected baggage recovery;
- expected delay reduction;
- expected resource consumption;
- confidence level.

---

## Output

Example:

```json
{
  "candidateId": "cand-runner-04",

  "expectedOutcome": {
    "connectionProtection": 0.92,
    "delayImpact": -3
  },

  "operationalCost": 0.35,

  "confidence": 0.82
}
```

---

# Stage 8 — Score Candidates

## Responsibility

The Objective Scoring Engine transforms predicted outcomes into comparable business values.

Process:

```
Candidate

↓

Outcome Estimate

↓

Metric Normalization

↓

Objective Weights

↓

Objective Score
```

Example:

```
Baggage Protection

0.92 × 0.50

=

0.46
```

The final result is a ranked set of candidates.

---

## Output

Example:

```json
[
  {
    "candidateId": "cand-runner-04",
    "objectiveScore": 0.876
  },

  {
    "candidateId": "cand-stand-p03",
    "objectiveScore": 0.81
  }
]
```

---

# Stage 9 — Decision Routing

## Responsibility

The Decision Router determines whether additional reasoning is required.

Not every decision requires an LLM.

---

## Deterministic Path

When one candidate clearly dominates:

```
Highest Scoring Candidate

↓

Candidate Resolution
```

---

## Reasoning Path

When multiple candidates have similar expected value:

```
Scored Candidates

+

Operational Objective

+

Evidence

+

Policies

↓

RAG

↓

LLM Reasoning
```

The LLM compares alternatives.

It does not create new ones.

---

# Stage 10 — Candidate Resolution

## Responsibility

The Candidate Resolution component converts abstract reasoning output into a concrete operational command.

Example:

LLM output:

```json
{
  "selectedCandidateId": "cand-runner-04"
}
```

Resolution:

```json
{
  "command": "AssignRunner",

  "parameters": {
    "runnerId": "RUNNER-04"
  }
}
```

---

# Stage 11 — Domain Validation

## Responsibility

The Decider performs the final safety validation.

Before execution:

1. reload latest aggregate state;
2. verify version;
3. validate invariants;
4. verify resources;
5. confirm action is still valid.

---

## Rule

No component bypasses the Decider.

Not:

- LLM;
- scoring engine;
- candidate generator;
- external request.

---

# Stage 12 — Execute

## Responsibility

Handlers execute approved domain events.

Only handlers communicate with external systems.

Examples:

- baggage systems;
- airport operational systems;
- stand allocation systems;
- notification services.

Flow:

```
Domain Event

↓

Handler

↓

External System

↓

Result Event
```

---

# Stage 13 — Observe Outcome

Execution changes reality.

New operational events are produced.

The platform compares:

```
Expected Outcome

versus

Observed Outcome
```

The Decision Episode is completed.

The result becomes a learning signal.

---

# Deterministic and Probabilistic Boundaries

The architecture intentionally isolates probabilistic reasoning.

---

# Deterministic Components

Responsible for safety and control.

Examples:

- Event Store;
- Projections;
- Opportunity Detector;
- Context Builder;
- Operational Objective Engine;
- FSM;
- Candidate Generator;
- Objective Scoring Engine;
- Decider.

---

# Probabilistic Components

Responsible for estimation and reasoning.

Examples:

- Risk Predictor;
- Outcome Estimator;
- RAG retrieval ranking;
- LLM reasoning.

---

# Core Safety Principle

Probabilistic components may influence decisions.

They never define the execution boundary.

The final authority remains deterministic.

---

# Architectural Benefits

The Decision Pipeline provides:

## Explainability

Every decision can be reconstructed.

```
What happened?

↓

Why was reasoning initiated?

↓

Which alternatives existed?

↓

Why was one selected?

↓

What happened after execution?
```

---

## Reproducibility

The same Decision Context can be replayed with:

- different models;
- different prompts;
- different scoring strategies.

---

## Safety

AI operates inside a controlled decision space.

---

## Evolution

Individual components can evolve independently.

Examples:

- replacing a prediction model;
- changing scoring strategies;
- improving retrieval;
- adding new commands.

Without changing the complete architecture.

---

# Implementation Guidance

For an MVP implementation, the pipeline should be built incrementally.

Recommended order:

```
1. Event Store

2. Operational Projection

3. Decision Opportunity Detector

4. Decision Context Builder

5. FSM

6. Candidate Generator

7. Deterministic Outcome Estimator

8. Objective Scoring Engine

9. Decider

10. External Handlers

11. Add RAG

12. Add LLM Reasoning

13. Add Learning Loop
```

This order allows the platform to provide value before introducing AI complexity.

---

# Looking Ahead

The next chapter establishes the implementation principles for building the MVP.

It translates the architecture into a progressive delivery strategy that preserves deterministic decision boundaries, event-driven state reconstruction, explainability and operational safety.
