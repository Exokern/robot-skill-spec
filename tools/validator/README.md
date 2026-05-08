# Validator

Reference TypeScript CLI for validating `robot_skill.yaml`.

Build:

```bash
npm run build
```

Validate:

```bash
robot-skill validate examples/ur5e-safe-move/robot_skill.yaml
```

The validator only checks metadata structure. It does not execute robot code, install dependencies, run Docker, launch ROS, or verify hardware safety.
