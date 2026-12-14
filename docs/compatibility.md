# Compatibility

Compatibility labels help users reason about whether a robot skill might fit a workcell before anyone runs code on hardware.

This project does not guarantee compatibility. It only defines metadata and reference language.

`compatibility` is the machine-readable matching surface: robot models, grippers, sensors, and runtimes that software can compare against a user profile. `required_hardware` is the human-readable setup checklist: fixtures, controllers, tools, safety equipment, and other practical workcell requirements. It is acceptable for a critical item to appear in both places when one representation supports matching and the other supports review.

## Modes

### Compatible

Use when declared requirements match the user profile closely:

- exact robot model match
- required hardware is present
- required gripper is present
- required sensors are present
- all required runtimes are available
- ROS topic, service, or action contracts can be satisfied
- metadata, simulation, and hardware evidence are strong enough for the user's intended review stage

### Possibly Adaptable

Use when the skill may be useful but is not a direct match:

- same robot vendor, different robot model
- similar gripper family, different model
- optional sensor mismatch
- runtime requires porting

Example: a UR10e gear assembly template may be possibly adaptable to UR5e, but it is not directly compatible because embodiment, reach, payload, and action-space assumptions differ.

Before treating a same-vendor, different-model package as adaptable, compare at least:

- degrees of freedom, joint limits, reach, payload, and repeatability
- controller generation, command mode, update rate, and supported control interfaces
- base, tool, sensor, and object frames plus required calibration procedures
- end-effector geometry, mounting, stroke, payload, and tool-center-point definition
- collision geometry, fixture clearances, guarding, speed limits, and stop behavior
- ROS 2 distribution, driver version, namespaces, interface types, and QoS requirements

Record each unresolved difference as a limitation. A vendor-family match alone is never enough for `Compatible`.

### Template Only

Use when the skill is useful as a design reference but should not be treated as runnable or compatible:

- unverified contact-rich manipulation
- AI-indexed metadata only
- missing required hardware details
- missing ROS interface details
- research policy without deployment evidence

### Incompatible

Use when a hard requirement fails:

- different robot embodiment
- missing required sensor
- missing required runtime
- missing required gripper
- missing required ROS topic, service, or action contract
- action or observation spaces do not match

## Reference Rules

- Exact robot model match is a strong positive.
- Same vendor but different model is possibly adaptable, not compatible.
- Missing required sensor is a hard fail.
- Missing required runtime is a hard fail.
- Missing required ROS interfaces should block a quickstart until mapped or adapted.
- Unknown fields reduce confidence.
- Contact-rich skills with weak evidence should be template-only or possibly adaptable, not compatible.

## Open Questions

Contributors are invited to help define:

- richer ROS 2 topic, service, action, and frame compatibility rules
- action-space compatibility
- policy observation-space compatibility
- controller interface fields
- required frame-tree and calibration fields
- robot-family adaptation rules
- gripper and tool-change semantics
