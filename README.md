# EXOKERN Robot Skill Spec

[![Spec checks](https://github.com/Exokern/robot-skill-spec/actions/workflows/validate.yml/badge.svg)](https://github.com/Exokern/robot-skill-spec/actions/workflows/validate.yml)
[![Schema version](https://img.shields.io/badge/schema-0.1-26251e)](schemas/robot_skill.schema.json)
[![License](https://img.shields.io/badge/license-Apache--2.0-26251e)](LICENSE)

**One manifest for what a robot skill does, needs, exposes, and has actually proven.**

Robot software is usually documented for installation, not for comparison. Before reviewing or adapting a skill, an engineer still has to reconstruct its task, hardware assumptions, interfaces, evidence, and operating limits from scattered files.

`robot_skill.yaml` puts those facts in one machine-readable skill card. The spec is designed for discovery and technical review before anyone attempts to run software on a robot.

[Read the documentation](https://exokern.github.io/robot-skill-spec/) · [View the schema](schemas/robot_skill.schema.json) · [Browse examples](examples/) · [See the roadmap](ROADMAP.md)

## The Five Questions

| Review step | Manifest fields | Question answered |
| --- | --- | --- |
| **Task** | `task`, `what_it_does`, `inputs`, `outputs` | What work is this package meant to perform? |
| **Conditions** | `compatibility`, `required_hardware`, `simulation_support` | Which robot, sensor, runtime, and workcell assumptions does it need? |
| **Action** | `ros_interfaces`, `artifacts`, `quickstart` | What does it expose, consume, and produce? |
| **Check** | `verification`, `hardware_tested`, `evidence` | What has actually been validated, simulated, or tested? |
| **Stop** | `safety`, `known_limitations`, `out_of_scope_use` | Where should a reviewer stop and investigate before use? |

The manifest does not turn those answers into guarantees. It makes the claims and unknowns visible enough to review.

## A Skill Card At A Glance

The repository includes both upstream-reference manifests and clearly marked illustrative templates.

| Example | Source | Package | Robot or sensor | Verification |
| --- | --- | --- | --- | --- |
| [Universal Robots ROS 2 driver](examples/universal-robots-ros2-driver/robot_skill.yaml) | Upstream repository | `config_pack` | UR5e | `manifest_validated` |
| [RealSense ROS 2 camera](examples/realsense-ros2-camera/robot_skill.yaml) | Upstream repository | `config_pack` | D435 / D455 | `manifest_validated` |
| [UR10e gear insertion](examples/ur10e-gear-insertion-template/robot_skill.yaml) | Illustrative template | `template` | UR10e | `manifest_validated` |
| [Laundry folding policy](examples/laundry-folding-research-policy/robot_skill.yaml) | Illustrative template | `template` | Custom research platform | `ai_indexed` |

Reference manifests describe public upstream software from its documentation; they are not endorsements or EXOKERN hardware tests. Illustrative templates demonstrate schema structure and do not point to runnable packages.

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

Expected summary:

```text
Valid robot_skill.yaml
Package type: config_pack
Task categories: config, teleoperation
Robot models: universal_robots / ur5e
Hardware tested: not_tested
Risk: high
Verification: manifest_validated
```

## Minimal Manifest

The schema accepts a minimum manifest for indexing. Higher verification levels need additional evidence and a fuller skill card.

```yaml
schema_version: "0.1"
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

verification:
  level: "unverified"
  notes: "Metadata template only. No functional or hardware evidence is included."
```

See [Manifest Anatomy](docs/manifest-anatomy.md) for the full field flow and [Submission Guidelines](docs/submission-guidelines.md) for review expectations.

## Verification Is A Claim Boundary

The verification ladder separates structure from proof:

```text
unverified → ai_indexed → manifest_validated → owner_confirmed
                                              ↘ sim_tested → lab_tested → field_tested
```

`manifest_validated` only means that metadata matches the schema. `sim_tested`, `lab_tested`, and `field_tested` require durable evidence links. None of these levels is a safety certification or a compatibility guarantee for a new workcell.

Read [Verification Levels](docs/verification-levels.md), [Compatibility](docs/compatibility.md), and [Safety Labels](docs/safety-labels.md) before raising a claim.

## What This Project Is

- A JSON Schema for `robot_skill.yaml`
- A shared vocabulary for task, compatibility, interfaces, evidence, and limits
- A reference validator CLI
- Reference manifests and conservative templates
- A public starting point for interoperable robot-skill metadata

## What This Project Is Not

- A runtime or robot-code executor
- A guarantee that software will work on specific hardware
- A safety certification
- A package installer or one-click robot app store
- The hosted EXOKERN registry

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

The schema is pre-1.0 and will evolve from real manifests. See [ROADMAP.md](ROADMAP.md) for the first release gates and [CHANGELOG.md](CHANGELOG.md) for semantic changes.

## License

Apache-2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
