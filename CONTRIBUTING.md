# Contributing

Thanks for helping shape the EXOKERN Robot Skill Spec.

This repository is for the open metadata format, examples, taxonomy, docs, and reference validator. It is not the hosted EXOKERN registry platform.

## Ways To Contribute

- Add example `robot_skill.yaml` manifests for real robot stacks
- Improve the schema when a field is too vague or missing
- Add taxonomy entries for robots, grippers, sensors, runtimes, and tasks
- Clarify compatibility rules
- Clarify evidence axes and safety labels
- Improve validator output and error messages

## Proposing Schema Changes

Open an issue before changing the schema when the change:

- adds or removes a field
- changes the meaning of an existing field
- changes allowed taxonomy values
- affects compatibility or safety semantics

Schema proposals should include:

- the robotics use case
- a concrete `robot_skill.yaml` snippet
- why existing fields are insufficient
- any compatibility or safety implications

## Adding Examples

Examples should live under `examples/<short-name>/robot_skill.yaml`. Start the file with this line, so that editors with YAML support check it while you type:

```yaml
# yaml-language-server: $schema=https://exokern.github.io/robot-skill-spec/schema/robot_skill.schema.json
```

Choose one example boundary and state it explicitly:

- **Upstream reference:** link the canonical public repository, pin the source commit used for review, and keep metadata review, upstream simulation claims, and EXOKERN hardware evidence separate.
- **Illustrative template:** link back to its directory in this repository and do not imply that code, artifacts, simulation results, or hardware tests exist.

Never use placeholder URLs for evidence. A missing link should lower the corresponding metadata, simulation, or hardware status instead.

Before opening a pull request:

```bash
npm install
npm test
```

Run the full repository check when changing documentation-site inputs or build tooling:

```bash
npm run check
```

Do not claim a skill is lab-tested or field-tested unless the manifest points to durable evidence outside this repository.

## Developer Certificate Of Origin

This project uses the Developer Certificate of Origin (DCO), not a CLA.

By contributing to this project, you certify that you have the right to submit your contribution under the Apache-2.0 license.

Please sign off commits:

```bash
git commit -s -m "Add Franka Panda example"
```

## Out Of Scope

Please do not open pull requests for:

- marketplace features
- hosted backend code
- AI classification
- account systems
- upload pipelines
- Docker/ROS execution
- one-click installation
- robot policy execution
