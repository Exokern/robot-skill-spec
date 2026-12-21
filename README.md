<h1><a href="https://exokern.github.io/robot-skill-spec/"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="site/readme-dark.png">
  <img alt="EXOKERN Robot Skill Spec" src="site/readme-light.png" width="100%">
</picture></a></h1>

Describe a robot skill’s task, requirements and test evidence in one `robot_skill.yaml` file.

**[Explore examples ↗](https://exokern.github.io/robot-skill-spec/#manifest-explorer)** · [Schema 0.3 · public draft](schemas/robot_skill.schema.json) · [Field guide](docs/manifest-anatomy.md)

## Define what counts as success

A folding routine may finish with an edge still out of place. The [folding template](examples/laundry-folding-research-policy/robot_skill.yaml) specifies an independent edge measurement, its tolerance and the observation window. Read the [criterion format](docs/success-criterion.md) or extract it as JSON from a checkout after building the validator.

```sh
node dist/cli.js criterion examples/laundry-folding-research-policy/robot_skill.yaml
```

Version 0.3 adds `fairino` and `i2rt` to the robot vocabulary. The validator still accepts 0.2 files. A declared rule describes the test. Passing it requires separate observations. [BIRCH](https://github.com/Exokern/birch) can help design the measurement and compare recorded results with a controller report.

## Examples

[Isaac Lab](examples/isaac-lab-franka-lift/robot_skill.yaml) describes a Panda lift task. [MoveIt 2](examples/franka-panda-example/robot_skill.yaml) describes pick and place with the same robot model. Both cite upstream documentation. Neither claims a hardware test.

<details>
<summary>All seven manifests</summary>

| Reference | Scope |
| --- | --- |
| [Isaac Lab](examples/isaac-lab-franka-lift/robot_skill.yaml) | Panda lift in simulation |
| [MoveIt 2](examples/franka-panda-example/robot_skill.yaml) | Panda pick and place with mock hardware |
| [RealSense](examples/realsense-ros2-camera/robot_skill.yaml) | D435 and D455 camera interfaces |
| [robosuite](examples/ur5e-pick-place/robot_skill.yaml) | Simulated UR5e with a Robotiq 2F-85 |
| [Universal Robots](examples/universal-robots-ros2-driver/robot_skill.yaml) | UR5e driver for ROS 2 |

The [gear insertion](examples/ur10e-gear-insertion-template/robot_skill.yaml) and [laundry folding](examples/laundry-folding-research-policy/robot_skill.yaml) templates illustrate the format.

</details>

## Validate locally

Run the validator with Node.js 20 or newer. It checks the manifest without running robot software. [How to interpret evidence](docs/verification-levels.md)

<details>
<summary>Run the CLI from source</summary>

```bash
git clone https://github.com/Exokern/robot-skill-spec.git
cd robot-skill-spec
npm ci
npm test
npm run validate -- examples/ur5e-pick-place/robot_skill.yaml
```

The validator checks link syntax offline. Review the sources for [compatibility](docs/compatibility.md), [operating limits](docs/safety-labels.md) and evidence of simulation or hardware use.

</details>

<details>
<summary>Minimal manifest</summary>

```yaml
schema_version: "0.3"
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

[Download the schema](https://exokern.github.io/robot-skill-spec/schema/robot_skill.schema.json) or open [the local copy](schemas/robot_skill.schema.json).

</details>

[Contribute](CONTRIBUTING.md) · [Roadmap](ROADMAP.md) · [Changes](CHANGELOG.md) · [Checks](https://github.com/Exokern/robot-skill-spec/actions/workflows/validate.yml) · [ROS 2 drivers](https://github.com/Exokern/awesome-ros2-robot-drivers) · [Apache 2.0](LICENSE) · [Notice](NOTICE)
