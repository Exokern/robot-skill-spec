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

The skill has evidence of simulation testing. The manifest should link to logs, reports, video, or commits when possible.

### `lab_tested`

The skill has evidence of testing on controlled lab hardware.

### `field_tested`

The skill has evidence of use in a production-like or real field environment.

## Important Boundary

Verification level does not mean the skill is safe to run in a new workcell. Operators still need local safety review, dry runs, speed limits, guarding, and hardware-specific validation.
