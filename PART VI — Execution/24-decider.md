```md
# Chapter 24 — Decider

Version: 1.0

Status: Draft

---

# Introduction

The previous chapters introduced the complete Decision Reasoning layer.

At this stage, the platform has:

- detected a Decision Opportunity;
- constructed a Decision Context;
- generated operational alternatives;
- estimated expected outcomes;
- evaluated business objectives;
- selected and resolved a candidate decision.

However, the output of reasoning is still only an intention.

Before reality can change, the decision must pass through the final authority of the operational domain.

This responsibility belongs to the Decider.

---

# Purpose

The Decider is the final deterministic authority before execution.

Its responsibility is validating whether a resolved decision can safely become an operational change.

Conceptually:

```text
Resolved Decision Intent
↓
Domain Validation
↓
Accepted Decision
↓
Domain Events
```

The Decider is the boundary that protects operational reality from invalid decisions.

---

# Core Principle

The platform follows a fundamental rule:

> AI can recommend. The domain decides.

Regardless of how a decision was produced:

- deterministic scoring;
- optimization;
- RAG-assisted reasoning;
- LLM reasoning;
- human approval;

the final authority always remains inside the operational domain.

---

# Architectural Position

The Decider belongs to the Execution layer.

The complete flow becomes:

```text
Decision Reasoning
↓
Candidate Resolution
↓
Decider
↓
Event Handlers
↓
External Systems
```

The Decider is intentionally placed after all probabilistic components.

No AI component has direct access to execution.

---

# Responsibilities

The Decider owns the following responsibilities:

## Aggregate Loading

The Decider retrieves the latest operational state.

Examples:

- current flight status;
- current baggage assignment;
- runner availability;
- stand allocation;
- gate status.

---

## Invariant Validation

The Decider verifies that the decision respects domain rules.

Examples:

```text
A runner cannot execute two assignments simultaneously.

A stand cannot host multiple aircraft.

A baggage assignment cannot belong to two flights.

A gate cannot board conflicting flights.
```

---

## Concurrency Validation

Operational reality may have changed since the decision was generated.

The Decider verifies:

- aggregate versions;
- timestamps;
- resource availability;
- decision freshness.

---

## Event Generation

Only after successful validation does the Decider produce domain events.

Example:

```text
AssignRunnerCommand
↓
RunnerAssigned Event
```

---

# Decision Validation Flow

Conceptually:

```text
Resolved Decision Intent
↓
Load Aggregates
↓
Validate Current State
↓
Check Invariants
↓
Check Concurrency
↓
Accept or Reject
↓
Emit Domain Events
```

Every decision follows this path.

---

# Example

Consider a baggage recovery decision.

The reasoning layer selects:

```text
Assign Runner R-123

to recover

Bag B-456
```

Candidate Resolution creates:

```json
{
  "commandType": "AssignRunner",
  "runnerId": "R-123",
  "bagId": "B-456"
}
```

The Decider loads current state.

It verifies:

```text
Runner R-123 available?

YES

Bag B-456 still delayed?

YES

Assignment valid?

YES
```

The decision is accepted.

The domain emits:

```json
{
  "eventType": "RunnerAssigned",
  "runnerId": "R-123",
  "bagId": "B-456"
}
```

---

# Rejection Handling

A decision may be rejected even if it was correct when generated.

Examples:

- another runner was assigned;
- the flight status changed;
- the resource became unavailable;
- the decision expired.

In these cases:

```text
Decision Intent
↓
Validation Failed
↓
DecisionRejected Event
```

The platform does not force execution.

Instead, the rejection becomes new information.

---

# Optimistic Concurrency

Operational environments are highly dynamic.

Multiple decisions may compete for the same resources.

The Decider uses optimistic concurrency control.

Example:

```text
Decision Context

Version:
125
```

Before execution:

```text
Current Aggregate Version:

127
```

The decision is now stale.

The Decider rejects it.

This prevents outdated decisions from changing reality.

---

# Idempotency

Operational systems require reliable execution.

The Decider therefore guarantees idempotent behavior.

The same decision cannot produce duplicate operational effects.

Example:

```text
Decision ID:

DEC-421
```

If the same decision is processed twice:

```text
First execution:

RunnerAssigned Event

Second execution:

Ignored
```

---

# Decision Authority Model

The architecture separates three responsibilities.

## Reasoning Layer

Answers:

> Which option appears to provide the best outcome?

---

## Candidate Resolution

Answers:

> How can this option be represented as an operational command?

---

## Decider

Answers:

> Is this command still valid according to the operational domain?

---

This separation prevents reasoning components from becoming execution authorities.

---

# Decision Events

Every accepted decision produces decision lifecycle events.

Examples:

```text
DecisionValidated

DecisionExecuted

DecisionRejected

DecisionExpired
```

These events belong to the Decision Event Stream.

They preserve the history of how decisions moved through execution.

---

# Relationship With Operational Events

The Decider creates the transition from decision history into operational history.

Before:

```text
Decision Event Stream

DecisionValidated
```

After:

```text
Operational Event Stream

RunnerAssigned
```

This distinction is important.

Decision events describe reasoning.

Operational events describe reality.

---

# Human Approval Integration

Some operational decisions may require human approval.

The Decider supports this by treating approval as another validation condition.

Example:

```text
Resolved Decision
↓
Approval Required
↓
Human Approval
↓
Domain Validation
↓
Execution
```

Human involvement does not bypass architecture rules.

---

# Failure Modes

The Decider must explicitly handle failures.

Examples include:

## Invalid State

The decision no longer applies.

---

## Constraint Violation

The command breaks a domain invariant.

---

## Resource Conflict

Required resources are unavailable.

---

## Expired Decision

The operational window has passed.

---

## Duplicate Execution

The decision was already processed.

---

# Observability

Every Decider execution must produce traceable metadata.

Examples:

- decision identifier;
- aggregate versions;
- validation result;
- rejection reason;
- emitted events;
- execution timestamp.

This allows complete reconstruction of operational decisions.

---

# Testing Strategy

The Decider is one of the most critical components and requires extensive testing.

Important tests include:

## Invariant Tests

Verify business rules cannot be violated.

---

## Concurrency Tests

Verify stale decisions are rejected.

---

## Replay Tests

Verify historical decisions produce consistent results.

---

## Idempotency Tests

Verify duplicate execution produces no unintended effects.

---

# Architectural Benefits

The Decider provides:

- deterministic execution control;
- protection of business invariants;
- safe AI integration;
- concurrency protection;
- complete auditability.

Most importantly, it guarantees that intelligent recommendations remain controlled proposals until the operational domain explicitly accepts them.

---

# Looking Ahead

The next chapter introduces Event Handlers.

After a decision is validated and domain events are emitted, handlers become responsible for reacting to those events and coordinating communication with external operational systems.