# Manifest Anatomy

A useful `robot_skill.yaml` should let a reviewer move from intended work to explicit limits without reconstructing the package from scratch.

## 1. Task

Start with the behavior, not the implementation stack.

- `name` and `summary` identify the package in search results.
- `what_it_does` describes the intended behavior and expected output in plain language.
- `task.categories` provides normalized filters.
- `task.contact_rich` marks work where contact dynamics are central.
- `inputs` and `outputs` describe the behavioral contract.

A task statement should be narrow enough that an engineer can tell whether the package is relevant before reading its source.

## 2. Conditions

Compatibility is a set of review inputs, not a promise.

- `compatibility.robots` names exact vendors and models when known.
- `compatibility.grippers` and `compatibility.sensors` separate required from optional equipment.
- `compatibility.runtimes` lists software the package actually needs. Describe optional integrations in notes or limitations.
- `required_hardware` is the human-readable workcell checklist.
- `simulation_support` separates a documented simulation path from a reproduced result.

Do not list every robot or framework mentioned by a source repository. List only what the manifest itself can support with documentation or evidence.

## 3. Action

The action section makes integration surfaces visible.

- `ros_interfaces` records topics, services, and actions.
- `artifacts` records models, configurations, launch files, calibrations, and datasets.
- `quickstart` points to the safest useful starting location.

Quickstart modes intentionally stop short of one-click execution:

- `documentation_only`
- `simulation_only`
- `dry_run_only`
- `hardware_review_required`

Commands should be omitted when copying them without local context could imply unsafe or unsupported execution.

## 4. Check

Use an optional [success criterion](success-criterion.md) in 0.3 to declare what must be measured, in which unit and at which times. Keep the observations and the decision separately.

The check section separates a valid manifest from proven behavior across three independent axes.

- `metadata_review` records who or what reviewed the manifest description.
- `simulation_support` records whether simulation is documented, source-reported, or reproduced.
- `hardware_tested` records whether real-hardware evidence is absent, owner-reported, lab-tested, or field-tested.

`manifest_validated` proves only that the YAML matches the schema. Positive simulation and hardware claims require their own durable evidence links.

An upstream repository can have extensive tests while an EXOKERN reference manifest remains `manifest_validated`. That is deliberate: source-project evidence and manifest-review evidence are not the same thing.

## 5. Stop

The stop section should tell a reviewer what not to infer.

- `safety` records whether real motion is possible, the conservative risk grade, operator confirmation, dry-run expectations, and assumptions.
- `known_limitations` records the boundaries already visible from the source.
- `out_of_scope_use` names uses the manifest does not support.

These fields do not certify safety. They create explicit investigation points for a local workcell review.

## Reference And Template Examples

This repository uses two example types:

- **Upstream reference:** metadata derived from a named public source and pinned source commit. It still carries only the metadata-review and evidence statuses actually supported by links.
- **Illustrative template:** a schema demonstration hosted in this repository. It must not claim that an implementation, simulation, or hardware result exists.

Both kinds are useful when they state their boundary clearly.
