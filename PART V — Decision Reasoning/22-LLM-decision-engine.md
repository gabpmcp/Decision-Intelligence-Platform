```md
# Chapter 22 — LLM Decision Engine

Version: 1.0

Status: Draft

---

# Introduction

The previous chapters introduced the components responsible for constructing operational decisions.

The platform has already:

- identified a Decision Opportunity;
- reconstructed the operational context;
- predicted potential risks;
- defined the active operational objective;
- generated valid operational candidates;
- estimated expected outcomes;
- scored alternatives;
- retrieved supporting knowledge when required.

At this stage, the platform may still face situations where deterministic scoring is insufficient.

Multiple candidates may satisfy business constraints.

Multiple alternatives may produce similar expected value.

Trade-offs may require contextual reasoning.

This is the responsibility of the LLM Decision Engine.

Its purpose is not creating decisions.

Its purpose is selecting among already validated alternatives using bounded reasoning.

---

# LLM Responsibility Boundary

The LLM Decision Engine operates under a strict architectural constraint.

The LLM is not an autonomous operator.

It does not:

- create new operational actions;
- modify operational state;
- execute commands;
- bypass business invariants;
- redefine operational objectives.

Its responsibility is:

> Given a finite set of validated alternatives, determine which alternative best satisfies the current operational objective.

The LLM therefore acts as a reasoning component, not as an authority.

---

# Why Use an LLM?

Many operational decisions cannot be reduced to a single numerical comparison.

Consider two valid alternatives.

```text
Candidate A

Expected baggage recovery:
95%

Expected delay:
+8 minutes


Candidate B

Expected baggage recovery:
90%

Expected delay:
0 minutes
```

The correct decision depends on context.

Examples:

- Is the passenger a critical connection?
- Is the delay acceptable under current operational conditions?
- Is the affected flight already delayed?
- Are there additional policies influencing priority?

The LLM provides contextual reasoning over these trade-offs.

---

# Decision Input

The LLM receives a strictly bounded input.

Conceptually:

```text
Decision Context
+
Operational Objective
+
Validated Candidates
+
Outcome Estimates
+
Supporting Evidence
↓
LLM Decision Engine
```

The model never receives the complete operational state.

It receives only the information required to compare alternatives.

---

# Candidate-Based Reasoning

The LLM does not answer:

> What should we do?

Instead, it answers:

> Which of these valid alternatives best satisfies the objective?

This distinction is fundamental.

The candidate space has already been constrained by deterministic software.

The LLM cannot introduce unsafe actions because unsafe actions do not exist in its input.

---

# Decision Prompt Structure

The Decision Engine uses a structured prompt.

Conceptually:

```text
System Context
↓
Operational Objective
↓
Decision Constraints
↓
Candidate Alternatives
↓
Expected Outcomes
↓
Retrieved Evidence
↓
Selection Criteria
↓
Required Response Format
```

The prompt itself becomes part of the Decision Episode metadata.

This allows future replay and evaluation.

---

# Example Input

```json
{
  "objective": {
    "primary": "PROTECT_PASSENGER_CONNECTION",
    "weights": {
      "connectionProtection": 0.6,
      "delayReduction": 0.3,
      "costOptimization": 0.1
    }
  },

  "candidates": [
    {
      "id": "A",
      "action": "ASSIGN_RUNNER",
      "expectedImpact": {
        "connectionSuccessProbability": 0.95,
        "delayIncrease": 8
      }
    },
    {
      "id": "B",
      "action": "PRIORITY_SEGREGATION",
      "expectedImpact": {
        "connectionSuccessProbability": 0.90,
        "delayIncrease": 0
      }
    }
  ]
}
```

The model evaluates the alternatives.

It does not invent a third option.

---

# Structured Output

The LLM must return a constrained response.

Example:

```json
{
  "selectedCandidate": "A",

  "reasoning": [
    "Candidate A provides the highest probability of protecting the passenger connection.",
    "The additional delay is acceptable according to the current objective priority."
  ],

  "confidence": 0.87
}
```

The output is treated as a recommendation.

It is not yet an executable decision.

---

# Confidence Handling

The LLM must provide a confidence estimate.

Confidence influences routing decisions.

Examples:

```text
High Confidence
↓
Continue to Candidate Resolution
```

```text
Low Confidence
↓
Require Human Review
or
Fallback Deterministic Selection
```

Confidence does not replace validation.

It only provides additional information about reasoning certainty.

---

# Model Independence

The architecture intentionally isolates the LLM implementation.

The platform does not depend on:

- a specific model provider;
- a specific model version;
- a specific prompting strategy.

The Decision Engine communicates through an abstraction.

Conceptually:

```text
Decision Reasoning Interface
↓
LLM Provider
↓
Response
```

This allows:

- model replacement;
- offline evaluation;
- A/B testing;
- cost optimization.

---

# Deterministic Fallback

The platform must remain operational even if the LLM is unavailable.

Possible scenarios:

- provider outage;
- timeout;
- invalid response;
- low confidence;
- policy conflict.

In these cases:

```text
LLM Decision Engine
↓
Deterministic Decision Path
```

The system continues operating without losing safety guarantees.

---

# LLM Safety Controls

The Decision Engine applies multiple safeguards.

---

## Restricted Input

The model receives only validated candidates.

---

## Structured Output

Free-form responses are not accepted as executable decisions.

---

## Schema Validation

Responses must satisfy the expected format.

---

## Domain Validation

The Decider validates the final choice before execution.

---

## Complete Traceability

The platform stores:

- model version;
- prompt version;
- retrieved evidence;
- input candidates;
- output selection;
- confidence score.

---

# Decision Explainability

The LLM improves explainability by providing contextual reasoning.

A completed Decision Episode can expose:

```text
Selected Candidate
↓
Expected Outcome
↓
Supporting Evidence
↓
Reasoning Explanation
↓
Observed Result
```

This creates a complete decision history.

---

# Evaluation of LLM Decisions

The LLM Decision Engine must be evaluated using operational outcomes.

Important metrics include:

## Selection Quality

How often the selected candidate produces the best operational outcome.

---

## Reasoning Consistency

Whether similar scenarios produce similar decisions.

---

## Confidence Calibration

Whether confidence values correlate with actual success.

---

## Cost and Latency

Whether reasoning provides enough value compared with deterministic alternatives.

---

# Architectural Position

The LLM Decision Engine is the final reasoning component before candidate resolution.

The complete flow becomes:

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

The LLM participates only inside the reasoning boundary.

Execution remains fully controlled by deterministic domain components.

---

# Architectural Benefits

The LLM Decision Engine provides:

- contextual reasoning;
- trade-off analysis;
- knowledge-grounded decisions;
- explainable recommendations;
- model flexibility.

Most importantly, it enables advanced reasoning without allowing probabilistic components to control operational reality.

---

# Looking Ahead

The next chapter introduces Candidate Resolution.

Candidate Resolution transforms the selected reasoning result into a deterministic decision candidate ready for final domain validation and execution.