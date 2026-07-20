# Chapter 10 — Event Store

Version: 1.0

Status: Draft

---

# Introduction

The previous chapters introduced Event Sourcing and Aggregates as the foundation for reconstructing operational reality.

This chapter defines the Event Store.

The Event Store is the component responsible for preserving the complete history of the platform.

It is not a database of current state.

It is a historical record of facts.

Its primary responsibility is answering:

> What happened?

Everything else in the platform derives from this history.

```
Event Store

↓

Aggregate Reconstruction

↓

Operational State

↓

Decision Context

↓

Decision
```

---

# Event Store Responsibility

The Event Store has a deliberately limited responsibility.

It must:

- append new events;
- preserve event order;
- retrieve event streams;
- guarantee immutability;
- support replay.

It must not:

- calculate business rules;
- validate commands;
- execute integrations;
- generate decisions;
- contain AI logic.

The Event Store is infrastructure.

The domain remains responsible for meaning.

---

# Event Store Mental Model

Traditional databases store the current answer.

Example:

```
Runner

status = AVAILABLE
```

Event Sourcing stores the history that explains the answer.

Example:

```
RunnerCreated

↓

RunnerAssigned

↓

RunnerReleased
```

The current state is derived.

```
Events

+

Business Rules

=

Current State
```

---

# Event Storage Model

A minimal Event Store implementation requires only a few concepts.

Example:

```
Event

{
  eventId,
  aggregateId,
  aggregateType,
  eventType,
  version,
  occurredAt,
  payload
}
```

Example:

```json
{
  "eventId": "evt-001",

  "aggregateId": "RUNNER-04",

  "aggregateType": "Runner",

  "eventType": "RunnerAssigned",

  "version": 3,

  "occurredAt": "2026-08-12T18:02:11Z",

  "payload": {
    "connectionId": "CONN-123"
  }
}
```

---

# Event Ordering

The order of events is fundamental.

The same events applied in a different order may produce a different state.

Example:

Valid:

```
RunnerCreated

↓

RunnerAssigned
```

Invalid:

```
RunnerAssigned

↓

RunnerCreated
```

The Event Store must guarantee ordering inside an aggregate stream.

---

# Aggregate Versioning

Each aggregate maintains a version.

Example:

```
RunnerCreated

version: 1


RunnerAssigned

version: 2


RunnerReleased

version: 3
```

The version allows the system to detect concurrent modifications.

---

# Optimistic Concurrency

The platform uses optimistic concurrency control.

Before appending a new event:

```
Expected Version

=

Current Aggregate Version
```

If versions do not match, the operation fails.

Example:

Current:

```
Runner version = 5
```

Command expects:

```
version = 4
```

Result:

```
Concurrency Conflict
```

The decision must be recalculated using the latest state.

---

# Append-Only Principle

Historical events are immutable.

Incorrect:

```
Update FlightDelayed event
```

Correct:

```
FlightDelayed

↓

FlightDelayCorrected
```

The system records corrections as new facts.

History is never rewritten.

---

# Event Store API

The MVP implementation requires only a few operations.

---

# Append Event

Responsibility:

Store a validated event.

Example:

```javascript
appendEvent({
  aggregateId: "RUNNER-04",
  eventType: "RunnerAssigned",
  payload: {
    connectionId: "CONN-123"
  }
});
```

---

# Get Aggregate Stream

Responsibility:

Retrieve all events belonging to one aggregate.

Example:

```javascript
getStream(
  "RUNNER-04"
);
```

Result:

```javascript
[
  RunnerCreated,
  RunnerAssigned,
  RunnerReleased
]
```

---

# Replay Aggregate

Responsibility:

Rebuild current state.

Example:

```javascript
replay(
  events,
  runnerReducer
);
```

Result:

```javascript
{
  runnerId: "RUNNER-04",

  status: "AVAILABLE"
}
```

---

# Event Store and Projections

The Event Store does not answer operational queries.

Example:

Question:

> Which runners are currently available?

The Event Store only provides:

```
RunnerCreated

RunnerAssigned

RunnerReleased
```

