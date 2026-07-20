# Chapter 03 — Decision Episodes

Version: 1.1

Status: Draft

---

# Introduction

A Decision Intelligence Platform should not continuously reason about the entire operational state.

Most operational events do not require a decision.

Most state changes do not justify invoking expensive prediction models, optimization algorithms or Large Language Models.

Instead, the platform reasons only when an operational situation creates an opportunity to improve future outcomes.

This concept is formalized as a **Decision Episode**.

A Decision Episode represents the complete lifecycle of a single operational decision, from the moment an opportunity is detected until the real-world outcome is observed and evaluated.

The platform should not be understood as a system that is continuously "thinking".

It is a system continuously observing reality and identifying situations where reasoning can create measurable value.

---

# Purpose

This chapter defines the Decision Episode as the primary unit of reasoning, evaluation and learning within the platform.

A Decision Episode provides:

- a bounded scope for decision-making;
- a reproducible reasoning context;
- an auditable decision history;
- a mechanism for measuring predicted versus actual outcomes.

Every AI-assisted decision must exist inside a Decision Episode.

The platform must never execute isolated AI reasoning without a traceable operational context.

---

# Why Decision Episodes?

Consider an airport operating during a normal morning.

Thousands of operational events occur every minute.

Examples:

- bags being loaded;
- passengers checking in;
- aircraft pushing back;
- weather observations;
- fueling operations;
- catering completion;
- stand occupation updates.

Almost none of these events require intelligent reasoning.

Invoking the complete decision pipeline for every event would:

- increase computational cost;
- generate unnecessary recommendations;
- create noise;
- reduce system explainability.

The platform therefore follows a different model:

```
Events change reality.

Reality creates opportunities.

Opportunities initiate reasoning.

Reasoning produces decisions.

Decisions create new reality.
```

---

# Decision Episode Definition

A Decision Episode is a bounded reasoning process initiated when the platform identifies that a decision may improve an operational outcome.

A Decision Episode contains:

- the operational situation that triggered reasoning;
- the available context at decision time;
- the alternatives considered;
- the expected consequences;
- the selected decision;
- the execution result;
- the observed outcome.

Conceptually:

```
Reality

↓

Events

↓

Decision Opportunity

↓

Decision Episode Created

↓

Context Construction

↓

Reasoning

↓

Decision

↓

Execution

↓

Observed Outcome

↓

Episode Closed
```

Every episode has:

- a clear beginning;
- a deterministic history;
- an explicit decision;
- a measurable outcome.

---

# Decision Episode as a First-Class Artifact

The platform treats Decision Episodes as persistent domain artifacts.

A Decision Episode is not only a runtime process.

It is a historical record of why a decision happened.

Conceptually:

```typescript
{
  episodeId,

  opportunity,

  contextSnapshot,

  candidates,

  selectedCandidate,

  expectedOutcome,

  executionResult,

  observedOutcome,

  metadata
}
```

The exact implementation may evolve, but the concept must remain explicit.

---

# Decision Opportunities

A Decision Opportunity is the condition that starts a Decision Episode.

A Decision Opportunity is not:

- an event;
- an alert;
- a prediction;
- a recommendation.

It is an interpretation of the operational state indicating:

> A decision may now create measurable business value.

Examples:

- protect a passenger connection;
- recover delayed baggage;
- optimize aircraft stand allocation;
- recommend priority segregation;
- reallocate available runners.

These are not facts.

They represent situations where future outcomes can still be influenced.

---

# Events vs Opportunities

This distinction is fundamental.

Events describe completed reality.

Examples:

```text
FlightDelayed
```

```text
BagLoaded
```

```text
RunnerReleased
```

```text
GateChanged
```

Events answer:

> What happened?

---

Decision Opportunities describe possible intervention points.

Examples:

```text
ProtectConnection
```

```text
RecoverBaggage
```

```text
OptimizeStandAssignment
```

```text
RecommendSegregationStrategy
```

Opportunities answer:

> Where can the future still be influenced?

The platform reasons about opportunities, not raw events.

---

# Decision Opportunity Detector

Decision Opportunities are produced by a deterministic component called the **Decision Opportunity Detector**.

Its responsibility is intentionally limited.

It answers only one question:

> Is the current operational situation worth evaluating?

It does not:

- recommend actions;
- calculate risk;
- estimate outcomes;
- invoke AI;
- select candidates.

Its output is binary:

```
No Opportunity
```

or:

```
Decision Opportunity Detected
```

---

# Decision Opportunity Detection Flow

Example:

Operational events:

```
BagETAUpdated

↓

PassengerWalkingETAUpdated

↓

FlightDelayed
```

These events update operational projections.

