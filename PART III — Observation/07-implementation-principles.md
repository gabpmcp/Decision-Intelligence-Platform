# Chapter 07 — Implementation Principles

Version: 1.0

Status: Draft

---

# Introduction

The previous chapters defined the conceptual architecture of the Decision Intelligence Platform.

This chapter establishes the implementation principles that guide the construction of the MVP.

The objective is not only building a working prototype.

The objective is creating a foundation that can evolve into a production-grade Intelligent Airport Operations Orchestrator.

The implementation strategy must preserve the architectural principles introduced previously:

- deterministic decision boundaries;
- event-driven state reconstruction;
- explainable reasoning;
- controlled AI participation;
- incremental evolution;
- operational safety.

---

# Implementation Philosophy

The platform should be implemented as a decision system first and an AI system second.

The first milestone is not:

> Make an LLM choose an action.

The first milestone is:

> Build a system capable of representing reality, generating valid alternatives and validating decisions safely.

AI components are introduced only after the deterministic foundation exists.

---

# MVP Development Strategy

The implementation follows a progressive evolution model.

Each phase adds intelligence without compromising previous guarantees.

```
Phase 1

Operational Reality Model


↓

Phase 2

Event Sourcing Foundation


↓

Phase 3

Decision Pipeline


↓

Phase 4

Deterministic Optimization


↓

Phase 5

AI-Assisted Reasoning


↓

Phase 6

Learning System
```

Each phase produces a usable platform capability.

---

# Principle 1 — Start with the Domain Model

The airport domain must be modeled before implementing AI components.

The platform needs explicit concepts representing:

```
Flight

Connection

Baggage

Runner

Stand

AirportOperation

DecisionEpisode
```

These concepts are not database structures.

They represent business behavior.

Each domain concept must define:

- state;
- valid transitions;
- invariants;
- emitted events.

---

# Principle 2 — Events Are the Source of Truth

Operational reality enters the platform exclusively through events.

The system should avoid directly mutating operational state.

Instead:

```
Command

↓

Domain Validation

↓

Event

↓

Projection Update

↓

New State
```

This provides:

- auditability;
- replay capability;
- historical analysis;
- decision reconstruction.

---

# Principle 3 — Prefer Functions Over Premature Abstractions

The MVP should avoid excessive abstraction.

The goal is understanding the flow of information before optimizing architecture.

Prefer:

```javascript
const calculateRisk = (context) => {

}
```

over creating unnecessary hierarchies:

```typescript
interface RiskCalculationStrategy {
}
```

unless a real architectural boundary exists.

---

# TypeScript Strategy

The implementation uses JavaScript and TypeScript pragmatically.

Types should exist where they provide meaningful value.

Examples:

## Strong typing is valuable for:

Domain events:

```typescript
type DomainEvent = {
  eventId: string;
  aggregateId: string;
  eventType: string;
  occurredAt: string;
};
```

External contracts:

```typescript
type CommandResult = {
  success: boolean;
  eventIds: string[];
};
```

Critical boundaries:

- Decider;
- Event Store;
- External integrations.

---

## Flexible structures are preferred for:

Exploration phases:

```javascript
const decisionContext = {
  connection,
  baggage,
  resources,
  policies
};
```

Prediction outputs:

```javascript
{
  risk: 0.82,
  factors: [
    "LOW_TRANSFER_TIME"
  ]
}
```

Candidate experimentation:

```javascript
{
  command,
  parameters,
  estimatedOutcome
}
```

The objective is preserving development speed while protecting important contracts.

---

# Principle 4 — Deterministic Core, Probabilistic Extensions

The platform separates certainty from uncertainty.

Deterministic components define what is allowed.

Examples:

```
FSM

Candidate Generator

Decider

Aggregates

Validators
```

Probabilistic components estimate what is likely.

Examples:

```
Risk Predictor

Outcome Estimator

LLM Reasoning
```

Probabilistic components can influence decisions.

They cannot define system boundaries.

---

# Principle 5 — AI Must Operate Inside Constraints

The LLM should never receive unrestricted operational authority.

Incorrect approach:

```
Operational State

↓

LLM

↓

Execute Action
```

The platform follows:

