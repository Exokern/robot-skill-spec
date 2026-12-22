<h1><a href="https://exokern.github.io/robot-skill-spec/"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="site/readme-dark.png">
  <img alt="EXOKERN Robot Skill Spec" src="site/readme-light.png" width="100%">
</picture></a></h1>

**"Tested on hardware." Where is the evidence?** Robot Skill Spec is one YAML file that says what a robot skill does, what it needs and what was really tested. The validator rejects a hardware claim without evidence.

```text
$ node dist/cli.js validate robot_skill.yaml
Invalid robot_skill.yaml
- hardware_tested says lab_tested, but no evidence is linked
  /hardware_tested/evidence
```

## Try it

You need Node.js 20 or newer. You need no robot and no robot software.

```sh
git clone https://github.com/Exokern/robot-skill-spec.git
cd robot-skill-spec
npm ci
npm run build
node dist/cli.js validate test/fixtures/invalid/hardware-tested-without-evidence.yaml
```

You get the answer shown above. To check your own file, put its path at the end of the last line.

The validator reads the file and runs nothing. It checks that a claim has a link. It does not open the link. [What counts as evidence](docs/verification-levels.md)

## Write your own

Copy this file and change it. The first line is for your editor. VS Code with the [YAML extension](https://marketplace.visualstudio.com/items?itemName=redhat.vscode-yaml) reads it, suggests fields and values, and marks mistakes while you type.

```yaml
# yaml-language-server: $schema=https://exokern.github.io/robot-skill-spec/schema/robot_skill.schema.json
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

This is enough for a valid file. Add more fields when you know the answers.

| Question | Field |
| --- | --- |
| Which robot, gripper, sensors and software does it need? | `compatibility` |
| Which ROS 2 topics, services and actions does it use? | `ros_interfaces` |
| What counts as success? | `success_criterion` |
| Was it tested in simulation? | `simulation_support` |
| Was it tested on hardware? | `hardware_tested` |
| What are its known limits? | `known_limitations` |
| What is it not made for? | `out_of_scope_use` |

[All fields](docs/manifest-anatomy.md) · [Allowed values](docs/taxonomy.md) · [Schema 0.3, public draft](schemas/robot_skill.schema.json)

## Say what counts as success

A folding routine can finish while an edge is still out of place. The [folding template](examples/laundry-folding-research-policy/robot_skill.yaml) names a separate measurement, its limit and the time window. This command prints the rule as JSON:

```sh
node dist/cli.js criterion examples/laundry-folding-research-policy/robot_skill.yaml
```

The rule describes the test. It does not say that the test was passed. [How to write a rule](docs/success-criterion.md)

## Who uses it

[BIRCH](https://github.com/Exokern/birch) gives coding agents a robotics engineer. Its [task store](https://github.com/Exokern/birch/tree/main/store) describes mobile docking, keyed insertion and part transfer in this format.

## Examples

Five files describe public projects, two are templates. None of them claims a hardware test. [Browse them on the website](https://exokern.github.io/robot-skill-spec/#manifest-explorer)

| File | What it describes |
| --- | --- |
| [Universal Robots](examples/universal-robots-ros2-driver/robot_skill.yaml) | UR5e driver for ROS 2 |
| [RealSense](examples/realsense-ros2-camera/robot_skill.yaml) | D435 and D455 cameras in ROS 2 |
| [MoveIt 2](examples/franka-panda-example/robot_skill.yaml) | Panda pick and place with mock hardware |
| [Isaac Lab](examples/isaac-lab-franka-lift/robot_skill.yaml) | Panda lift in simulation |
| [robosuite](examples/ur5e-pick-place/robot_skill.yaml) | UR5e with a Robotiq 2F-85 in simulation |
| [Gear insertion](examples/ur10e-gear-insertion-template/robot_skill.yaml) | Template for a UR10e |
| [Laundry folding](examples/laundry-folding-research-policy/robot_skill.yaml) | Template with a success criterion |

[Contribute](CONTRIBUTING.md) · [Roadmap](ROADMAP.md) · [Changes](CHANGELOG.md) · [Checks](https://github.com/Exokern/robot-skill-spec/actions/workflows/validate.yml) · [Apache-2.0](LICENSE) · [Notice](NOTICE) · Also by EXOKERN: [BIRCH](https://github.com/Exokern/birch), [ROS 2 Robot Drivers](https://github.com/Exokern/awesome-ros2-robot-drivers)
