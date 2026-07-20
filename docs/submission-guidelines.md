# Submission Guidelines

This spec is meant to make robot skills easier to describe and review.

## Example Boundary

An **upstream-reference manifest** must link the canonical public source and should pin the reviewed commit. Describe only what the linked source supports. Keep the manifest at `manifest_validated` unless the submitting party has earned and documented a higher claim.

An **illustrative template** demonstrates schema structure without claiming that a runnable package exists. Link it to its own directory in this repository and keep implementation, simulation, and hardware claims explicitly absent.

## Minimum Manifests

The schema is intentionally light enough for indexing. A minimum manifest needs identity, summary, package, task, compatibility, and verification metadata. Use this when a maintainer or curator only has enough information to make the skill searchable.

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

When possible, link evidence in `verification.evidence`:

- logs
- videos
- reports
- papers
- datasets
- commits

Do not mark `lab_tested`, `field_tested`, or `sim_tested` without durable evidence.

The schema rejects those verification levels when `verification.evidence` is empty. It also rejects `lab_tested` and `field_tested` hardware statuses without `hardware_tested.evidence`.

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
- Is the verification level backed by evidence?
