# Chapter 17 — Candidate Generator

Version: 1.0

Status: Draft

---

# Introduction

The previous chapter introduced the Finite State Machine.

The platform now understands:

- the current operational situation;
- the future risks;
- the business priorities;
- the valid operational transitions.

However, the platform still needs to construct possible actions.

The Candidate Generator is responsible for transforming valid operational commands into explicit decision alternatives.

Its responsibility is answering:

> Given the current context and allowed actions, what possible futures should be evaluated?

---

# Purpose

The Candidate Generator creates the set of alternatives that the platform will compare.

It does not choose.

It does not optimize.

It does not predict.

It creates the decision space.

Conceptually:

```
Operational Reality

↓

Decision Context

↓

Allowed Commands

↓

Candidates

↓

Outcome Estimation

↓

Scoring

↓

Selection
```

---

# Position in the Decision Pipeline

The Candidate Generator is the first component that creates hypothetical futures.

```
Decision Context

+

Risk Assessment

+

Operational Objective

+

FSM Allowed Commands

↓

Candidate Generator

↓

Outcome Estimator
```

---

# Responsibility

The Candidate Generator has one responsibility:

> Construct valid operational alternatives that can be evaluated independently.

It must:

- consume allowed commands from the FSM;
- create concrete candidate instances;
- attach required parameters;
- preserve traceability;
- produce comparable alternatives.

It must not:

- estimate outcomes;
- calculate scores;
- select winners;
- call LLMs.

---

# Why Candidates Exist

A decision cannot be evaluated without alternatives.

The platform does not reason:

```
What should we do?
```

Instead:

```
Which of these valid alternatives produces the best outcome?
```

Candidates create the boundary between:

```
Possible Actions
```

and:

```
Selected Decision
```

---

# Input

The Candidate Generator receives:

```json
{
  "decisionContext": {

    "episodeId": "EP-421",

    "connectionId": "CONN-123"

  },

  "allowedCommands": [

    {

      "type": "AssignRunner",

      "eligibleRunners": [

        "RUNNER-04",

        "RUNNER-07"

      ]

    }

  ],

  "operationalObjective": {

    "baggageProtection": 0.5,

    "punctuality": 0.3,

    "resourceEfficiency": 0.2

  }
}
```

---

# Candidate Definition

A candidate represents a concrete operational hypothesis.

Example:

```json
{
  "candidateId": "cand-runner-04",

  "command": {

    "type": "AssignRunner",

    "parameters": {

      "runnerId": "RUNNER-04"

    }

  }
}
```

A candidate is not an executed command.

It is only a possibility.

---

# Candidate Lifecycle

Candidates follow a controlled lifecycle.

```
Allowed Command

↓

Candidate Creation

↓

Outcome Estimation

↓

Objective Scoring

↓

Candidate Selection

↓

Execution
```

Only one candidate eventually crosses into reality.

---

# Candidate Construction Process

The generation process is deterministic.

```
Decision Context

↓

Read FSM Commands

↓

Expand Parameters

↓

Create Candidate Instances

↓

Assign Candidate IDs

↓

Return Candidate Set
```

---

# Example: Runner Assignment

FSM output:

```json
{
  "command": "AssignRunner",

  "eligibleRunners": [

    "RUNNER-04",

    "RUNNER-07"

  ]
}
```

Candidate Generator creates:

```json
[
  {
    "candidateId": "cand-runner-04",

    "command": {

      "type": "AssignRunner",

      "parameters": {

        "runnerId": "RUNNER-04"

      }

    }
  },

  {
    "candidateId": "cand-runner-07",

    "command": {

      "type": "AssignRunner",

      "parameters": {

        "runnerId": "RUNNER-07"

      }

    }
  }
]
```

Both alternatives are valid.

The next stages determine which one is preferable.

---

# Candidate Metadata

Every candidate should contain enough information for later analysis.

Example:

