# EXOKERN Robot Skill Spec

[![Spec checks](https://github.com/Exokern/robot-skill-spec/actions/workflows/validate.yml/badge.svg)](https://github.com/Exokern/robot-skill-spec/actions/workflows/validate.yml)
[![Schema version](https://img.shields.io/badge/schema-0.2-26251e)](schemas/robot_skill.schema.json)
[![Status](https://img.shields.io/badge/status-public_draft-f54e00)](ROADMAP.md)
[![License](https://img.shields.io/badge/license-Apache--2.0-26251e)](LICENSE)

**One manifest for what a robot skill does, needs, exposes, and has actually proven.**

Robot software is usually documented for installation, not for comparison. Before reviewing or adapting a skill, an engineer still has to reconstruct its task, hardware assumptions, interfaces, evidence, and operating limits from scattered files.

`robot_skill.yaml` puts those facts in one machine-readable skill card. The public draft is designed for discovery and technical review before anyone attempts to run software on a robot.

[Read the documentation](https://exokern.github.io/robot-skill-spec/) · [View the schema](schemas/robot_skill.schema.json) · [Browse examples](examples/) · [See the roadmap](ROADMAP.md)

## The Five Questions

| Review step | Manifest fields | Question answered |
| --- | --- | --- |
| **Task** | `task`, `what_it_does`, `inputs`, `outputs` | What work is this package meant to perform? |
| **Conditions** | `compatibility`, `required_hardware`, `simulation_support` | Which robot, sensor, runtime, and workcell assumptions does it need? |
| **Action** | `ros_interfaces`, `artifacts`, `quickstart` | What does it expose, consume, and produce? |
| **Check** | `metadata_review`, `simulation_support`, `hardware_tested` | Which metadata, simulation, and hardware claims have evidence? |
| **Stop** | `safety`, `known_limitations`, `out_of_scope_use` | Where should a reviewer stop and investigate before use? |

The manifest does not turn those answers into guarantees. It makes the claims and unknowns visible enough to review.

## A Skill Card At A Glance

The repository includes both upstream-reference manifests and clearly marked illustrative templates.

| Example | Source | Package | Robot or sensor | Metadata review |
| --- | --- | --- | --- | --- |
| [Universal Robots ROS 2 driver](examples/universal-robots-ros2-driver/robot_skill.yaml) | Upstream repository | `config_pack` | UR5e | `manifest_validated` |
| [RealSense ROS 2 camera](examples/realsense-ros2-camera/robot_skill.yaml) | Upstream repository | `config_pack` | D435 / D455 | `manifest_validated` |
| [MoveIt 2 pick and place](examples/franka-panda-example/robot_skill.yaml) | Upstream repository | `tutorial` | Panda mock hardware | `manifest_validated` |
| [Isaac Lab lift task](examples/isaac-lab-franka-lift/robot_skill.yaml) | Upstream repository | `skill_pack` | Simulated Panda | `manifest_validated` |
| [robosuite pick and place](examples/ur5e-pick-place/robot_skill.yaml) | Upstream repository | `skill_pack` | Simulated UR5e and Robotiq 2F-85 | `manifest_validated` |
| [UR10e gear insertion](examples/ur10e-gear-insertion-template/robot_skill.yaml) | Illustrative template | `template` | UR10e | `manifest_validated` |
| [Laundry folding policy](examples/laundry-folding-research-policy/robot_skill.yaml) | Illustrative template | `template` | Custom research platform | `ai_indexed` |

Reference manifests describe public upstream software from its documentation; they are not endorsements or EXOKERN hardware tests. Illustrative templates demonstrate schema structure and do not point to runnable packages.

Try comparing the two Panda examples. The [MoveIt tutorial](https://exokern.github.io/robot-skill-spec/?example=franka-panda-example#manifest-explorer) plans a grasp with a known object pose. The [Isaac Lab task](https://exokern.github.io/robot-skill-spec/?example=isaac-lab-franka-lift#manifest-explorer) defines a training environment. Both document simulation paths. Neither example claims a reproduced result or hardware test.

The [UR5e simulation example](https://exokern.github.io/robot-skill-spec/?example=ur5e-pick-place#manifest-explorer) describes a MuJoCo task. The UR5e driver reference describes a ROS 2 interface. Sharing a robot model does not establish that a policy can move between them.

## Quick Start

The reference CLI is currently distributed from this repository. A registry package will only be documented after the first tagged release.

```bash
git clone https://github.com/Exokern/robot-skill-spec.git
cd robot-skill-spec
npm ci
npm test
```

Validate one manifest:

```bash
npm run validate -- examples/universal-robots-ros2-driver/robot_skill.yaml
```

Selected lines from the summary

```text
Valid robot_skill.yaml
Package type: config_pack
Task categories: config, teleoperation
Robot models: universal_robots / ur5e
Simulation evidence: source_reported
Hardware evidence: not_tested
Risk: high
Metadata review: manifest_validated
```

## Minimal Manifest

The schema accepts a minimum manifest for indexing. Evidence claims and contact-rich tasks require additional fields.

```yaml
schema_version: "0.2"
id: "org.example.ur5e.safe-move"
name: "UR5e Safe Move Template"
summary: "Metadata template for a bounded UR5e joint-space motion review."
version: "0.1.0"

package:
  type: "template"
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

metadata_review:
  level: "unverified"
  notes: "Metadata template only. No functional or hardware evidence is included."
```

See [Manifest Anatomy](docs/manifest-anatomy.md) for the full field flow and [Submission Guidelines](docs/submission-guidelines.md) for review expectations.

## Evidence Uses Independent Axes

The draft deliberately does not collapse unlike claims into one maturity score:

| Axis | Values | What it means |
| --- | --- | --- |
| Metadata review | `unverified`, `ai_indexed`, `manifest_validated`, `owner_confirmed` | Who or what reviewed the manifest description |
| Simulation evidence | `not_tested`, `source_reported`, `reproduced` | Whether a simulation path is merely documented or independently reproduced |
| Hardware evidence | `not_tested`, `owner_reported`, `lab_tested`, `field_tested` | What real-hardware evidence is linked |

`manifest_validated` only means that metadata matches the schema. It is not a simulation or hardware result. Positive evidence claims require durable HTTPS links. The offline CLI checks their syntax. Reviewers still need to verify the sources and assess the target workcell.

Read [Evidence Axes](docs/verification-levels.md), [Compatibility](docs/compatibility.md), and [Safety Labels](docs/safety-labels.md) before raising a claim.

## What This Project Is

- A JSON Schema for `robot_skill.yaml`
- A shared vocabulary for task, compatibility, interfaces, evidence, and limits
- A reference validator CLI
- Reference manifests and conservative templates
- A public draft for interoperable robot-skill metadata

## What This Project Is Not

- A runtime or robot-code executor
- A guarantee that software will work on specific hardware
- A safety certification
- A package installer or one-click robot app store
- The hosted EXOKERN registry

## Schema Address

[Download the current schema](https://exokern.github.io/robot-skill-spec/schema/robot_skill.schema.json) or load `schemas/robot_skill.schema.json` locally. The draft retains its original `$id` for existing references. Use the download URL when fetching the schema.

## Repository Layout

```text
robot-skill-spec/
├── schemas/                 # Canonical JSON Schema
├── examples/                # Upstream references and illustrative templates
├── docs/                    # Semantics and contribution guidance
├── test/fixtures/invalid/   # Contract and claim-boundary tests
├── tools/validator/         # Reference CLI
└── site/                    # Source for the GitHub Pages documentation
```

## Contributing

The most useful contributions are real-source manifests, missing compatibility semantics, and evidence-backed taxonomy changes. Start with [CONTRIBUTING.md](CONTRIBUTING.md) and open an issue before changing schema meaning.

Please do not submit broad compatibility or test claims without a durable public source. Unknown is better than guessed.

## Project Status

The schema is a pre-release public draft and will evolve from real manifests. Version `0.2` is not a claim of ecosystem adoption or runtime interoperability. See [ROADMAP.md](ROADMAP.md) for the first release gates and [CHANGELOG.md](CHANGELOG.md) for semantic changes.

## License

Apache-2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
