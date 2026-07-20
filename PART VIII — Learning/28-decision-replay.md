````markdown
# Chapter 28 — Decision Replay

Version: 1.0

Status: Draft

---

# Introduction

The previous chapter introduced Outcome Evaluation as the mechanism that compares expected outcomes with observed reality.

However, evaluating a decision after execution is only one part of continuous improvement.

A Decision Intelligence Platform must also be able to reconstruct previous decisions, understand why they happened, and analyze whether alternative choices could have produced better outcomes.

Decision Replay provides this capability.

It transforms historical Decision Episodes into executable simulations that allow the platform to learn from the past without affecting live operations.

---

# The Purpose of Decision Replay

Every Decision Episode contains a complete operational reasoning history.

This includes:

- the original operational context;
- detected risks;
- generated candidates;
- objective definition;
- selected decision;
- execution result;
- observed outcome.

Decision Replay uses this history to answer:

- Why was this decision selected?
- What alternatives existed at that moment?
- Would another decision have produced a better outcome?
- Was the model reasoning correctly?
- Could future decisions be improved?

---

# Replay Principle

Decision Replay does not modify historical reality.

Instead, it reconstructs a previous operational state and evaluates hypothetical scenarios.

Conceptually:

```

Historical Events

↓

Reconstructed State

↓

Original Decision Context

↓

Alternative Reasoning

↓

Comparison

↓

Learning Insights

```

The original decision remains immutable.

Replay creates a parallel analytical execution.

---

# Event-Sourced Foundation

Decision Replay is possible because the platform preserves immutable operational history.

The Event Store contains:

- operational events;
- decision events;
- predictions;
- candidate generation results;
- selected decisions;
- execution outcomes.

The platform can therefore reconstruct the exact state that existed when a decision was made.

---

# Replay Lifecycle

A replay follows the same conceptual lifecycle as a live decision.

```

Historical Context

↓

Decision Opportunity

↓

Context Reconstruction

↓

Risk Prediction

↓

Objective Definition

↓

Candidate Generation

↓

Outcome Estimation

↓

Candidate Scoring

↓

Alternative Decision

↓

Comparison

```

The difference is that execution does not occur.

The replay remains isolated from operational reality.

---

# Live Decision vs Replay Decision

The platform distinguishes between two execution modes.

## Live Mode

Purpose:

Operate the business.

Characteristics:

- affects real systems;
- produces operational events;
- requires validation;
- impacts resources.

---

## Replay Mode

Purpose:

Analyze and improve decisions.

Characteristics:

- no external side effects;
- isolated execution;
- historical context;
- alternative evaluation.

---

# Replay Scenarios

Decision Replay supports several analysis scenarios.

---

# Decision Explanation

Question:

Why did the platform choose this action?

Example:

```

Decision Selected:

Protect Passenger Connection


Reason:

Highest expected operational impact

Objective:

Connection Protection

Alternatives:

Delay Flight

Reassign Runner

```

This improves transparency and auditability.

---

# Alternative Decision Analysis

Question:

What would have happened if another candidate was selected?

Example:

Original:

```

Assign Additional Runner

```

Alternative:

```

Delay Boarding

```

Replay estimates the expected difference between both options.

---

# Model Evaluation

Question:

Was the prediction correct?

Example:

Before execution:

```

Connection Failure Probability:

80%

```

Replay analysis:

```

Actual:

Passenger Connected

```

The platform can evaluate prediction quality.

---

# Policy Evaluation

Question:

Would a different operational objective have produced a better outcome?

Example:

Current objective:

```

Protect Passenger Connection

```

Alternative objective:

```

Minimize Delay

```

Replay allows comparing business strategies without operational risk.

---

# Replay Isolation

Replay execution must be completely separated from production systems.

A replay:

- cannot emit operational commands;
- cannot update external systems;
- cannot modify aggregates;
- cannot consume real resources.

The replay environment exists only for analysis.

---

# Replay Architecture

Conceptually:

```

Event Store

↓

Replay Engine

↓

Historical Aggregate State

↓

Decision Pipeline

↓

Simulation Result

↓

Comparison Engine

↓

Learning Dataset

```

The same decision pipeline is reused with execution disabled.

---

# Replay Determinism

A replay should reproduce the original reasoning process whenever possible.

Therefore the platform stores:

- model versions;
- policy versions;
- objective weights;
- retrieved knowledge;
- candidate set;
- scoring results.

This allows historical reconstruction with high fidelity.

---

# Handling Model Evolution

Models improve over time.

Therefore the platform supports multiple replay modes.

---

## Historical Replay

Uses the original versions.

Purpose:

Understand what happened.

---

## Current Replay

Uses the latest versions.

Purpose:

Evaluate whether the platform would make a better decision today.

---

## Comparative Replay

Runs multiple versions.

Purpose:

Measure improvement between approaches.

Example:

```

Model Version A

↓

Decision Quality


Model Version B

↓

Decision Quality

```

---

# Counterfactual Learning

Decision Replay enables counterfactual analysis.

Instead of asking:

"What happened?"

The platform can ask:

"What could have happened?"

This creates a stronger learning signal.

Example:

```

Actual Decision:

Runner Assigned


Counterfactual:

Stand Reallocation


Comparison:

Expected Outcome Difference

```

---

# Operational Benefits

Decision Replay provides:

- continuous improvement;
- safer experimentation;
- better model validation;
- operational transparency;
- historical understanding.

It allows the platform to improve decisions without learning directly from production mistakes.

---

# Relationship With Offline Evaluation

Decision Replay creates the foundation for offline evaluation.

The replay engine generates historical scenarios that can later be used to:

- test new models;
- compare strategies;
- validate changes;
- measure regression.

The next chapters formalize these evaluation mechanisms.

---

# Architectural Benefits

Decision Replay transforms historical operational data into an active improvement mechanism.

It provides:

- reproducible decisions;
- explainable evolution;
- safer experimentation;
- model comparison;
- continuous optimization.

Most importantly, it creates a bridge between operational history and future intelligence.

---

# Looking Ahead

The next chapter introduces Metrics.

While Decision Replay explains and reconstructs decisions, Metrics define how the platform measures operational effectiveness, technical performance and business value over time.