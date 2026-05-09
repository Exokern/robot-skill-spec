# EXOKERN Robot Skill Spec

An open metadata format for robot skills, policies, model packs, datasets, and configuration packs.

Robot skills are hard to discover, compare, and reuse because every project describes compatibility differently. This spec defines a common structure for what a skill does, supported robots, required hardware and sensors, runtime, ROS interfaces, simulation support, hardware testing, evidence level, limitations, safety assumptions, and quickstart path.

The goal is simple: make robot skills searchable, comparable, and compatibility-aware before anyone tries to run them on real hardware.

## What This Project Is

- A metadata format for robot skills
- A JSON Schema for `robot_skill.yaml`
- A taxonomy for robots, sensors, runtimes, tasks, and verification levels
- A repeatable skill-card structure for compatibility, evidence, limitations, and quickstart review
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
Required hardware: Universal Robots UR5e controller, Configured emergency stop, Speed-limited workcell
Simulation support: no
Hardware tested: not_tested
ROS interfaces: 3
Risk: medium
Verification: owner_confirmed
Skill card completeness: 100%
Missing full-card fields: none
```

## Minimal Manifest

The schema accepts a minimum manifest for indexing. This keeps lightweight community submissions possible.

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

verification:
  level: "owner_confirmed"
  notes: "Example manifest only. Not a safety certification."
```

## Full Skill Card

A full skill card is expected for owner-confirmed listings and quickstart candidates. The validator reports completeness without rejecting minimum manifests.

```yaml
what_it_does: "Accepts a bounded UR5e joint target and prepares a conservative ROS 2 trajectory path for dry-run review before any real robot motion."

required_hardware:
  - "Universal Robots UR5e controller"
  - "Configured emergency stop"

simulation_support:
  supported: false
  environments: []
  notes: "No simulator scene is included."
  evidence: []

hardware_tested:
  status: "not_tested"
  notes: "Example metadata only; no hardware evidence is included."
  evidence: []

ros_interfaces:
  topics:
    - name: "/joint_states"
      type: "sensor_msgs/msg/JointState"
      direction: "subscribe"
      required: true
  services: []
  actions: []

inputs: []
outputs: []
artifacts: []

safety:
  real_robot_motion: true
  risk_grade: "medium"
  requires_operator_confirmation: true
  dry_run_required: true
  assumptions:
    - "Operator reviews the target and speed limits before enabling hardware."

known_limitations:
  - "No simulator scene or hardware evidence is bundled with this example."

out_of_scope_use:
  - "Contact-rich manipulation"
  - "Autonomous production motion"

quickstart:
  mode: "dry_run_only"
  path: "launch/safe_move.launch.py"
  commands: []
  notes: "Start from the launch file and keep the robot in dry-run or low-speed review mode."
```

Compatibility fields are machine-readable matching inputs. `required_hardware` is a human-readable setup checklist; repeat critical setup items there even when a gripper or sensor is already represented structurally under `compatibility`.

## Contribution Focus

The highest-value contributions are:

- Example `robot_skill.yaml` files for real robot stacks
- Taxonomy improvements for robots, grippers, sensors, runtimes, and tasks
- Compatibility rules for robot families, action spaces, frames, sensors, and runtimes
- ROS topic, service, and action interface contracts
- Verification-level language for simulation, lab, and field evidence
- Known limitations, out-of-scope use, safety assumptions, and quickstart paths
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
