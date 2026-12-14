# Evidence Axes

The manifest records three independent claim types. They are not a single maturity ladder, and none is a safety certification.

## 1. Metadata Review

`metadata_review.level` describes review of the manifest description, not execution of the software.

- `unverified`: no structured review has happened.
- `ai_indexed`: a tool or parser suggested the metadata; no owner or maintainer confirmed it.
- `manifest_validated`: the YAML validates against the schema. This proves structure only.
- `owner_confirmed`: the package owner confirmed that the manifest describes the intended package. A durable confirmation link is required.

Owner confirmation does not prove simulation performance, hardware behavior, compatibility, or safety.

## 2. Simulation Evidence

`simulation_support.supported` states whether a documented simulation path exists. `simulation_support.status` states what evidence was reviewed.

- `not_tested`: no simulation result is claimed. Use this even when the package could theoretically be simulated.
- `source_reported`: the upstream source documents a simulation path or result. A durable source link is required; EXOKERN reproduction is not implied.
- `reproduced`: the declared simulation path was independently run and linked with durable evidence.

`source_reported` and `reproduced` require `supported: true` and at least one evidence link.

## 3. Hardware Evidence

`hardware_tested.status` describes linked real-hardware evidence.

- `not_tested`: no real-hardware result is claimed.
- `owner_reported`: the package owner reports a hardware result and the manifest links that evidence.
- `lab_tested`: controlled lab-hardware evidence is linked.
- `field_tested`: production-like or field evidence is linked.

Every status above `not_tested` requires durable evidence. A field result on one workcell still does not guarantee compatibility on another.

## Evidence Links

Evidence may be a log, video, paper, report, dataset, commit, or other durable HTTPS resource. A source commit can prove which code was reviewed; by itself it does not prove that the code ran successfully.

The offline validator checks HTTPS syntax and requires a host. It never opens a link. Reviewers should open each source, confirm that the result applies to the stated revision and setup, and record who reproduced it. Field coverage measures completeness only.

When evidence is ambiguous, choose the weaker status and explain the gap in `notes`.

## Safety Boundary

Operators still need local compatibility review, dry runs, speed and force limits, guarding, stop behavior, and hardware-specific validation. Quickstart metadata should use `documentation_only`, `simulation_only`, `dry_run_only`, or `hardware_review_required` so copied commands do not imply safe execution.
