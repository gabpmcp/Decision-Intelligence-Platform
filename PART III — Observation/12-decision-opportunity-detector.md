# Chapter 12 — Decision Opportunity Detector

Version: 1.0

Status: Draft

---

# Introduction

The previous chapters introduced the Observation Layer.

The platform can now:

- persist operational events;
- reconstruct aggregates;
- maintain operational projections.

However, not every operational change requires reasoning.

Airports generate thousands of events every minute.

Most of them represent normal evolution.

The Decision Opportunity Detector is the component responsible for identifying situations where taking action could create additional business value.

Its responsibility is not deciding what to do.

Its responsibility is answering:

> Is this operational situation worth evaluating?

---

## Decision Gate: Determining Whether a Decision Is Required

The Decision Opportunity Detector is not a risk prediction component.

Its responsibility is to determine whether an operational situation represents a decision opportunity that requires intervention.

Not every operational event should become a decision.

The Decision Gate prevents unnecessary decision generation by filtering situations that can safely continue through normal operations.

# The Problem It Solves

Without a Decision Opportunity Detector, the platform would need to continuously evaluate the entire airport state.

Example:

```
Every Flight Update

↓

Run Risk Models

↓

Generate Candidates

↓

Score Alternatives

↓

Invoke AI
```

This approach creates:

- unnecessary computational cost;
- excessive AI usage;
- noisy recommendations;
- difficult prioritization.

The detector introduces bounded reasoning.

```
Events

↓

Operational State Changes

↓

Opportunity Detection

↓

Decision Episode
```

Only valuable situations enter the decision pipeline.

---

# Responsibilities

The Decision Opportunity Detector is responsible for:

- Detecting operational situations that may require intervention.
- Evaluating decision necessity.
- Avoiding unnecessary decision pipeline execution.
- Prioritizing operational situations.
- Creating decision opportunities.

The Decision Opportunity Detector is not responsible for:

- Predicting future risk.
- Generating alternatives.
- Selecting actions.
- Executing decisions.

---

# Detection Principle

The detector operates on the difference between:

```
Current Operational State

and

Desired Operational Outcome
```

A Decision Opportunity exists when the gap is large enough that intervention may improve the future.

Example:

Current state:

```
Connection remaining time:

18 minutes

Baggage transfer ETA:

25 minutes
```

Potential consequence:

```
Passenger connection failure
```

Opportunity:

```
Protect Connection
```

---

# Opportunity vs Event

This distinction is fundamental.

An event describes reality.

Example:

```
BagTransferDelayed
```

An opportunity describes a possible improvement.

Example:

```
Recover Baggage Connection
```

The detector transforms:

```
Facts

↓

Potential Business Value
```

---

# Detection Inputs

The detector consumes operational projections.

Example:

```json
{
  "connection": {

    "remainingMinutes": 18,

    "status": "AT_RISK"

  },

  "baggage": {

    "pendingTransfer": 3

  },

  "resources": {

    "availableRunners": 2

  }
}
```

The detector does not need historical events directly.

The Projection Layer already provides the current operational interpretation.

---

# Detection Rules

The MVP uses deterministic rules.

Examples:

---

## Connection Protection Opportunity

Rule:

```javascript
remainingConnectionTime < estimatedTransferTime
```

Result:

```json
{
  "type": "PROTECT_CONNECTION"
}
```

---

## Baggage Recovery Opportunity

Rule:

```javascript
bag.status === "TRANSFER_PENDING"
&&
flight.departureTime - now < threshold
```

Result:

```json
{
  "type": "BAGGAGE_RECOVERY"
}
```

---

## Stand Optimization Opportunity

Rule:

```javascript
conflictingAssignmentsDetected === true
```

Result:

```json
{
  "type": "STAND_REASSIGNMENT"
}
```

---

# Decision Gate Output

The Decision Gate produces an explicit decision-necessity result before a Decision Episode is created.

When a decision is required:

```json
{
  "decisionRequired": true,
  "decisionOpportunityType": "connection_protection",
  "urgency": "high",
  "triggerReason": "74 passengers may miss connection",
  "confidence": 0.91
}
```

When a decision is not required:

```json
{
  "decisionRequired": false,
  "reason": "Operational deviation within acceptable thresholds"
}
```

Only a result with `decisionRequired: true` creates a Decision Opportunity and starts a Decision Episode.

---

# Opportunity Event

When a rule detects a valuable situation, the detector emits an event.

Example:

