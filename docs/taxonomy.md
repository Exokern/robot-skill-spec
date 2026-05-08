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
