# Chapter 16 — Finite State Machine

Version: 1.0

Status: Draft

---

# Introduction

The previous chapters introduced:

- operational risk estimation;
- business objective definition.

The platform now understands:

```
What may happen?

+

What matters most?
```

However, before generating possible actions, the platform must understand:

```
What actions are actually allowed?
```

Operational environments are governed by strict business rules.

Not every action is valid in every situation.

A runner cannot be assigned twice.

A stand cannot be reassigned while occupied by an active aircraft.

A baggage recovery action may not be possible after a certain operational milestone.

The Finite State Machine provides the deterministic model that defines valid operational transitions.

---

# Purpose

The Finite State Machine (FSM) represents the allowed evolution of an operational entity.

Its responsibility is answering:

> Given the current operational state, which transitions are valid?

The FSM does not decide which transition is best.

It only defines which transitions are possible.

---

# Position in the Decision Pipeline

The FSM sits between business understanding and candidate generation.

```
Decision Context

↓

Risk Predictor

↓

Operational Objective

↓

Finite State Machine

↓

Candidate Generator

↓

Outcome Estimator
```

The FSM constrains the decision space before alternatives are created.

---

# Responsibility

The Finite State Machine has one responsibility:

> Define the valid state transitions of operational entities.

It must:

- represent operational states;
- define allowed transitions;
- validate transition conditions;
- expose available commands.

It must not:

- optimize decisions;
- predict outcomes;
- rank candidates;
- execute actions.

---

# Why a Finite State Machine?

Without an explicit state model, candidate generation becomes unsafe.

Example:

A naive system may generate:

```
Assign Runner
```

for every baggage problem.

However, operational reality may be:

```
Baggage already loaded

↓

Runner assignment is meaningless
```

The FSM prevents impossible alternatives from entering the decision process.

---

# State Representation

An operational entity has a current state.

Example:

Connection:

```json
{
  "id": "CONN-123",

  "state": "AT_RISK"
}
```

Possible states:

```
CREATED

↓

ARRIVING

↓

TRANSFER_PENDING

↓

AT_RISK

↓

PROTECTED

↓

FAILED
```

---

# State Transitions

A transition represents a valid movement between states.

Example:

```
TRANSFER_PENDING

↓

AT_RISK

↓

PROTECTED
```

The transition requires a command.

Example:

```json
{
  "command": "PROTECT_CONNECTION",

  "from": "AT_RISK",

  "to": "PROTECTED"
}
```

---

# FSM as a Safety Boundary

The FSM creates a deterministic safety boundary.

The platform can reason only inside this boundary.

Conceptually:

```
Operational State

↓

FSM

↓

Allowed Transitions

↓

Candidate Generator
```

The candidate generator never invents actions.

It receives the possible actions from the FSM.

---

# Commands vs Transitions

A critical distinction:

A command represents an intention.

A transition represents a valid state change.

Example:

Command:

```
AssignRunner
```

Transition:

```
RUNNER_AVAILABLE

↓

RUNNER_ASSIGNED
```

The command is only valid if the transition exists.

---

# Example: Runner Assignment FSM

Current state:

```json
{
  "runnerId": "RUNNER-04",

  "state": "AVAILABLE"
}
```

Allowed transitions:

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

Invalid transition:

```
AVAILABLE

↓

COMPLETED
```

The FSM rejects it.

---

# Example: Stand Assignment FSM

Aircraft stand lifecycle:

```
AVAILABLE

↓

RESERVED

↓

OCCUPIED

↓

RELEASED

↓

AVAILABLE
```

Possible commands:

```
ReserveStand

ReleaseStand
```

Invalid:

```
Occupied

↓

ReserveStand
```

---

# FSM Input

The FSM receives:

```json
{
  "entityType": "Connection",

  "currentState": "AT_RISK",

  "context": {

    "remainingMinutes": 18,

    "availableResources": 2

  }
}
```

The context allows conditional transitions.

---

# Conditional Transitions

Not every transition depends only on state.

Example:

A baggage recovery transition may require:

```javascript
if (
  remainingMinutes > minimumTransferTime
) {

  allow(
    "ASSIGN_RUNNER"
  );

}
```

The FSM combines:

- current state;
- operational conditions;
- business invariants.

---

# FSM Output

The FSM produces allowed commands.

Example:

```json
{
  "allowedCommands": [

    {
      "type": "AssignRunner",

      "parameters": {

        "eligibleRunners": [

          "RUNNER-04",

          "RUNNER-07"

        ]

      }

    },

    {

      "type": "PrioritizeBaggage"

    }

  ]
}
```

These commands become candidates.

---

# Relationship With Candidate Generator

The FSM and Candidate Generator have different responsibilities.

FSM:

```
What is allowed?
```

Candidate Generator:

```
What are the possible alternatives?
```

Example:

FSM:

```
Allowed:

Assign Runner

Prioritize Bag
```

Candidate Generator:

```
Candidate A:

Assign RUNNER-04


Candidate B:

Assign RUNNER-07


Candidate C:

Prioritize BAG-123
```

---

# FSM and Business Invariants

Some rules belong inside aggregates.

Others belong inside FSM transitions.

The distinction:

Aggregate:

```
Can this operation happen?
```

FSM:

```
Can this state transition exist?
```

Example:

Aggregate rule:

```
A runner cannot have two assignments.
```

FSM rule:

```
AVAILABLE → ASSIGNED is valid.
```

Both protect the domain at different levels.

---

# FSM Evolution

The MVP should avoid overly complex state models.

Start with the minimum states required for decisions.

Example:

Connection:

```
NORMAL

AT_RISK

PROTECTED

FAILED
```

Additional states can evolve later.

---

# Implementation Pattern

Example:

```javascript
const connectionFSM = {

  AT_RISK: [

    {

      command: "AssignRunner",

      nextState: "PROTECTED"

    },

    {

      command: "PrioritizeBaggage",

      nextState: "PROTECTED"

    }

  ]

};


function getAllowedCommands(
  state
) {

  return connectionFSM[state] || [];

}
```

The implementation remains simple and inspectable.

---

# Testing Strategy

The FSM should guarantee:

---

## Valid Transitions

Allowed states produce valid commands.

---

## Invalid Transition Rejection

Impossible actions never reach candidates.

---

## Determinism

Same state:

```
Same allowed transitions
```

---

## Business Alignment

Transitions represent operational reality.

---

# Agent Implementation Guidance

An implementation agent should follow these rules:

1. Implement FSMs before candidate generation.

2. Keep transitions explicit.

3. Avoid hidden business logic.

4. Prefer readable state definitions over complex frameworks.

5. Keep FSM deterministic.

6. Do not include optimization logic inside the FSM.

7. Version state models when they change.

---

# MVP Implementation

The first MVP should implement FSMs for the highest-value operational flows.

Recommended:

```
Connection FSM

↓

Baggage Protection

↓

Runner Allocation
```

Later:

```
Stand Assignment FSM

Aircraft Recovery FSM

Gate Management FSM
```

---

# Architectural Consequences

The Finite State Machine introduces deterministic operational boundaries.

The platform now knows:

- current operational risk;
- business priorities;
- allowed future transitions.

The decision space is constrained before alternatives are generated.

This significantly reduces unsafe recommendations.

---

# Looking Ahead

The next chapter introduces the Candidate Generator.

Using:

- Decision Context;
- Operational Objective;
- FSM allowed commands;

the platform will construct explicit operational alternatives that can later be evaluated and compared.