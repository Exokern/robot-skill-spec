# EXOKERN Robot Skill Spec

An open metadata format for robot skills, policies, model packs, datasets, and configuration packs.

Robot skills are hard to discover, compare, and reuse because every project describes compatibility differently. This spec defines a common structure for task type, robot model, gripper, sensor setup, runtime, artifacts, safety constraints, and verification level.

The goal is simple: make robot skills searchable, comparable, and compatibility-aware before anyone tries to run them on real hardware.

## What This Project Is

- A metadata format for robot skills
- A JSON Schema for `robot_skill.yaml`
- A taxonomy for robots, sensors, runtimes, tasks, and verification levels
- A reference validator CLI
- A starting point for community discussion

## What This Project Is Not

- It does not execute robot code
- It does not guarantee hardware compatibility
- It does not certify safety
- It is not a one-click robot app store
- It is not the EXOKERN hosted registry platform

## Repository Layout

```text
robot-skill-spec/
├── schemas/
│   └── robot_skill.schema.json
├── examples/
│   ├── ur5e-safe-move/
│   ├── ur10e-gear-insertion-template/
│   ├── realsense-object-pose-config/
│   └── laundry-folding-research-policy/
├── docs/
│   ├── taxonomy.md
│   ├── compatibility.md
│   ├── verification-levels.md
│   ├── safety-labels.md
│   └── submission-guidelines.md
└── tools/
    └── validator/
```

## Quick Start

Install dependencies and build the reference validator:

```bash
npm install
npm run build
```

Validate an example manifest:

```bash
npm run validate -- examples/ur5e-safe-move/robot_skill.yaml
```

Expected output:

```text
Valid robot_skill.yaml
Package type: skill_pack
Task categories: teleoperation
Robot models: universal_robots / ur5e
Risk: medium
Verification: owner_confirmed
```

## Minimal Manifest

```yaml
schema_version: "0.1"
id: "org.example.ur5e.safe-move"
name: "UR5e Safe Move Skill"
summary: "Conservative ROS 2 motion template for UR5e dry-run joint moves."
version: "0.1.0"

package:
  type: "skill_pack"
  license: "Apache-2.0"

task:
  categories: ["teleoperation"]
  contact_rich: false

compatibility:
  robots:
    - vendor: "universal_robots"
      models: ["ur5e"]
      required_dof: 6
  grippers: []
  sensors: []
  runtimes: ["ros2"]

inputs: []
outputs: []
artifacts: []

safety:
  real_robot_motion: true
  risk_grade: "medium"
  requires_operator_confirmation: true
  dry_run_required: true

verification:
  level: "owner_confirmed"
  notes: "Example manifest only. Not a safety certification."
```

## Contribution Focus

The highest-value contributions are:

- Example `robot_skill.yaml` files for real robot stacks
- Taxonomy improvements for robots, grippers, sensors, runtimes, and tasks
- Compatibility rules for robot families, action spaces, frames, sensors, and runtimes
- Verification-level language for simulation, lab, and field evidence
- Safety labels for contact-rich and real-robot-motion skills

Out of scope:

- Marketplace features
- Hosted backend code
- AI metadata extraction
- User accounts
- Upload pipelines
- Robot execution or installation

## License

Apache-2.0. See [LICENSE](./LICENSE).