```
Operational State

↓

Allowed Commands

↓

Candidates

↓

Scores

↓

LLM selects among candidates

↓

Domain Validation

↓

Execution
```

The LLM reasons inside a controlled decision space.

---

# Principle 6 — Build Observable Systems

Every important transformation should produce observable artifacts.

Examples:

```
DecisionOpportunityDetected

RiskAssessmentCreated

CandidatesGenerated

CandidatesScored

CandidateSelected

DecisionValidated

OutcomeObserved
```

This allows answering:

- Why did the system decide this?
- Which alternatives existed?
- Which model version was used?
- What evidence influenced the decision?
- Was the prediction correct?

---

# Principle 7 — Design for Replay

Every decision should be reproducible.

Given:

```
Operational Events

+

Decision Context

+

Model Versions

+

Policies

+

Configuration
```

the platform should be capable of reconstructing:

```
Why was this decision produced?
```

Replay becomes the foundation for:

- debugging;
- evaluation;
- model improvement;
- regression testing.

---

# Principle 8 — Separate Decision Time From Execution Time

A critical architectural boundary exists between:

```
Decision

and

Execution
```

The platform first decides:

```
What should happen?
```

Then another component determines:

```
How should it happen?
```

This prevents AI reasoning from becoming coupled with external systems.

---

# Principle 9 — Implement Vertical Slices

The MVP should not be built component by component in isolation.

Instead, implement complete decision flows.

Example:

## Slice 1 — Protect Baggage Connection

Complete flow:

```
BagTransferRiskDetected

↓

Decision Opportunity

↓

Context Creation

↓

Generate Candidates

↓

Score Candidates

↓

Select Runner Assignment

↓

Emit Event

↓

Update State
```

This validates the architecture end-to-end.

---

# Principle 10 — Keep External Systems at the Boundary

The MVP should simulate external integrations before connecting real airport systems.

Example:

Instead of:

```
Decider

↓

Real Baggage System
```

Start with:

```
Decider

↓

Mock Handler

↓

Simulated External Event
```

This allows validating decision quality before operational deployment.

---

# MVP Implementation Order

The recommended implementation sequence is:

```
1. Domain Model

2. Domain Events

3. Event Store

4. Aggregates

5. Operational Projections

6. Decision Opportunity Detector

7. Decision Context Builder

8. Finite State Machine

9. Candidate Generator

10. Outcome Estimator

11. Objective Scoring Engine

12. Decider

13. Event Handlers

14. External Integrations

15. RAG

16. LLM Decision Engine

17. Learning Pipeline
```

This order ensures that AI is introduced only after the decision infrastructure exists.

---

# Suggested MVP Technology Approach

The reference implementation should optimize for learning and iteration.

Recommended stack:

```
Runtime:

Node.js


Language:

JavaScript + selective TypeScript


Persistence:

Event Store abstraction

Initial implementation:

PostgreSQL or local append-only storage


Testing:

Unit tests

Decision replay tests


AI:

LLM API integration behind isolated adapters
```

The architecture should remain independent from specific vendors.

---

# Agent Implementation Guidance

This document is also intended to serve as an implementation plan for coding agents.

An implementation agent should follow these rules:

1. Understand the architecture before writing code.

2. Implement one bounded component at a time.

3. Preserve event contracts.

4. Avoid introducing unnecessary abstractions.

5. Create tests around decision transformations.

6. Keep deterministic and AI components separated.

7. Prefer working vertical slices over incomplete infrastructure.

8. Document every architectural deviation.

---

# Definition of MVP Success

The MVP is successful when the platform can execute a complete Decision Episode:

```
Operational Event

↓

Decision Opportunity

↓

Context

↓

Risk Assessment

↓

Allowed Commands

↓

Candidates

↓

Outcome Prediction

↓

Objective Score

↓

Decision

↓

Domain Validation

↓

Domain Event

↓

Observed Outcome
```

with:

- reproducible decisions;
- explainable reasoning;
- deterministic safety boundaries;
- measurable operational value.

---

# Looking Ahead

The next chapter introduces Event Sourcing.

Event Sourcing provides the persistence foundation required to reconstruct operational reality, replay decisions and create an auditable Decision Intelligence Platform.