A Projection transforms events into queryable state.

```
Event Store

↓

Projection

↓

Available Runners View
```

---

# Event Streams in the Airport Domain

The MVP contains multiple event streams.

---

# Flight Stream

Example:

```
FlightCreated

↓

FlightDelayed

↓

BoardingStarted

↓

FlightDeparted
```

---

# Connection Stream

Example:

```
ConnectionCreated

↓

ConnectionAtRiskDetected

↓

ConnectionProtected
```

---

# Baggage Stream

Example:

```
BagCreated

↓

BagLoaded

↓

BagTransferStarted

↓

BagTransferred
```

---

# Runner Stream

Example:

```
RunnerCreated

↓

RunnerAssigned

↓

RunnerReleased
```

---

# Decision Episode Stream

Decision reasoning has its own event history.

Example:

```
DecisionOpportunityDetected

↓

RiskAssessmentCreated

↓

CandidatesGenerated

↓

CandidateSelected

↓

DecisionValidated

↓

OutcomeObserved
```

This allows reconstructing not only what happened operationally, but why the platform decided.

---

# Event Metadata

Events should contain metadata useful for auditing and learning.

Example:

```json
{
  "metadata": {

    "correlationId": "EP-421",

    "causationId": "evt-123",

    "actor": "DecisionEngine",

    "modelVersion": "risk-model-v2"

  }
}
```

Metadata enables:

- tracing;
- debugging;
- model evaluation;
- decision replay.

---

# Correlation and Causation

Complex decisions involve multiple events.

The platform must preserve relationships.

Example:

```
FlightDelayed

causes

DecisionOpportunityDetected

causes

RunnerAssignmentRequested

causes

RunnerAssigned
```

Correlation identifiers connect related events.

---

# Event Store Implementation Strategy

The MVP should start simple.

Possible implementation:

```
PostgreSQL

Table:

events
```

Schema:

```sql
CREATE TABLE events (

  event_id UUID PRIMARY KEY,

  aggregate_id TEXT NOT NULL,

  aggregate_type TEXT NOT NULL,

  event_type TEXT NOT NULL,

  version INTEGER NOT NULL,

  payload JSONB NOT NULL,

  occurred_at TIMESTAMP NOT NULL

);
```

This is enough to validate the architecture.

---

# Future Evolution

The architecture allows evolving toward:

- dedicated event databases;
- distributed event streaming;
- Kafka-based architectures;
- cloud event platforms.

The domain should not depend on the storage technology.

---

# Testing Strategy

The Event Store should be tested through guarantees.

---

## Ordering Test

Given:

```
Event A

↓

Event B
```

The retrieved stream must preserve:

```
A

↓

B
```

---

## Replay Test

Given:

```
Same Event Stream
```

The result should always be:

```
Same Aggregate State
```

---

## Immutability Test

Historical events cannot be modified.

---

## Concurrency Test

Two commands modifying the same version must not both succeed.

---

# Agent Implementation Guidance

An implementation agent should follow these rules:

1. Implement the Event Store before projections.

2. Keep storage concerns isolated.

3. Never place business logic inside persistence code.

4. Preserve event schemas as contracts.

5. Add replay tests immediately.

6. Avoid premature distributed infrastructure.

7. Prefer a simple append-only implementation first.

---

# MVP Implementation

The MVP Event Store should support:

```
appendEvent()

getEvents()

getStream()

getLatestVersion()

replay()
```

This is enough to support:

- aggregate reconstruction;
- operational projections;
- decision replay;
- auditability.

---

# Architectural Consequences

Introducing the Event Store enables:

## Historical Truth

The system knows not only the current state but how it was created.

---

## Decision Explainability

Every recommendation can be traced to historical facts.

---

## Safe AI Evolution

New models can be evaluated against previous situations.

---

## Continuous Learning

Predictions become measurable against real outcomes.

---

# Looking Ahead

The next chapter introduces Operational Projections.

Operational Projections transform historical events into optimized views representing the current operational state used by the Decision Intelligence pipeline.