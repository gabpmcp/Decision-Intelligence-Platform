# Chapter 09 — Aggregates

Version: 1.0

Status: Draft

---

# Introduction

The previous chapter introduced Event Sourcing as the foundation for reconstructing operational reality.

However, storing events alone is not enough.

The platform requires a mechanism that defines:

- which events belong together;
- which rules must always remain valid;
- which state transitions are allowed;
- where business decisions are enforced.

This responsibility belongs to Aggregates.

Aggregates represent the consistency boundaries of the operational domain.

They transform immutable historical events into valid business behavior.

---

# What Is an Aggregate?

An Aggregate is a cluster of domain objects treated as a single unit of consistency.

It owns:

- business invariants;
- state transitions;
- command validation;
- event generation.

An Aggregate does not store the final truth.

Instead:

```
Events

↓

Aggregate Reconstruction

↓

Current State

↓

Command Validation

↓

New Events
```

The Aggregate is the guardian of valid state transitions.

---

# Why Aggregates Matter in Decision Intelligence

AI-assisted decision systems operate in uncertain environments.

Predictions can be wrong.

Recommendations can become outdated.

Operational conditions can change between reasoning and execution.

Aggregates provide the deterministic safety boundary.

Example:

The LLM selects:

```
AssignRunner
```

The Aggregate decides:

```
Is this runner actually available?

Is this assignment still valid?

Does this violate operational constraints?
```

The Aggregate always has the final authority over business validity.

---

# Aggregate Responsibilities

An Aggregate has four primary responsibilities.

---

# 1. Maintain Valid State

The Aggregate represents the current state derived from events.

Example:

```
Runner Aggregate

Events:

RunnerCreated

↓

State:

{
 status: "AVAILABLE"
}
```

After:

```
RunnerAssigned
```

The state becomes:

```json
{
  "status": "ASSIGNED",
  "assignmentId": "ASSIGN-123"
}
```

---

# 2. Protect Invariants

Invariants are rules that must always remain true.

Examples:

A runner cannot have multiple active assignments.

A baggage cannot belong to two flights.

A stand cannot contain two aircraft.

A connection cannot be protected after departure.

These rules belong inside aggregates.

They should not depend on:

- LLM output;
- external systems;
- frontend validation.

---

# 3. Validate Commands

Commands represent requested changes.

Example:

```
AssignRunner
```

The Aggregate evaluates whether the command is valid.

Flow:

```
Command

↓

Aggregate

↓

Validation

↓

Event
```

Invalid commands are rejected.

No event is emitted.

---

# 4. Emit Domain Events

Successful state transitions produce events.

Example:

Command:

```json
{
  "type": "AssignRunner",
  "runnerId": "RUNNER-04"
}
```

Aggregate validates.

Result:

```json
{
  "eventType": "RunnerAssigned",
  "payload": {
    "runnerId": "RUNNER-04"
  }
}
```

The event becomes the new source of truth.

---

# Aggregate Boundaries

Choosing aggregate boundaries is one of the most important architectural decisions.

The rule is:

> An Aggregate should protect business consistency, not represent every database entity.

Incorrect:

```
One Aggregate for the entire airport
```

This creates:

- high coupling;
- concurrency problems;
- difficult scaling.

Correct:

```
Small independent business boundaries
```

Examples:

```
Flight Aggregate

Connection Aggregate

Baggage Aggregate

Runner Aggregate

Stand Aggregate

DecisionEpisode Aggregate
```

---

# Airport Domain Aggregates

The MVP focuses on a limited number of aggregates.

---

# Connection Aggregate

## Responsibility

Represents passenger transfer viability.

It owns:

- connection timing;
- risk state;
- protection status.

Example state:

```json
{
  "connectionId": "CONN-123",

  "status": "AT_RISK",

  "remainingMinutes": 25
}
```

---

## Valid Transitions

```
CREATED

↓

AT_RISK

↓

PROTECTION_REQUIRED

↓

PROTECTED

↓

FAILED
```

---

## Example Invariant

A connection cannot transition to:

```
PROTECTED
```

after:

```
DEPARTED
```

---

# Baggage Aggregate

## Responsibility

Represents baggage lifecycle.

It owns:

- baggage ownership;
- transfer status;
- loading state.

Example:

```json
{
  "bagId": "BAG-123",

  "flightId": "LA302",

  "status": "TRANSFER_PENDING"
}
```