```json
{
  "eventType": "DecisionOpportunityDetected",

  "aggregateType": "DecisionEpisode",

  "aggregateId": "EP-421",

  "payload": {

    "opportunityType": "BAGGAGE_PROTECTION",

    "sourceProjectionVersion": 42,

    "detectedAt": "2026-08-12T18:02:11Z"

  }
}
```

This event starts a Decision Episode.

---

# Opportunity Types

The MVP focuses on a small number of operational opportunities.

---

# Baggage Protection

Goal:

Reduce baggage misconnection risk.

Inputs:

- baggage transfer status;
- connection timing;
- runner availability.

---

# Connection Recovery

Goal:

Protect passengers with tight connections.

Inputs:

- incoming flight delay;
- passenger transfer time;
- outgoing flight departure.

---

# Resource Reallocation

Goal:

Improve operational response using available resources.

Inputs:

- available runners;
- workload;
- operational priorities.

---

# Stand Optimization

Goal:

Reduce aircraft movement conflicts.

Inputs:

- aircraft schedule;
- stand occupancy;
- operational constraints.

---

# Rule Evaluation Model

The detector should use explicit functions.

Example:

```javascript
function detectBaggageOpportunity(state) {

  if(
    state.baggage.pendingTransfer &&
    state.connection.remainingMinutes < 
    state.baggage.transferEta
  ) {

    return {
      type: "BAGGAGE_PROTECTION"
    };

  }

  return null;
}
```

The goal is making business triggers visible and testable.

---

# Multiple Opportunities

A single operational situation may create multiple opportunities.

Example:

```
Flight Delay

↓

Connection Risk

↓

Baggage Risk

↓

Stand Conflict
```

The detector may produce:

```json
[
  {
    "type": "PROTECT_CONNECTION"
  },
  {
    "type": "BAGGAGE_RECOVERY"
  }
]
```

Each opportunity creates an independent Decision Episode.

---

# Opportunity Prioritization

The detector should not decide the final action.

However, the MVP may assign priority metadata.

Example:

```json
{
  "type": "BAGGAGE_RECOVERY",

  "priority": "HIGH"
}
```

This allows controlling decision processing volume.

---

# Avoiding False Positives

An important responsibility of the detector is reducing unnecessary reasoning.

Poor detection:

```
Every Delay

↓

Decision Episode
```

Better detection:

```
Delay

+

Connection Risk

+

Available Intervention

↓

Decision Episode
```

A situation should only become an opportunity when action could realistically improve the outcome.

---

# Relationship With Risk Prediction

The detector and Risk Predictor have different responsibilities.

Detector:

> Should we reason?

Risk Predictor:

> What could happen if nothing changes?

Flow:

```
Operational Projection

↓

Opportunity Detector

↓

Decision Episode

↓

Risk Predictor
```

The detector does not calculate risk.

It only identifies situations worth analyzing.

---

# Relationship With Candidate Generation

The detector does not create solutions.

Example:

Detector output:

```
BAGGAGE_PROTECTION
```

Candidate Generator later creates:

```
Assign Runner

Prioritize Bag

Change Transfer Route
```

The detector identifies the problem.

The decision pipeline discovers the solution.

---

# Testing Strategy

The detector should be tested with operational scenarios.

---

## Positive Detection

Input:

```
Connection risk exists

+

Available intervention exists
```

Expected:

```
DecisionOpportunityDetected
```

---

## Negative Detection

Input:

```
Operational state normal
```

Expected:

```
No Opportunity
```

---

## Determinism

Same operational projection:

```
Same Opportunity Result
```

---

# Agent Implementation Guidance

An implementation agent should follow these rules:

1. Keep opportunity detection deterministic.

2. Never call AI from this component.

3. Never generate operational commands.

4. Use projections as input.

5. Keep rules explicit and readable.

6. Create tests for every business trigger.

7. Prefer false negatives over uncontrolled decision generation during MVP.

---

# MVP Implementation

The first MVP should implement only a few detectors.

Recommended order:

```
1. Baggage Protection Detector

2. Connection Risk Detector

3. Runner Reallocation Detector
```

These provide enough value to validate the complete Decision Intelligence lifecycle.

---

# Architectural Consequences

The Decision Opportunity Detector provides:

## Bounded Reasoning

The platform reasons only when valuable.

---

## Cost Control

Expensive models run only when necessary.

---

## Explainability

Every decision has a clear triggering condition.

---

## Separation of Responsibilities

Detection identifies problems.

Decision construction discovers solutions.

---

# Looking Ahead

The next chapter introduces the Decision Context Builder.

Once an opportunity exists, the platform must gather all relevant operational information required to reason about that specific situation.
