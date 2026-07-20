# Submission Guidelines

This spec is meant to make robot skills easier to describe and review.

## Example Boundary

An **upstream-reference manifest** must link the canonical public source and should pin the reviewed commit. Describe only what the linked source supports. Keep `metadata_review.level` at `manifest_validated` unless a durable owner-confirmation link exists.

An **illustrative template** demonstrates schema structure without claiming that a runnable package exists. Link it to its own directory in this repository and keep implementation, simulation, and hardware claims explicitly absent.

## Minimum Manifests

The schema is intentionally light enough for indexing. A minimum manifest needs identity, summary, package, task, compatibility, and metadata-review fields. Use this when a maintainer or curator only has enough information to make the skill searchable.

## Good Submissions

A full skill-card manifest:

- explains what the skill does in `what_it_does`
- names the exact robot model when known
- lists non-robot hardware in `required_hardware`
- distinguishes required and optional sensors
- declares ROS topics, services, and actions when the package exposes them
- distinguishes simulation-only evidence from real hardware evidence
- identifies model, config, launch, and dataset artifacts
- marks contact-rich and real-robot-motion packages conservatively
- names known limitations, out-of-scope use, `safety.assumptions`, and a quickstart path
- avoids broad compatibility claims

Full skill-card completeness should gate owner-confirmed and quickstart-candidate treatment. Missing full-card fields should not block indexing by itself.

## Evidence

Place evidence on the axis it supports: `metadata_review.evidence`, `simulation_support.evidence`, or `hardware_tested.evidence`.

- logs
- videos
- reports
- papers
- datasets
- commits

Do not mark `source_reported`, `reproduced`, `owner_reported`, `lab_tested`, `field_tested`, or `owner_confirmed` without durable evidence.

The schema rejects positive evidence statuses when the corresponding evidence array is empty. A source commit can identify reviewed code without proving execution.

## Unknowns

If a field is unknown, prefer omitting optional details or using `unknown` where allowed. Do not guess robot models, grippers, sensors, or runtimes.

## Review Questions

Before submitting, ask:

- Would someone know which robot this targets?
- Would someone know which hardware, sensors, runtimes, and ROS interfaces are required?
- Is it clear whether this is runnable, a template, or just a dataset/config?
- Is simulation support separate from hardware-tested evidence?
- Are limitations and out-of-scope uses explicit?
- Is the risk grade conservative?
- Does each metadata, simulation, or hardware claim have evidence on the correct axis?
