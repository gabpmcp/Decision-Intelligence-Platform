# Chapter 04 — Decision Architecture

Version: 1.1

Status: Draft

---

# Introduction

The previous chapters introduced the conceptual foundations of Decision Intelligence.

This chapter translates those concepts into a concrete software architecture.

The platform is not modeled as an AI application.

It is modeled as a controlled decision system that transforms operational observations into validated business decisions.

The architecture is based on explicit boundaries between:

- operational reality;
- decision reasoning;
- execution;
- learning.

Each component owns exactly one responsibility.

Each transformation produces an explicit artifact.

Each stage reduces uncertainty while preserving traceability.

Only the execution boundary is allowed to produce executable domain events.

---

# Purpose

This chapter defines the architectural structure of the Decision Intelligence Platform.

It establishes:

- component responsibilities;
- system boundaries;
- artifact flow;
- authority boundaries;
- implementation constraints.

The architecture described here is the reference implementation model.

Future implementations may evolve technically, but they must preserve these boundaries.

---

# Architectural Principles

The architecture follows five fundamental principles.

---

# 1. Event-Driven

The platform does not poll operational systems as its primary mechanism of observation.

Operational reality enters the system through events.

Events are the authoritative representation of changes that already happened.

Flow:

```
External Operational Systems

↓

Operational Events

↓

Event Store

↓

Operational State
```

The platform must not infer reality from mutable snapshots when event history is available.

Events enable:

- replay;
- auditability;
- historical analysis;
- deterministic reconstruction.

---

# 2. Decision-Oriented

The platform does not continuously optimize the complete operational state.

Instead, reasoning is triggered only when a Decision Opportunity exists.

The lifecycle is:

```
Operational Change

↓

Decision Opportunity

↓

Decision Episode

↓

Reasoning Pipeline
```

This provides:

- bounded computation;
- controlled AI usage;
- explicit decision ownership.

---

# 3. Deterministic by Default

Business safety boundaries must remain deterministic.

Artificial Intelligence may:

- predict;
- estimate;
- rank;
- explain.

Artificial Intelligence may not:

- modify domain state;
- bypass constraints;
- create executable commands;
- emit operational events.

The authority model is:

```
AI Recommendation

↓

Domain Validation

↓

Execution Event
```

---

# 4. Explainability by Design

Every decision must preserve enough information to answer:

- Why was this decision considered?
- Which alternatives existed?
- Which objective was optimized?
- What evidence influenced the reasoning?
- What happened after execution?

Explainability is not generated after the fact.

It is produced as part of the architecture.

---

# 5. Continuous Learning

Every Decision Episode represents a hypothesis about the future.

The platform compares:

```
Expected Outcome

versus

Observed Outcome
```

The difference becomes a learning signal for:

- prediction models;
- estimators;
- scoring functions;
- operational strategies.

Learning improves the system without changing the deterministic safety boundaries.

---

# System Overview

Every Decision Episode follows the same architectural pipeline.

```
Operational Reality

↓

Operational Events

↓

Event Store

↓

Operational Projections

↓

Decision Opportunity Detector

↓

Decision Context Builder

↓

Risk Predictor

↓

Operational Objective Engine

↓

Finite State Machine

↓

Candidate Generator

↓

Outcome Estimator

↓

Objective Scoring Engine

↓

Decision Router

↓

LLM + RAG Reasoning (Optional)

↓

Candidate Resolution

↓

Decider

↓

Domain Events

↓

External Systems

↓

Observed Outcome

↓

Learning
```

Each stage:

- receives a defined artifact;
- performs one transformation;
- produces an explicit output.

No stage should own responsibilities from another stage.

---

# Artifact Flow

The architecture is organized around transformations between artifacts.

Conceptually:

```
OperationalEvent[]

↓

OperationalState

↓

DecisionOpportunity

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

These artifacts represent the contract between architectural components.

---

# Two Independent Domains

The architecture intentionally separates operational concerns from decision concerns.

---

# Operational Domain

The Operational Domain represents reality.

Its aggregates describe business entities.

Examples:

- Flight
- Connection
- Aircraft
- Baggage
- Runner
- AirportOperation

Operational aggregates own:

- business invariants;
- state transitions;
- domain rules.

The Operational Domain is the final authority over whether an action is valid.

---

# Decision Domain

The Decision Domain represents reasoning.

Its primary aggregate is:

```
DecisionEpisode
```

Its responsibility is preserving the complete lifecycle of an operational decision.

It owns:

- opportunity;
- context;
- alternatives;
- reasoning artifacts;
- selected decision;
- outcome.

The Decision Domain does not directly modify operational reality.

Instead, it produces proposed decisions that must pass through the Operational Domain validation boundary.

---

# Domain Boundary

The relationship between both domains is:

```
Decision Domain

↓

Selected Candidate

↓

