```md
# Chapter 23 — Candidate Resolution

Version: 1.0

Status: Draft

---

# Introduction

The previous chapters introduced the reasoning layer of the Decision Intelligence Platform.

At this stage, the platform has already:

- identified an operational opportunity;
- constructed a bounded Decision Context;
- generated valid operational candidates;
- estimated expected outcomes;
- scored alternatives;
- optionally used RAG and LLM reasoning to select the preferred candidate.

However, the output of the reasoning layer is still not an executable decision.

The selected candidate represents a recommended hypothesis.

Before execution, the platform must transform that recommendation into a deterministic operational decision.

This responsibility belongs to Candidate Resolution.

---

# Purpose

Candidate Resolution is the boundary between reasoning and execution.

Its responsibility is converting:

```text
Reasoning Result
↓
Executable Decision Intent
```

The component does not decide whether the action is valid.

The Operational Domain remains responsible for final authority.

Candidate Resolution only ensures that the selected alternative is represented in a form that can be validated by the Decider.

---

# Architectural Position

Candidate Resolution is the final component inside the Decision Reasoning layer.

The complete reasoning flow is:

```text
Decision Router
↓
RAG
↓
LLM Decision Engine
↓
Candidate Resolution
↓
Decider
↓
Domain Events
```

Candidate Resolution creates the bridge between probabilistic reasoning and deterministic execution.

---

# Responsibility Boundary

Candidate Resolution does not:

- execute commands;
- modify aggregates;
- bypass business rules;
- allocate resources;
- emit operational events.

Its responsibility is limited to:

- interpreting the selected candidate;
- constructing a decision command;
- attaching reasoning metadata;
- preparing validation input.

---

# From Candidate to Decision Command

During candidate generation, alternatives are represented as possible actions.

Example:

```text
Candidate A

ASSIGN_RUNNER

Runner:
RUNNER-45

Target:
BAG-123

Expected Outcome:

Connection protection probability:
95%
```

After resolution, the candidate becomes a decision command.

Example:

```json
{
  "decisionId": "DEC-421",

  "commandType": "AssignRunner",

  "parameters": {
    "runnerId": "RUNNER-45",
    "baggageId": "BAG-123"
  },

  "reasoning": {
    "selectedCandidate": "A",
    "confidence": 0.87
  }
}
```

This command is now ready for deterministic validation.

---

# Candidate Resolution Process

Conceptually:

```text
Selected Candidate
↓
Candidate Validation Schema
↓
Command Construction
↓
Decision Metadata Attachment
↓
Executable Decision Intent
```

Each step transforms reasoning output into a structured representation.

---

# Candidate Validation Schema

Before creating a command, the candidate must satisfy structural requirements.

Examples:

- required fields exist;
- referenced resources exist;
- action type is supported;
- parameters are complete.

This validation is not business validation.

It only ensures the candidate can be interpreted.

---

# Decision Metadata

Candidate Resolution enriches the command with reasoning information.

Examples include:

- Decision Episode identifier;
- selected candidate;
- rejected alternatives;
- objective weights;
- prediction versions;
- estimator versions;
- retrieved evidence;
- LLM confidence.

Example:

```json
{
  "decisionEpisodeId": "episode-421",

  "selectedCandidate": "ASSIGN_RUNNER",

  "modelVersions": {
    "riskPredictor": "1.4",
    "outcomeEstimator": "2.1",
    "llm": "latest"
  }
}
```

This metadata becomes part of the audit trail.

---

# Multiple Resolution Strategies

Not every candidate requires the same resolution process.

The platform supports multiple strategies.

---

## Direct Resolution

Used when the selected candidate already maps directly to a domain command.

Example:

```text
Candidate:

AssignRunner

↓

Command:

AssignRunnerCommand
```

---

## Parameter Resolution

Used when additional deterministic information is required.

Example:

```text
Candidate:

Protect Connection

↓

Resolve:

Which runner?

Which route?

Which priority?
```

The missing information is calculated deterministically.

---

## Composite Resolution

Used when a decision requires multiple coordinated actions.

Example:

```
Candidate:

Recover Baggage Connection
↓
Commands:

Assign Runner
+
Priority Segregation
+
Notify Operations
```

The candidate becomes a sequence of coordinated commands.

---

# Reasoning Trace Preservation

Candidate Resolution preserves the complete chain between recommendation and execution.

The platform can reconstruct:

```text
Operational Situation
↓
Decision Opportunity
↓
Decision Context
↓
Candidates Considered
↓
Selected Candidate
↓
Resolved Command
↓
Domain Validation
↓
Execution
```

This is essential for:

- audits;
- debugging;
- model evaluation;
- operational trust.

---

# Handling Invalid Recommendations

Although the reasoning layer operates over validated candidates, final resolution may still detect inconsistencies.

Examples:

- referenced resource disappeared;
- candidate schema changed;
- operational context expired;
- required information is missing.

In these situations:

```text
Candidate Resolution
↓
Resolution Failure
↓
Decision Episode Updated
↓
Alternative Path
```

The platform does not force execution.

---

# Stale Decisions

Operational environments change continuously.

A candidate selected seconds ago may no longer represent the best decision.

Candidate Resolution therefore includes freshness checks.

Examples:

- context timestamp;
- resource availability;
- aggregate version;
- decision expiration window.

If the decision is stale:

```text
Reject Candidate
↓
Create New Decision Opportunity

or

Recalculate Decision
```

---

# Human Review Integration

Certain operational decisions may require approval.

Candidate Resolution supports this by producing reviewable decision intents.

Example:

```text
Decision Intent
↓
Risk Classification
↓
Human Approval Required
↓
Decider
```

Human review becomes another deterministic validation step.

---

# Relationship With the Decider

Candidate Resolution prepares the decision.

The Decider owns the final authority.

The separation is:

## Candidate Resolution

Answers:

> What decision did the reasoning process recommend?

---

## Decider

Answers:

> Is this decision still valid according to the operational domain?

---

This separation prevents probabilistic components from becoming execution authorities.

---

# Example End-to-End Flow

```text
Decision Opportunity
↓
Decision Context
↓
Candidates Generated
↓
Outcome Estimated
↓
Objective Scoring
↓
LLM Selects Candidate B
↓
Candidate Resolution
↓
ReassignStandCommand
↓
Decider Validation
↓
StandChanged Event
```

The LLM participates only in selecting among alternatives.

The domain still controls execution.

---

# Evaluation

Candidate Resolution should be evaluated independently.

Important metrics include:

## Resolution Accuracy

Whether selected candidates are correctly transformed into executable intents.

---

## Resolution Failure Rate

How often recommendations cannot be converted into commands.

---

## Staleness Rejection Rate

How often decisions become invalid before execution.

---

## Trace Completeness

Whether every decision contains enough metadata for replay and analysis.

---

# Architectural Benefits

Candidate Resolution provides:

- clear separation between reasoning and execution;
- deterministic command preparation;
- complete decision traceability;
- safe integration with probabilistic components;
- support for human approval workflows.

Most importantly, it ensures that AI recommendations remain proposals until the domain explicitly accepts them.

---

# Looking Ahead

The next chapter introduces the Execution layer.

The Decider becomes the final authority responsible for validating resolved decisions against domain invariants and producing the operational events that change reality.