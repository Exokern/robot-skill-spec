# Compatibility

Compatibility labels help users reason about whether a robot skill might fit a workcell before anyone runs code on hardware.

This project does not guarantee compatibility. It only defines metadata and reference language.

## Modes

### Compatible

Use when declared requirements match the user profile closely:

- exact robot model match
- required gripper is present
- required sensors are present
- runtime requirements overlap
- verification level is strong enough for the user's intended review stage

### Possibly Adaptable

Use when the skill may be useful but is not a direct match:

- same robot vendor, different robot model
- similar gripper family, different model
- optional sensor mismatch
- runtime requires porting

Example: a UR10e gear assembly template may be possibly adaptable to UR5e, but it is not directly compatible because embodiment, reach, payload, and action-space assumptions differ.

### Template Only

Use when the skill is useful as a design reference but should not be treated as runnable or compatible:

- unverified contact-rich manipulation
- AI-indexed metadata only
- missing required hardware details
- research policy without deployment evidence

### Incompatible

Use when a hard requirement fails:

- different robot embodiment
- missing required sensor
- missing required runtime
- missing required gripper
- action or observation spaces do not match

## Reference Rules

- Exact robot model match is a strong positive.
- Same vendor but different model is possibly adaptable, not compatible.
- Missing required sensor is a hard fail.
- Missing required runtime is a hard fail.
- Unknown fields reduce confidence.
- Contact-rich skills with weak verification should be template-only or possibly adaptable, not compatible.

## Open Questions

Contributors are invited to help define:

- ROS 2 topic and frame compatibility fields
- action-space compatibility
- policy observation-space compatibility
- robot-family adaptation rules
- gripper and tool-change semantics