The detector evaluates inexpensive deterministic conditions:

```
remainingConnectionTime < estimatedBaggageTransferTime
```

Result:

```
Decision Opportunity Created
```

At this point:

- no AI has executed;
- no prediction has been generated;
- no recommendation exists.

The platform has only identified that reasoning may produce value.

---

# Decision Opportunity Artifact

The detector creates a Decision Opportunity artifact.

Example:

```json
{
  "decisionOpportunityId": "episode-421",

  "type": "BAGGAGE_PROTECTION",

  "aggregateType": "Connection",

  "aggregateId": "CONN-123",

  "triggerEvents": [
    "BagETAUpdated",
    "FlightDelayed"
  ],

  "detectedAt": "2026-08-12T18:02:11Z"
}
```

The opportunity contains references, not duplicated operational state.

The authoritative state remains inside the operational projections.

The Decision Context Builder reconstructs the required information later.

---

# Decision Context

A Decision Opportunity becomes the input of the Decision Context Builder.

Its responsibility is producing a bounded representation of the operational situation required for reasoning.

The platform should not expose the entire operational state to every decision component.

Instead:

```
Decision Opportunity

↓

Relevant Aggregates

↓

Operational State

↓

Business Constraints

↓

Historical Signals

↓

External Knowledge

↓

Decision Context
```

Example:

```
Connection

↓

Aircraft

↓

Outbound Flight

↓

Weather

↓

Airport Congestion

↓

Available Runners

↓

Affected Bags

↓

Relevant Policies

↓

Decision Context
```

All downstream decision components consume the same Decision Context.

---

# Decision Episode Lifecycle

Every Decision Episode follows the same lifecycle.

```
Decision Opportunity

↓

Decision Context

↓

Risk Assessment

↓

Operational Objective

↓

Allowed Commands

↓

Candidate Generation

↓

Outcome Estimation

↓

Objective Scoring

↓

Decision Routing

↓

LLM Reasoning (Optional)

↓

Candidate Resolution

↓

Decider Validation

↓

Domain Events

↓

Execution

↓

Observed Outcome

↓

Episode Closed
```

Each stage produces one explicit artifact.

No component should own responsibilities from multiple stages.

---

# Decision Episode Boundaries

A Decision Episode starts when:

```
Decision Opportunity Detected
```

A Decision Episode ends when:

One of the following occurs:

- decision successfully executed;
- decision rejected;
- execution failed;
- opportunity expired;
- outcome evaluation completed.

The episode lifecycle must remain observable.

---

# Bounded Reasoning

An important property of Decision Episodes is bounded reasoning.

The platform never asks an LLM:

> What should we do?

Instead it asks:

> Given these domain-approved alternatives, which option best satisfies the operational objective?

This distinction creates the safety boundary of the platform.

The LLM reasons over a controlled decision space.

It does not create the decision space.

---

# Decision Episode Metadata

Every Decision Episode maintains metadata required for explainability and learning.

Examples:

- episode identifier;
- triggering events;
- operational objective;
- decision context snapshot;
- model versions;
- retrieved documents;
- prompt version;
- candidate alternatives;
- candidate scores;
- selected candidate;
- emitted events;
- execution result;
- observed outcome.

This metadata allows every decision to be reconstructed.

---

# Decision Replay

Because every Decision Episode contains its original context and reasoning artifacts, the platform supports decision replay.

Decision replay enables:

- evaluation of new models;
- comparison of alternative strategies;
- prompt evaluation;
- scoring calibration;
- regression testing;
- operational analysis.

The system can answer:

> If we had different reasoning capabilities at that moment, would we have made a better decision?

---

# Architectural Consequences

The introduction of Decision Episodes creates several architectural consequences.

## Event-driven reasoning

The platform does not continuously evaluate the entire operational state.

Reasoning is triggered only by meaningful opportunities.

---

## Bounded intelligence

Each decision operates inside a defined context.

This reduces:

- unnecessary computation;
- hallucination risk;
- ambiguous reasoning.

---

## Full explainability

Every decision can be reconstructed:

```
What happened?

↓

Why was reasoning initiated?

↓

What alternatives existed?

↓

Why was one selected?

↓

What actually happened?
```

---

## Continuous learning

Every episode compares:

```
Expected Outcome

versus

Observed Outcome
```

The difference becomes a learning signal for:

- predictors;
- estimators;
- scoring models;
- operational strategies.

---

# Looking Ahead

The next chapter introduces the airport operational model.

Decision Episodes are domain-independent.

The airport reference implementation specializes them through domain concepts such as:

- flights;
- connections;
- baggage;
- stands;
- runners;
- operational resources;
- business constraints.

These concepts become the vocabulary through which Decision Episodes operate.