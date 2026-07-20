# Chapter 20 — Decision Router

Version: 1.0

Status: Draft

---

# Introduction

The previous chapters introduced the components responsible for constructing and evaluating operational alternatives.

At this point in the pipeline, the platform already has:

- a Decision Context;
- an operational risk assessment;
- an active business objective;
- validated candidates;
- predicted outcomes;
- candidate scores.

The platform now needs to determine how the final decision should be resolved.

This responsibility belongs to the Decision Router.

The Decision Router is the boundary between deterministic optimization and probabilistic reasoning.

Its responsibility is deciding:

> Is the current decision simple enough to resolve deterministically, or does it require additional reasoning?

---

# Responsibility

The Decision Router has a single responsibility:

Select the appropriate decision resolution strategy.

It does not:

- generate candidates;
- modify candidate scores;
- create new actions;
- execute decisions;
- call external systems.

Its only responsibility is routing.
---

# Position in the Decision Pipeline

The Decision Router operates after candidate scoring.

The complete flow is:

Decision Context
↓
Candidate Generator
↓
Outcome Estimator
↓
Objective Scoring Engine
↓
Decision Router
↓
Deterministic Resolution
or
AI-Assisted Reasoning
↓
Candidate Resolution
↓
Decider

The router determines whether additional reasoning provides enough value to justify its cost.

---

# Why Routing Is Necessary

Not every decision requires Artificial Intelligence.

Many operational decisions are simple optimization problems.

Example:

Candidate A
Score: 9.5
Candidate B
Score: 6.2

The winner is clear.

Introducing an LLM would add:

- latency;
- cost;
- additional complexity;
- unnecessary uncertainty.

The platform therefore follows a simple principle:

> Use deterministic resolution whenever the decision boundary is clear.

---

# Deterministic Resolution

A decision can be resolved deterministically when:

- one candidate clearly dominates;
- score differences exceed a confidence threshold;
- no conflicting objectives require interpretation;
- the operational context is stable.

Example:

Candidate A
Score: 9.8
Candidate B
Score: 5.4
Confidence:
High

The router can immediately select Candidate A.

No additional reasoning is required.

---

# AI-Assisted Resolution

Some decisions cannot be reduced to numerical optimization alone.

Examples:

- multiple candidates have similar scores;
- business priorities conflict;
- operational policies require interpretation;
- supporting documentation influences the decision.

Example:

Candidate A
Score: 8.5
Candidate B
Score: 8.4

The scoring engine identifies that both alternatives have similar expected value.

The router may invoke the reasoning layer.

---

# AI Reasoning Boundary

The Decision Router defines a critical safety boundary.

The LLM does not receive:

- raw operational events;
- the complete airport state;
- permission to invent actions.

The LLM receives only:

- validated candidates;
- expected outcomes;
- objective scores;
- relevant evidence.

The reasoning problem becomes:

> Given these valid alternatives, which one better satisfies the operational objective?

Not:

> What should we do?

---

# Routing Criteria

The routing decision can consider multiple signals.

Examples include:

## Score Separation

Difference between the highest-ranked candidate and alternatives.

Example:
Score Difference > Threshold
↓
Deterministic Resolution

---

## Decision Complexity

Some decisions naturally require more interpretation.

Examples:

Low complexity:

Assign Available Runner

Higher complexity:

Recover Passenger Connection During Multi-Flight Disruption

---

## Objective Conflict

Multiple objectives may compete.

Example:
Protect Passenger Connection
vs
Minimize Departure Delay

When trade-offs become difficult to evaluate, additional reasoning may provide value.

---

## Operational Risk

High-impact decisions may require additional reasoning even when a deterministic winner exists.

Example:

- aircraft reassignment;
- major passenger disruption;
- resource reallocation across multiple operations.

---

# Routing Output

The Decision Router produces a resolution strategy.

Example:

```json
{
  "decisionEpisodeId": "episode-421",

  "resolutionStrategy": "LLM_REASONING",

  "reason": "Multiple candidates with similar expected value",

  "candidates": [
    "candidate-A",
    "candidate-B"
  ]
}
```

or:

```json
{
  "decisionEpisodeId": "episode-422",

  "resolutionStrategy": "DETERMINISTIC",

  "selectedCandidate": "candidate-C",

  "reason": "Highest score with sufficient confidence"
}
```

---

# Decision Routing Is Not Decision Making

The router does not select the final operational action.

It only decides how selection should happen.

The separation is intentional.

Decision Router
↓
How should we decide?

is different from:

Candidate Resolution
↓
Which candidate should be selected?

---

# Implementation Principles

The Decision Router should remain:

- deterministic;
- explainable;
- lightweight;
- independently testable.

It should not contain:

- business rules;
- operational constraints;
- AI prompts;
- domain logic.

Its logic should be limited to resolution strategy selection.

---

# Example Implementation

Conceptually:

```javascript
const routeDecision = ({
  candidates,
  confidence,
  complexity
}) => {

  if (
    confidence === "HIGH" &&
    complexity === "LOW"
  ) {
    return "DETERMINISTIC";
  }

  return "LLM_REASONING";
};
```

The implementation should favor explicit rules over hidden behavior.

---

# Testing Strategy

The Decision Router should support deterministic tests.

Examples:

## Clear Winner

Input:

Candidate A: 9.8

Candidate B: 5.2

Expected:

> DETERMINISTIC

---

# Close Alternatives

Input:

Candidate A: 8.5

Candidate B: 8.4

Expected:

> LLM_REASONING

---

# High Complexity Decision

Input:

High operational impact

Multiple objectives

Expected:

> LLM_REASONING

---

# Architectural Benefits

The Decision Router provides:

- controlled AI usage;
- lower operational cost;
- predictable behavior;
- explainable reasoning boundaries;
- safer integration of LLM capabilities.

Most importantly, it ensures that probabilistic reasoning is introduced only when deterministic optimization is insufficient.

---

# Looking Ahead

The next chapter introduces Retrieval-Augmented Generation (RAG).

When the Decision Router determines that additional reasoning is required, the platform must provide the reasoning layer with reliable operational knowledge.

RAG becomes the mechanism for supplying relevant policies, procedures and historical information without allowing the LLM to access uncontrolled data.