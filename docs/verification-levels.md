# Verification Levels

Verification levels describe what kind of evidence exists for a skill. They are not safety certifications.

## Levels

### `unverified`

No structured review has happened.

### `ai_indexed`

Metadata was suggested by a tool or parser. It has not been confirmed by the owner or a reviewer.

### `manifest_validated`

The `robot_skill.yaml` manifest validates against the schema. This only proves metadata structure, not functional correctness.

### `owner_confirmed`

The skill owner confirmed that the metadata describes the intended package.

### `sim_tested`

The skill has evidence of simulation testing. The manifest must link to durable logs, reports, video, or commits.

### `lab_tested`

The skill has evidence of testing on controlled lab hardware. Durable evidence is required.

### `field_tested`

The skill has evidence of use in a production-like or real field environment. Durable evidence is required.

## Important Boundary

Verification level does not mean the skill is safe to run in a new workcell. Operators still need local safety review, dry runs, speed limits, guarding, and hardware-specific validation.

`simulation_support` and `hardware_tested` make the evidence boundary explicit. A skill can support simulation without being hardware-tested, and `hardware_tested.status: not_tested` should be used whenever durable lab or field evidence is missing.

Quickstart metadata should also carry a safety mode. Use `documentation_only`, `simulation_only`, `dry_run_only`, or `hardware_review_required` so the manifest does not imply that a copied command is safe to run on real hardware.
