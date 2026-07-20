# Decision Lifecycle

---

# Introduction

Every operational decision follows the same conceptual lifecycle regardless of industry.

The platform models this lifecycle explicitly.

---

# Purpose

This chapter defines the temporal and logical model used by the platform to transform operational reality into validated decisions.

The decision lifecycle establishes:

- where facts exist;
- where uncertainty is handled;
- where decisions become authoritative;
- where learning signals are generated.

Every implementation component must belong to one of these stages.

---

# Three Decision Spaces

Every decision exists simultaneously in three different worlds.

## Space 1 — Observed Reality

This world contains only facts.

Examples:

- FlightDelayed
- BagLoaded
- RunnerReleased
- StandOccupied

Nothing in this world is hypothetical.

Everything has already happened.

---

## Space 2 — Imagined Futures

The platform now begins to reason.

Instead of asking what happened, it asks:

"What could happen?"

Possible actions are generated.

Their consequences are estimated.

Business objectives are evaluated.

Multiple hypothetical futures coexist simultaneously.

None of them has happened yet.

This is the world where prediction lives.

---

## Space 3 — Chosen Reality

Only one hypothesis crosses the boundary into reality.

That hypothesis becomes an executable command.

Everything else is discarded.

Execution produces new events.

Those events return to the Observed World.

The cycle starts again.

---

# Decision Artifacts

Each space operates on explicit artifacts.

## Observed Reality

Input:

OperationalEvent[]

Produces:

OperationalState


## Imagined Futures

Input:

DecisionContext

Produces:

Candidate[]

EstimatedOutcome[]

ScoredCandidate[]


## Chosen Reality

Input:

SelectedCandidate

Produces:

DomainEvent[]

---

# World Transition Rules

Transitions between spaces are controlled.

Observed Reality

↓

Decision Construction

Only deterministic components may transform facts into candidates.


Imagined Futures

↓

Chosen Reality

Only validated candidates may become executable decisions.


Chosen Reality

↓

Observed Reality

Execution results must return as new events.

---

# Decision as Hypothesis

Every Decision Episode represents an explicit hypothesis about the future.

Assign Runner

↓

Expected Outcome

↓

Observed Outcome

The difference between expectation and observation becomes one of the most valuable learning signals in the system.

A Decision Episode contains:

- initial operational context;
- available alternatives;
- selected decision;
- expected outcome;
- observed outcome.

---

# Architectural Consequences

Every component introduced later belongs exclusively to one of these three worlds.

## Observed Reality

Components:

- Event Store
- Aggregates
- Projections

Responsibilities:

- store facts;
- reconstruct state;
- provide operational context.

Must not:

- generate decisions;
- execute actions.

## Imagined Futures

Components:

- Risk Predictor
- Candidate Generator
- Outcome Estimator
- Objective Scorer
- LLM

Responsibilities:

- evaluate possibilities;
- estimate consequences;
- rank alternatives.

Must not:

- modify operational reality;
- execute commands.

## Chosen Reality

Components:

- Decider
- Handlers
- Integrations

Responsibilities:

- validate;
- execute;
- emit events.

Must not:

- invent alternatives;
- override business constraints.

This separation dramatically simplifies reasoning about the platform.