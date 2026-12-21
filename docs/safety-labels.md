# Safety Labels

Safety fields make risk visible. They do not certify that a skill is safe.

## Risk Grades

### `low`

Metadata, datasets, perception-only configs, tutorials, or non-motion utilities.

### `medium`

Motion or control-related packages that can affect robot behavior but are not inherently contact-rich.

### `high`

Real robot motion, manipulation, or tooling where incorrect use can damage hardware or create operator risk.

### `contact_rich`

Skills involving insertion, forceful contact, compliant manipulation, assembly, or other tasks where contact dynamics are central.

## Real Robot Motion

Set `safety.real_robot_motion: true` if the package can move real hardware directly or indirectly.

## Operator Confirmation

Set `safety.requires_operator_confirmation: true` when human review or approval is required before use.

## Dry Run

Set `safety.dry_run_required: true` when a simulator, low-speed test, or no-actuation mode should be required before any real-world use.

Schemas `0.2` and `0.3` enforce conservative minimums for `task.contact_rich: true`: `risk_grade: contact_rich`, operator confirmation, a dry run, known limitations, out-of-scope uses, and a bounded quickstart are required. These are documentation guardrails, not proof that the task is safe.

## Safety Language To Avoid

Do not write:

- safe for all UR robots
- field proven without evidence
- certified safe
- one-click install and run
- compatible because AI detected it

Prefer:

- metadata only
- owner confirmed
- sim tested with linked evidence
- requires local safety review
- template only
