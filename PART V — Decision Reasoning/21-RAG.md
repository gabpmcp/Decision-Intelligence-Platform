```md
# Chapter 21 — Retrieval-Augmented Generation (RAG)

Version: 1.0

Status: Draft

---

# Introduction

The previous chapters introduced the deterministic and probabilistic components responsible for constructing and evaluating operational decisions.

At this point in the pipeline, the platform has already:

- detected a Decision Opportunity;
- reconstructed the operational context;
- generated valid candidates;
- estimated possible outcomes;
- scored alternatives against business objectives.

However, some decisions require additional operational knowledge that does not exist inside the current operational state.

Examples include:

- airport operational procedures;
- safety policies;
- regulatory constraints;
- contingency manuals;
- historical operational guidelines;
- local rules and exceptions.

Retrieval-Augmented Generation provides controlled access to this external knowledge.

Its purpose is not generating decisions.

Its purpose is providing relevant evidence to improve reasoning quality.

---

# RAG Principle

Traditional LLM usage relies exclusively on knowledge encoded during model training.

This creates several limitations.

The model may:

- lack domain-specific information;
- contain outdated knowledge;
- generate unsupported assumptions;
- fail to reference operational policies.

RAG introduces an additional knowledge retrieval step.

The LLM receives:

```text
Operational Context
+
Validated Candidates
+
Retrieved Evidence
↓
Reasoning
```

The model therefore reasons using both:

- current operational reality;
- authoritative external knowledge.

---

# RAG Responsibility Boundary

RAG is intentionally limited.

It does not:

- create operational actions;
- modify operational state;
- validate business rules;
- override domain constraints;
- decide which candidate should execute.

Its responsibility is only:

> Retrieve relevant knowledge that helps evaluate already validated alternatives.

The Decision Domain remains the authority over decisions.

---

# Knowledge Sources

The RAG layer consumes curated knowledge sources.

Examples include:

## Operational Procedures

Documents describing approved operational processes.

Examples:

- baggage recovery procedures;
- passenger connection policies;
- irregular operations playbooks;
- emergency procedures.

---

## Business Policies

Documents defining business priorities.

Examples:

- connection protection rules;
- service-level agreements;
- customer impact policies;
- operational priorities.

---

## Regulatory Knowledge

External constraints that influence decisions.

Examples:

- aviation regulations;
- safety procedures;
- compliance requirements.

---

## Historical Knowledge

Information derived from previous Decision Episodes.

Examples:

- previously successful decisions;
- operational patterns;
- resolved incidents.

---

# Knowledge Ingestion Pipeline

External knowledge must follow a controlled ingestion process.

Conceptually:

```text
Source Documents
↓
Validation
↓
Chunking
↓
Metadata Extraction
↓
Embedding Generation
↓
Vector Storage
↓
Retrievable Knowledge Base
```

The platform never allows arbitrary documents to influence operational decisions.

Every knowledge source must be:

- identified;
- versioned;
- traceable;
- reviewable.

---

# Document Metadata

Every retrieved document fragment maintains metadata.

Examples:

```json
{
  "documentId": "OPS-POLICY-123",
  "version": "3.2",
  "source": "Airport Operations Manual",
  "effectiveDate": "2026-01-01",
  "domain": "BAGGAGE",
  "authority": "Operations Department"
}
```

Metadata allows the platform to explain:

- which evidence influenced reasoning;
- which version was used;
- whether information was current.

---

# Retrieval Process

When the Decision Router determines that additional reasoning is required, the RAG layer receives a bounded request.

Input:

```
Decision Context
+
Candidate Alternatives
+
Operational Objective
```

The retriever generates a semantic query.

Example:

```text
How should baggage be prioritized when a connecting passenger has limited transfer time?
```

The retrieval system searches the knowledge base and returns relevant evidence.

---

# Retrieval Output

The output is not a final answer.

It is contextual evidence.

Example:

```text
Retrieved Evidence:

Policy:
Connecting passengers with less than 45 minutes
remaining transfer time should receive priority
baggage recovery handling.

Source:
Baggage Operations Manual v3.2

Confidence:
0.91
```

This evidence is then passed to the LLM Decision Engine.

---

# Grounded Reasoning

RAG changes the role of the LLM.

Without RAG:

```text
LLM

↓

Possible Answer
```

With RAG:

```text
Validated Candidates
+
Operational Objective
+
Retrieved Evidence
↓
LLM Reasoning
↓
Candidate Selection
```

The LLM is no longer relying only on general knowledge.

It reasons over explicit operational evidence.

---

# Retrieval Safety

Because decisions may affect real operations, retrieval must remain controlled.

The platform enforces several protections.

---

## Source Authority

Only approved knowledge sources may participate.

Unknown or unverified information is ignored.

---

## Version Awareness

The system records exactly which document version influenced a decision.

Old policies cannot silently affect new decisions.

---

## Domain Filtering

Retrieval is restricted according to the Decision Context.

Example:

A baggage recovery decision should not retrieve unrelated aircraft maintenance procedures.

---

## Evidence Traceability

Every retrieved fragment becomes part of the Decision Episode metadata.

Future analysis can determine:

- what information was available;
- what information influenced reasoning;
- whether retrieved knowledge was useful.

---

# RAG and Explainability

RAG improves explainability because the platform can expose the evidence chain.

A completed Decision Episode can answer:

```text
Why was this candidate selected?
↓
Because candidate A optimized the operational objective.
↓
Supported by:

- risk prediction;
- outcome estimation;
- operational policy document;
- historical evidence.
```

The decision becomes reproducible rather than opaque.

---

# RAG Failure Modes

RAG does not eliminate uncertainty.

Possible failures include:

- missing relevant documents;
- outdated policies;
- incorrect retrieval ranking;
- conflicting sources;
- insufficient context.

For this reason, RAG remains advisory.

The final decision still requires:

- candidate validation;
- domain rules;
- Decider approval.

---

# RAG Evaluation

The RAG system must be evaluated independently.

Important metrics include:

## Retrieval Quality

Measures whether the correct evidence was retrieved.

Examples:

- precision;
- recall;
- relevance score.

---

## Knowledge Freshness

Measures whether retrieved information is current.

---

## Decision Impact

Measures whether retrieved knowledge improved final outcomes.

---

## Citation Accuracy

Measures whether generated reasoning correctly references retrieved evidence.

---

# Architectural Position

The RAG component sits inside the Decision Reasoning layer.

The complete reasoning flow becomes:

```text
Decision Router
↓
RAG Retrieval
↓
Retrieved Evidence
↓
LLM Decision Engine
↓
Candidate Resolution
↓
Decider
```

RAG improves reasoning quality without becoming an authority over operational execution.

---

# Architectural Benefits

Introducing RAG provides several properties.

The platform becomes:

- knowledge-grounded;
- explainable;
- policy-aware;
- version-aware;
- continuously improvable.

Most importantly, external knowledge enhances decisions without weakening deterministic control.

---

# Looking Ahead

The next chapter introduces the LLM Decision Engine.

While RAG provides operational evidence, the LLM Decision Engine is responsible for the limited reasoning task of comparing already validated alternatives and selecting the candidate that best satisfies the operational objective.