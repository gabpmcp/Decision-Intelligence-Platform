# Chapter 08 — Event Sourcing

Version: 1.0

Status: Draft

---

# Introduction

The previous chapters defined the conceptual architecture of the Decision Intelligence Platform.

This chapter introduces the persistence foundation that enables the platform to reconstruct operational reality, preserve decision history and replay previous decisions.

The platform adopts Event Sourcing not only as a storage pattern, but as a fundamental architectural principle.

The system does not store the current operational truth.

Instead, it stores the sequence of facts that created that truth.

```
Events

↓

State Reconstruction

↓

Current Operational Reality
```

This distinction is essential because Decision Intelligence requires answering questions that traditional CRUD systems cannot reliably answer:

- What was the operational state when the decision was made?
- Which events caused this situation?
- Why did the platform generate this recommendation?
- What information was available at decision time?
- Would the same decision happen again with a different model?

Event Sourcing provides the historical foundation required to answer these questions.

---

# Why Event Sourcing?

Traditional operational systems usually follow a state mutation model.

Example:

```
Baggage

status = TRANSFER_PENDING

↓

status = LOADED
```

The previous state disappears.

The system knows what is true now, but not how it became true.

For operational decision systems, this creates several problems:

- poor auditability;
- inability to reproduce decisions;
- limited historical analysis;
- difficult debugging;
- weak learning capabilities.

The Decision Intelligence Platform requires a different approach.

---

# Event-Based Reality Model

The platform models reality as a sequence of immutable facts.

Example:

```
BagCreated

↓

BagLoaded

↓

BagTransferStarted

↓

BagTransferDelayed

↓

BagRecovered
```

The current state is not stored as the source of truth.

It is derived by replaying events.

Conceptually:

```
Event History

+

Aggregate Logic

↓

Current State
```

---

# Events as Facts

An event represents something that already happened.

Events must be:

- immutable;
- historical;
- descriptive;
- append-only.

Examples:

```json
{
  "eventType": "FlightDelayed",

  "aggregateType": "Flight",

  "aggregateId": "LA302",

  "occurredAt": "2026-08-12T18:02:11Z",

  "payload": {
    "delayMinutes": 25
  }
}
```

The event does not describe an intention.

It describes reality.

---

# Commands vs Events

A fundamental distinction exists between commands and events.

Commands represent requested actions.

Events represent completed facts.

Example:

Command:

```
AssignRunner
```

means:

> Attempt to assign this runner.

Event:

```
RunnerAssigned
```

means:

> The assignment happened successfully.

The lifecycle is:

```
Command

↓

Validation

↓

Event

↓

State Change
```

Events are only produced after business validation.

---

# Event Sourcing in Decision Intelligence

Event Sourcing provides capabilities beyond persistence.

It becomes the foundation for:

## Operational Reconstruction

The platform can recreate the airport state at any point in time.

Example:

```
What did the airport look like when the decision was generated?
```

---

## Decision Replay

The platform can replay historical situations.

Example:

```
Given the same operational state:

Would the current model choose the same action?
```

---

## Explainability

Every decision can be traced back to:

```
Events

↓

State

↓

Opportunity

↓

Context

↓

Candidates

↓

Decision
```

---

## Learning

Predictions can be compared against reality.

Example:

```
Expected:

Connection protected


Observed:

Connection failed
```

This difference becomes training data.

---

# Event Categories

The platform contains different types of events.

---

# Operational Events

These describe changes in the airport domain.

Examples:

```
FlightDelayed

BagLoaded

RunnerAssigned

StandOccupied

BoardingStarted
```

They represent reality.

---

# Decision Events

These describe the reasoning lifecycle.

Examples:

```
DecisionOpportunityDetected

RiskAssessmentCreated

CandidatesGenerated

CandidateSelected

DecisionValidated

OutcomeObserved
```

They represent how the platform reasoned.

---

# Integration Events

These represent communication with external systems.

Examples:

```
BaggageSystemUpdateRequested

NotificationSent

StandSystemUpdated
```

They represent interactions beyond the platform boundary.

---

# Event Streams

Events are organized into streams.

Each aggregate owns its own event history.

Example:

```
Connection Aggregate

CONN-123

↓

ConnectionCreated

↓

ConnectionAtRiskDetected

↓

ConnectionProtectionRequested

↓

ConnectionProtected
```

The stream represents the complete history of that business entity.

---

# Aggregate Reconstruction

Aggregates are reconstructed by replaying their events.

Example:

```
Event 1

ConnectionCreated


State:

{
 status: "CREATED"
}

↓

Event 2

ConnectionAtRiskDetected


State:

{
 status: "AT_RISK"
}

↓

Event 3

ConnectionProtected


State:

{
 status: "PROTECTED"
}
```

The aggregate state is always derived.

---

# Event Versioning

Operational systems evolve.

Therefore events must support evolution.

The platform should avoid modifying historical events.

Incorrect:

```
Change old event format
```

Correct:

```
Old Event Version

+

New Event Version

+

Migration Logic
```

Example:

Version 1:

```json
{
  "delay": 20
}
```

Version 2:

```json
{
  "delayMinutes": 20,
  "delayReason": "WEATHER"
}
```

Historical facts remain preserved.

---

# Event Sourcing and the MVP

The MVP does not require a complex distributed event infrastructure.

The first implementation can use a simple append-only storage mechanism.

Example:

```
PostgreSQL Table

events

--------------------------------

event_id

aggregate_id

aggregate_type

event_type

payload

occurred_at

version
```

The architecture remains the same.

The implementation can evolve later.

---

# MVP Event Flow Example

Scenario:

A baggage connection becomes at risk.

```
FlightDelayed

↓

Event Store

↓

Operational Projection Updated

↓

Decision Opportunity Detected

↓

Decision Episode Created

↓

Candidate Generated

↓

Decision Selected

↓

RunnerAssignmentRequested

↓

RunnerAssigned

↓

Outcome Observed
```

Every step remains historically traceable.

---

# Event Store Responsibilities

The Event Store has a deliberately limited responsibility.

It must:

- append events;
- retrieve event streams;
- maintain ordering;
- guarantee immutability;
- support replay.

It must not:

- calculate business rules;
- generate decisions;
- execute commands.

Those responsibilities belong elsewhere.

---

# Implementation Guidance

For the MVP implementation:

Start with:

```
appendEvent()

getEvents()

getStream()

replay()
```

Example:

```javascript
const appendEvent = (event) => {
  events.push(event);
};


const getStream = (aggregateId) => {
  return events.filter(
    event => event.aggregateId === aggregateId
  );
};
```

The objective is validating the architecture before introducing infrastructure complexity.

---

# Agent Implementation Guidance

An implementation agent should follow these rules:

1. Never mutate historical events.

2. Never update operational state directly.

3. Always create state through event application.

4. Keep event schemas explicit.

5. Add tests for event replay.

6. Preserve event ordering.

7. Treat events as public contracts between components.

---

# Architectural Consequences

Introducing Event Sourcing enables:

## Complete Auditability

Every operational change has a reason.

---

## Deterministic Replay

Historical decisions can be reproduced.

---

## Better AI Evaluation

Models can be tested against real historical scenarios.

---

## Safer Evolution

New models and algorithms can be introduced without losing historical context.

---

# Looking Ahead

The next chapter introduces Aggregates.

Aggregates define how operational entities protect business invariants while evolving through events.

They represent the boundary between immutable history and valid operational behavior.