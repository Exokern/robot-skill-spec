# Validator

Reference TypeScript CLI for validating `robot_skill.yaml`.

Build:

```bash
npm run build
```

Validate:

```bash
npm run validate -- examples/universal-robots-ros2-driver/robot_skill.yaml
```

Run the contract suite:

```bash
npm test
```

The suite requires every manifest under `examples/` to pass and every fixture under `test/fixtures/invalid/` to fail for its intended reason.

The validator checks metadata structure and schema-level evidence requirements. It does not execute robot code, install dependencies, run Docker, launch ROS, reproduce linked evidence, or verify hardware safety.
