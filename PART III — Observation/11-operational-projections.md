# Chapter 11 — Operational Projections

Version: 1.0

Status: Draft

---

# Introduction

The previous chapters introduced Event Sourcing, Aggregates and the Event Store.

The Event Store preserves the complete history of operational reality.

However, decision making requires a different representation.

The platform cannot execute complex reasoning by continuously replaying every historical event.

Instead, it creates specialized read models called Operational Projections.

Operational Projections transform immutable events into optimized views representing the current operational situation.

They answer:

> What is the current operational state derived from everything that has happened?

---

# Event Store vs Operational Projection

The Event Store represents historical truth.

Example:

```
FlightDelayed

↓

GateChanged

↓

RunnerReleased

↓

BagTransferStarted
```

The Operational Projection represents the current interpretation.

Example:

```json
{
  "flightId": "LA302",

  "status": "DELAYED",

  "delayMinutes": 35,

  "assignedGate": "G12",

  "availableRunners": 4
}
```

Both representations are required.

The Event Store provides history.

The Projection provides operational awareness.

---

# Why Projections Exist

Decision components require fast access to current operational state.

Examples:

The Risk Predictor needs:

```
Current connection risk
```

The Candidate Generator needs:

```
Available operational resources
```

The Objective Scorer needs:

```
Current operational impact
```

The Decision Context Builder needs:

```
A coherent view of related entities
```

Rebuilding all this information from raw events every time would be inefficient.

---

# Projection Responsibility

An Operational Projection has one responsibility:

> Transform events into queryable operational state.

It must:

- consume domain events;
- maintain derived state;
- expose read models.

It must not:

- make decisions;
- execute commands;
- modify aggregates;
- contain AI logic.

---

# Projection Flow

The architecture becomes:

```
Operational Events

↓

Event Store

↓

Projection Processor

↓

Operational Projection

↓

Decision Pipeline
```

The projection layer creates the bridge between historical reality and decision making.

---

# Types of Projections

Different consumers require different views.

The platform should not create one giant operational state object.

Instead, it creates specialized projections.

Examples:

```
Connection Projection

Baggage Projection

Resource Projection

Airport Situation Projection

Decision Episode Projection
```

Each projection answers a specific class of questions.

---

# Connection Projection

The Connection Projection represents passenger transfer risk.

Example:

```json
{
  "connectionId": "CONN-123",

  "status": "AT_RISK",

  "remainingMinutes": 18,

  "incomingFlight": "LA301",

  "outgoingFlight": "LA302",

  "bagsPendingTransfer": 3
}
```

Used by:

- Risk Predictor;
- Decision Opportunity Detector;
- Candidate Generator.

---

# Baggage Projection

The Baggage Projection represents baggage operational state.

Example:

```json
{
  "bagId": "BAG-001",

  "currentLocation": "TRANSFER_AREA",

  "nextFlight": "LA302",

  "status": "PENDING_TRANSFER"
}
```

Used by:

- baggage recovery decisions;
- segregation recommendations;
- transfer optimization.

---

# Resource Projection

Represents available operational resources.

Example:

```json
{
  "runners": [

    {
      "id": "RUNNER-04",

      "status": "AVAILABLE"

    }

  ]
}
```

Used by:

- Candidate Generator;
- Outcome Estimator.

---

# Airport Operational Projection

A higher-level projection combines multiple operational views.

Example:

```json
{
  "airport": "SCL",

  "activeFlights": 120,

  "delayedFlights": 8,

  "availableRunners": 12,

  "congestionLevel": "HIGH"
}
```

This projection does not replace individual aggregates.

It provides a decision-oriented operational snapshot.

---

# Projection Materialization

A projection is built by consuming events sequentially.

Example:

Event:

```json
{
  "type": "RunnerAssigned",

  "runnerId": "RUNNER-04"
}
```

Projection update:

Before:

```json
{
  "status": "AVAILABLE"
}
```

After:

```json
{
  "status": "ASSIGNED"
}
```

The projection is always derived from events.

---

# Projection Rebuilding

Because projections are not the source of truth, they can be recreated.

Flow:

```
Event Store

↓

Replay Events

↓

Rebuild Projection

↓

Continue Processing
```

This provides:

- recovery;
- debugging;
- migration capability;
- historical analysis.

---

# Projection Consistency

Operational projections are eventually consistent.

Meaning:

An event is stored first.

The projection updates afterward.

Example:

```
RunnerAssigned Event

t0

↓

Projection Updated

t1
```

During the interval:

```
Event Store
```

is authoritative.

The projection represents the latest processed interpretation.

---

# Impact on Decision Making

Decision components should never query aggregates directly.

Instead:

```
Decision Component

↓

Operational Projection

↓

Current Operational View
```

This keeps decision logic:

- fast;
- isolated;
- reproducible.

---

# Projection and Decision Episodes

When a Decision Opportunity is detected, the platform captures the projection state used for reasoning.

Example:

```json
{
  "episodeId": "EP-421",

  "contextVersion": 15,

  "connectionState": {

    "remainingMinutes": 18

  },

  "resourceState": {

    "availableRunners": 3

  }
}
```

This allows reconstructing:

> What did the platform know when it made the decision?

---

# Projection Versioning

Operational models evolve.

A projection schema may change.

Example:

Version 1:

```json
{
  "delayMinutes": 30
}
```

Version 2:

```json
{
  "delay":

  {
    "minutes": 30,

    "cause": "WEATHER"

  }
}
```

The platform should version projections explicitly.

---

# Implementation Strategy

For the MVP:

Use simple in-process projections.

Example:

```
Event Handler

↓

Projection Function

↓

Read Model
```

Avoid introducing:

- complex stream processing;
- distributed event infrastructure;
- premature scalability mechanisms.

The objective is validating the decision lifecycle.

---

# Example Implementation

A projection can be represented as a pure function.

```javascript
function applyEvent(state, event) {

  switch(event.type) {

    case "RunnerAssigned":

      return {
        ...state,

        status: "ASSIGNED"
      };


    case "RunnerReleased":

      return {
        ...state,

        status: "AVAILABLE"
      };


    default:

      return state;
  }
}
```

The same input events always produce the same state.

---

# Testing Strategy

Operational Projections should guarantee:

---

## Replay Determinism

Given:

```
Same Event Stream
```

The result should always be:

```
Same Projection State
```

---

## Event Coverage

Every relevant event must update the projection correctly.

---

## Recovery

A projection rebuilt from the Event Store must match the live projection.

---

# Agent Implementation Guidance

An implementation agent should follow these rules:

1. Never use projections as the source of truth.

2. Never place decision logic inside projections.

3. Keep projection functions deterministic.

4. Make projection schemas explicit.

5. Store enough metadata to reproduce decision context.

6. Prefer multiple small projections over one universal state object.

7. Optimize reads, not business logic.

---

# MVP Implementation

The first MVP should implement:

```
ConnectionProjection

BaggageProjection

RunnerProjection

FlightProjection
```

These projections are enough to support the initial decision scenarios:

- baggage protection;
- connection recovery;
- runner assignment;
- operational risk prediction.

---

# Architectural Consequences

Operational Projections provide:

## Fast Decision Context

The platform can reason without replaying history.

---

## Explainability

Every decision can reference the exact operational state used.

---

## Separation of Concerns

Historical storage remains independent from decision consumption.

---

## Evolution

New decision capabilities can introduce new projections without changing existing domains.

---

# Looking Ahead

The next chapter introduces the Decision Opportunity Detector.

It defines how the platform determines when an operational situation is valuable enough to initiate a Decision Episode.