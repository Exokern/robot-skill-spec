# Taxonomy

The spec uses normalized lowercase values so robot skills can be filtered and compared without fuzzy text matching.

## Package Types

- `skill_pack`: executable or configurable robot skill package
- `model_pack`: model weights or policy artifacts
- `config_pack`: configuration, calibration, launch, or setup files
- `dataset`: dataset used for training, evaluation, or benchmarking
- `tutorial`: educational example or guide
- `template`: reusable scaffold that needs adaptation before use

## Task Categories

- `insertion`
- `assembly`
- `pick_place`
- `folding`
- `laundry`
- `navigation`
- `perception`
- `calibration`
- `inspection`
- `grasping`
- `teleoperation`
- `simulation`
- `dataset`
- `config`

Use multiple task categories when the skill clearly spans more than one category. Do not add speculative categories without evidence in the source repository or documentation.

## Robot Vendors

Initial normalized robot vendors:

- `universal_robots`
- `franka`
- `kuka`
- `abb`
- `fanuc`
- `unitree`
- `reachy`
- `custom`
- `unknown`

Use `custom` for lab-built systems and `unknown` only when the skill does not provide enough evidence.

## Grippers

`compatibility.grippers` should name the gripper or end effector at the most
specific level supported by the source project. Use exact model values when
grasp geometry, stroke, payload, fingertips, controller assumptions, or
calibration affect whether the skill can run safely.

Initial normalized gripper vendors:

- `robotiq`
- `franka`
- `custom`
- `unknown`

Common model values:

- `2f_85`: Robotiq 2F-85
- `2f_140`: Robotiq 2F-140
- `franka_hand`: Franka Hand
- `suction`: suction gripper or vacuum end effector, when no exact model is documented
- `soft_parallel_jaw`: custom or research soft parallel-jaw gripper
- `custom_soft_gripper`: custom soft gripper when the geometry is described but not productized
- `unknown`: gripper is required or mentioned, but the source does not identify it

Prefer exact model values such as `2f_85`, `2f_140`, or `franka_hand` when the
skill names a concrete device. Use family-level values such as `suction` or
`soft_parallel_jaw` only when the project describes compatibility at that level
or when the exact hardware is intentionally custom. Do not infer that two
grippers are interchangeable without evidence in the source repository,
benchmark, or hardware notes.

Example:

```yaml
compatibility:
  grippers:
    - vendor: "robotiq"
      models: ["2f_85"]
      required: true
      notes: "Exact gripper model is required because fingertip spacing is part of the grasp setup."
```

## Runtimes

- `ros2`
- `isaac_ros`
- `isaac_lab`
- `isaac_sim`
- `moveit`
- `mujoco`
- `pybullet`
- `docker`
- `python_sdk`
- `onnx`
- `pytorch`
- `unknown`

Runtime values should describe what the package actually needs, not every framework mentioned in a README.

## Extending The Taxonomy

Open an issue before adding normalized values. Include:

- the concrete robotics package or use case
- why existing values are insufficient
- at least one example manifest snippet