---

## Valid Transitions

```
CREATED

↓

CHECKED_IN

↓

LOADED

↓

TRANSFER_PENDING

↓

TRANSFERRED

↓

DELIVERED
```

---

## Example Invariant

A baggage item cannot be assigned to two outbound flights.

---

# Runner Aggregate

## Responsibility

Represents operational resource availability.

It owns:

- availability;
- current assignment;
- execution state.

Example:

```json
{
  "runnerId": "RUNNER-04",

  "status": "AVAILABLE"
}
```

---

## Valid Transitions

```
AVAILABLE

↓

ASSIGNED

↓

EXECUTING

↓

COMPLETED

↓

AVAILABLE
```

---

## Example Invariant

A runner cannot receive a new assignment while executing another operation.

---

# Stand Aggregate

## Responsibility

Represents aircraft stand allocation.

It owns:

- occupancy;
- assigned aircraft;
- availability.

Example:

```json
{
  "standId": "P03",

  "status": "OCCUPIED",

  "aircraftId": "A320-123"
}
```

---

## Example Invariant

A stand cannot be assigned to multiple aircraft simultaneously.

---

# DecisionEpisode Aggregate

The DecisionEpisode Aggregate belongs to the Decision Domain.

It does not control airport resources.

Its responsibility is preserving the reasoning lifecycle.

It owns:

- opportunity;
- context;
- generated candidates;
- selected candidate;
- outcome.

Example:

```json
{
  "episodeId": "EP-421",

  "type": "BAGGAGE_PROTECTION",

  "status": "DECIDED"
}
```

---

# DecisionEpisode Lifecycle

```
CREATED

↓

CONTEXT_BUILT

↓

RISK_ASSESSED

↓

CANDIDATES_GENERATED

↓

CANDIDATE_SELECTED

↓

VALIDATED

↓

EXECUTED

↓

CLOSED
```

---

# Aggregates and AI Safety

Aggregates create the final protection layer.

The decision flow becomes:

```
Operational State

↓

Candidate Generation

↓

LLM Reasoning

↓

Selected Candidate

↓

Aggregate Validation

↓

Domain Event
```

The LLM never directly changes aggregate state.

It only proposes a possible transition.

---

# Aggregate Implementation Pattern

A simple implementation model:

```javascript
function applyEvent(state, event) {

  switch(event.type) {

    case "RunnerAssigned":

      return {
        ...state,
        status: "ASSIGNED"
      };

    default:

      return state;
  }
}
```

Command handling:

```javascript
function assignRunner(state, command) {

  if(state.status !== "AVAILABLE") {
    throw new Error(
      "Runner unavailable"
    );
  }

  return {
    eventType: "RunnerAssigned",
    payload: command
  };
}
```

The important principle:

State changes only through events.

---

# Aggregate Testing Strategy

Aggregates should be tested independently from infrastructure.

Tests should verify:

## Valid transitions

Example:

```
AVAILABLE

+

AssignRunner

=

RunnerAssigned
```

---

## Invalid transitions

Example:

```
ASSIGNED

+

AssignRunner

=

Rejected
```

---

## Replay consistency

Given:

```
Event History
```

The same final state should always be produced.

---

# Implementation Guidance

For the MVP:

Start with small aggregate implementations.

Avoid:

- generic frameworks;
- complex inheritance;
- excessive abstractions.

Prefer:

```javascript
applyEvent()

handleCommand()

validateInvariant()
```

as explicit functions.

The goal is making business rules visible.

---

# Agent Implementation Guidance

An implementation agent should follow these rules:

1. Never modify aggregate state directly.

2. Always create state changes through events.

3. Keep invariants inside aggregates.

4. Avoid placing business rules in handlers.

5. Avoid placing business rules inside AI prompts.

6. Create tests before expanding aggregate behavior.

7. Keep aggregate boundaries small.

---

# Architectural Consequences

Introducing Aggregates provides:

## Safety

Invalid operational states become impossible.

---

## Explainability

Every state transition has a historical reason.

---

## AI Isolation

Models cannot bypass domain rules.

---

## Evolvability

New decision capabilities can be added without weakening business guarantees.

---

# Looking Ahead

The next chapter introduces the Event Store.

The Event Store provides the infrastructure required to persist aggregate histories and reconstruct operational reality.