Operational Domain Validation

↓

Domain Events

↓

New Operational Reality
```

The Decision Domain proposes.

The Operational Domain decides whether execution is valid.

---

# Two Event Streams

The separation of domains produces two different categories of events.

---

# Operational Event Stream

Describes what happened.

Examples:

```
FlightDelayed
```

```
BagLoaded
```

```
RunnerAssigned
```

```
StandChanged
```

```
BoardingStarted
```

These events represent immutable facts.

They belong to the Operational Domain.

---

# Decision Event Stream

Describes how the platform reasoned.

Examples:

```
DecisionOpportunityDetected
```

```
RiskAssessmentCreated
```

```
CandidatesGenerated
```

```
CandidateSelected
```

```
DecisionValidated
```

```
OutcomeObserved
```

These events represent reasoning history.

They belong to the Decision Domain.

---

# Why Separate Both Streams?

Separating operational history from reasoning history provides several advantages.

## Operational integrity

Business history remains independent from AI evolution.

---

## Decision auditability

The platform can reconstruct:

- what information existed;
- what alternatives were available;
- why a decision was selected.

---

## Model evaluation

Historical decisions can be replayed using:

- new models;
- new prompts;
- new scoring strategies.

---

## Independent evolution

Operational systems and AI capabilities can evolve independently.

---

# Decision Episode Aggregate

Every reasoning process is represented by a DecisionEpisode.

Unlike operational aggregates, a DecisionEpisode does not own airport resources.

It owns the integrity of the reasoning process.

Conceptually:

```
DecisionEpisode

↓

Decision Opportunity

↓

Decision Context

↓

Risk Assessment

↓

Candidates

↓

Selected Decision

↓

Execution Result

↓

Observed Outcome

↓

Closed
```

The DecisionEpisode becomes the authoritative explanation of why a decision existed.

---

# High-Level Responsibilities

The complete platform can be understood as five consecutive responsibilities.

```
Observe

↓

Understand

↓

Reason

↓

Execute

↓

Learn
```

---

## Observe

Responsible for reconstructing operational reality.

Components:

- Event Store;
- Aggregates;
- Projections.

Output:

```
OperationalState
```

---

## Understand

Responsible for identifying situations where decisions may create value.

Components:

- Decision Opportunity Detector;
- Decision Context Builder.

Output:

```
DecisionContext
```

---

## Reason

Responsible for evaluating possible futures.

Components:

- Risk Predictor;
- Operational Objective Engine;
- FSM;
- Candidate Generator;
- Outcome Estimator;
- Objective Scorer;
- RAG;
- LLM.

Output:

```
SelectedCandidate
```

---

## Execute

Responsible for safely changing reality.

Components:

- Candidate Resolution;
- Decider;
- Handlers.

Output:

```
DomainEvent[]
```

---

## Learn

Responsible for improving future decisions.

Components:

- Episode History;
- Outcome Evaluation;
- Metrics;
- Model Calibration.

Output:

```
Improved Decision Capability
```

---

# Component Categories

The architecture is organized by responsibility.

---

# Observation Layer

Responsible for understanding current reality.

Components:

- Event Store;
- Aggregates;
- Operational Projections.

Must not:

- generate decisions;
- invoke AI.

---

# Decision Construction Layer

Responsible for creating and evaluating possible futures.

Components:

- Decision Opportunity Detector;
- Decision Context Builder;
- Risk Predictor;
- Operational Objective Engine;
- Finite State Machine;
- Candidate Generator;
- Outcome Estimator;
- Objective Scoring Engine.

Must not:

- execute operational changes.

---

# Decision Reasoning Layer

Responsible for reasoning over validated alternatives.

Components:

- Decision Router;
- RAG;
- LLM.

Must not:

- create arbitrary commands;
- bypass deterministic constraints.

---

# Execution Layer

Responsible for applying selected decisions.

Components:

- Candidate Resolution;
- Decider;
- Event Handlers;
- External Integrations.

Must not:

- generate new alternatives.

---

# Learning Layer

Responsible for measuring decision quality.

Components:

- Decision Replay;
- Outcome Evaluation;
- Metrics;
- Model Calibration.

Must not:

- alter historical events.

---

# Implementation Constraints

Any implementation of this architecture must preserve:

## Explicit data flow

Components communicate through artifacts.

---

## Single responsibility

Each component performs one transformation.

---

## Controlled AI boundaries

LLMs operate only after deterministic validation has created the decision space.

---

## Event-based traceability

Every important state transition must be reconstructable.

---

# Looking Ahead

The next chapter introduces the Airport Operational Model.

Until this point, every concept has been domain independent.

The following chapters specialize this architecture for airport operations and define:

- flights;
- connections;
- baggage;
- stands;
- runners;
- operational resources;
- business constraints.

These concepts become the vocabulary through which Decision Episodes operate.