```json
{
  "candidateId": "cand-runner-04",

  "createdFrom": {

    "fsmTransition": "ASSIGN_RUNNER"

  },

  "parameters": {

    "runnerId": "RUNNER-04"

  },

  "createdAt": "2026-08-12T18:02:11Z"
}
```

This allows the platform to answer:

- Why was this candidate created?
- Which rule allowed it?
- Why was it rejected?

---

# Candidate Types

Different operational opportunities generate different candidates.

Examples:

---

## Baggage Protection

Possible candidates:

```
Assign Runner

Prioritize Bag Transfer

Accept Connection Risk
```

---

## Stand Optimization

Possible candidates:

```
Keep Current Stand

Move Aircraft

Reserve Alternative Stand
```

---

## Passenger Recovery

Possible candidates:

```
Notify Passenger

Arrange Assistance

Change Boarding Strategy
```

---

# Candidate Generation Sources

The primary MVP source is the FSM.

However, candidates may evolve from multiple sources.

---

# Rule-Based Generation

Example:

```
IF runner available

THEN generate AssignRunner
```

Advantages:

- deterministic;
- explainable;
- easy to test.

---

# Historical Patterns

Historical decisions may reveal useful alternatives.

Example:

```
Similar disruption

↓

Successful recovery action
```

These should still pass through validation.

---

# Optimization Algorithms

Complex scenarios may generate candidates through optimization.

Example:

```
Find minimum-cost resource allocation
```

The optimizer proposes alternatives.

The domain validates them.

---

# Candidate Explosion Problem

A major challenge is uncontrolled candidate generation.

Example:

Airport state:

```
100 runners

500 bags

50 flights
```

Naively:

```
Millions of possible combinations
```

The platform must bound the search space.

---

# Candidate Filtering

Filtering happens before expensive reasoning.

Possible filters:

- FSM validity;
- resource availability;
- business constraints;
- operational relevance.

Example:

Invalid:

```
Assign unavailable runner
```

Removed before evaluation.

---

# Relationship With Outcome Estimator

The Candidate Generator creates hypotheses.

The Outcome Estimator evaluates consequences.

Example:

Candidate:

```
Assign RUNNER-04
```

Outcome Estimator:

```
Expected baggage recovery: 95%

Expected cost: 10 minutes
```

---

# Relationship With Objective Scoring Engine

The Candidate Generator does not rank alternatives.

Example:

Candidates:

```
cand-runner-04

cand-runner-07

cand-delay-flight
```

The scoring engine later determines:

```
Which candidate maximizes business value?
```

---

# Implementation Pattern

Example:

```javascript
function generateCandidates(
  context,
  allowedCommands
) {

  return allowedCommands.flatMap(
    command =>
      expandCommand(
        command,
        context
      )
  );

}
```

The function only transforms possibilities into explicit candidates.

---

# MVP Implementation Strategy

The MVP should focus on a small number of high-value flows.

Recommended:

```
Baggage Protection

↓

Runner Assignment Candidates
```

Then expand:

```
Connection Recovery

↓

Stand Optimization

↓

Resource Reallocation
```

---

# Testing Strategy

The Candidate Generator should guarantee:

---

## Validity

Every candidate is allowed by the FSM.

---

## Completeness

All relevant alternatives are generated.

---

## Determinism

Same input:

```
Same candidates
```

---

## Traceability

Every candidate explains its origin.

---

# Agent Implementation Guidance

An implementation agent should follow these rules:

1. Never allow candidates to bypass FSM validation.

2. Keep candidate generation deterministic.

3. Separate generation from evaluation.

4. Avoid generating unnecessary alternatives.

5. Preserve candidate identifiers.

6. Store candidate generation metadata.

7. Do not include LLM reasoning here.

---

# Architectural Consequences

The Candidate Generator creates the transition from operational understanding to decision evaluation.

The platform now has:

- known risks;
- explicit objectives;
- valid actions;
- concrete alternatives.

The decision space is now ready to be evaluated.

---

# Looking Ahead

The next chapter introduces the Outcome Estimator.

Candidates describe possible actions.

The Outcome Estimator determines what is expected to happen if each candidate becomes reality.