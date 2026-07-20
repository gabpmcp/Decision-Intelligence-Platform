````markdown
# Chapter 25 — Event Handlers

Version: 1.0

Status: Draft

---

# Introduction

The previous chapters introduced how decisions are constructed, validated and transformed into domain events.

This chapter defines the execution boundary responsible for reacting to those events.

Event Handlers are the components that translate validated domain changes into side effects across the operational ecosystem.

They represent the final stage of the Decision Intelligence lifecycle.

The Decision Domain decides.

The Operational Domain validates.

The Event Handlers execute.

This separation guarantees that reasoning remains isolated from external effects.

---

# Execution Principle

The platform follows a strict rule:

> Domain events represent what happened. Event handlers decide how the outside world is updated.

A handler never creates a decision.

A handler never modifies domain rules.

A handler only reacts to an already validated event.

Conceptually:

```text
Validated Domain Event
↓
Event Handler
↓
External Effect
↓
New Operational Events

```

The handler therefore becomes the bridge between the internal domain model and external operational systems.

---

# Why Event Handlers Exist

Without an execution boundary, business logic becomes coupled to external systems.

Examples:

- Decision logic directly calling baggage systems.
- Aggregates directly sending notifications.
- AI components modifying airport resources.
- Domain models depending on vendor APIs.

This architecture creates fragile systems where reasoning, execution and infrastructure cannot evolve independently.

Event Handlers prevent this coupling.

---

# Handler Responsibilities

Each Event Handler owns exactly one responsibility.

A handler:

- receives a domain event;
- validates technical execution requirements;
- communicates with an external system;
- handles integration failures;
- records execution status;
- emits new technical or operational events when required.

A handler does not:

- recalculate decisions;
- bypass domain validation;
- create alternative actions;
- modify operational invariants.

---

# Event Handler Flow

The execution flow follows a consistent pattern.

```text

Domain Event

Example:

RunnerAssignmentConfirmed
↓
Event Handler
↓
External Integration

Example:

Dispatch Runner Request
↓
External System Response
↓
Technical Event

or

Operational Event
↓
Event Store

```

The result of execution becomes part of the operational history.

---

# Types of Event Handlers

The platform contains several categories of handlers.

---

## Operational Handlers

Responsible for updating operational systems.

Examples:

```text
RunnerAssignmentConfirmed
        |
        v
RunnerDispatchHandler

```

Possible effects:

- assign a runner;
- update baggage workflow;
- notify ground operations;
- reserve operational resources.

---

## Integration Handlers

Responsible for communicating with external platforms.

Examples:

```text
StandChangeApproved
        |
        v
AirportSystemIntegrationHandler

```

Possible integrations:

- airport operational databases;
- baggage handling systems;
- airline systems;
- notification platforms.

---

## Notification Handlers

Responsible for communicating relevant changes.

Examples:

```text
ConnectionProtectionDecisionConfirmed
        |
        v
PassengerNotificationHandler

```

Possible effects:

- passenger alerts;
- operational dashboards;
- staff notifications.

---

## Learning Handlers

Responsible for feeding the learning subsystem.

Examples:

```text
OutcomeObserved
        |
        v
LearningEventHandler

```

Possible effects:

- store decision outcomes;
- update evaluation datasets;
- trigger model calibration pipelines.

---

# Idempotency

External execution is inherently unreliable.

Messages may be duplicated.

Systems may retry.

Networks may fail.

Therefore every Event Handler must be idempotent.

Executing the same event multiple times must produce the same final state.

Example:

```text

RunnerAssignmentConfirmed

Execution Attempt #1
↓
Runner assigned successfully


Execution Attempt #2
↓
Already assigned

No additional action

```

Idempotency prevents duplicate operational effects.

---

# Reliability Model

Event Handlers should follow an asynchronous reliability model.

The recommended approach is:

```text

Domain Event
↓
Persistent Queue
↓
Handler Processing
↓
External Call
↓
Success

or

Retry

or

Dead Letter

```

This provides:

- resilience;
- controlled retries;
- failure isolation;
- operational visibility.

---

# Failure Handling

External failures are expected.

The architecture treats them as part of normal operation.

Examples:

External System Unavailable
↓
Retry Policy
↓
Temporary Failure
↓
Retry Later
Permanent Failure
↓
Dead Letter Queue
↓
Operational Review

```

Failures never corrupt the Decision Episode history.

The original decision remains preserved.

---

# Event Handler Example

A simplified baggage recovery scenario:

```text
Risk Predictor
↓
Connection Risk Detected

Candidate Generator
↓
Generate:
Protect Connection
↓
Decision Selected

Decider
↓
ConnectionProtectionRequested

Event Handler
↓
Baggage System API

External System
↓
Bag Prioritized

New Event
↓
BagPriorityUpdated

```

The handler executes the decision but does not participate in deciding it.

---

# Observability

Every execution should generate operational telemetry.

Important information includes:

- event identifier;
- handler identifier;
- execution timestamp;
- external request identifier;
- response status;
- retry count;
- execution latency.

This information enables:

- debugging;
- auditing;
- performance analysis;
- reliability monitoring.

---

# Security Considerations

Event Handlers represent the boundary where internal decisions interact with external systems.

Therefore they must enforce:

- authentication;
- authorization;
- credential management;
- payload validation;
- secure communication.

The Decision Domain should never contain external credentials or integration concerns.

---

# Testing Strategy

Event Handlers require different testing levels.

## Unit Tests

Validate:

- event interpretation;
- idempotency rules;
- retry behavior.

---

## Integration Tests

Validate:

- external API communication;
- message contracts;
- failure scenarios.

---

## End-to-End Tests

Validate:

```text
Decision
↓
Domain Event
↓
Handler
↓
External System
↓
Observed Outcome

```

---

# Architectural Benefits

A dedicated Event Handler layer provides:

- isolation of side effects;
- independent integration evolution;
- reliable execution;
- operational observability;
- improved testability;
- clear domain boundaries.

Most importantly, it guarantees that the intelligence layer remains pure.

The platform can reason about decisions without directly controlling the physical world.

---

# Looking Ahead

The next chapter introduces External Integrations.

While Event Handlers define how execution is triggered, External Integrations define how the platform communicates with airport operational systems and third-party services.

Together, these components complete the execution boundary of the Decision Intelligence Platform.