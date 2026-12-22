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

A valid file prints a short summary and exits with code 0. An invalid file exits with code 1 and lists every mistake. The first line says what is wrong, the second line is the path in the file:

```text
Invalid robot_skill.yaml
- hardware_tested says lab_tested, but no evidence is linked
  /hardware_tested/evidence
```

The sentences live in [messages.ts](src/messages.ts). They may change between releases. Scripts should read the exit code. The output repeats only short names from the file, up to 40 characters. Links and longer text stay out, because they can be private and end up in CI logs.

Print the success criterion as JSON:

```bash
node dist/cli.js criterion examples/laundry-folding-research-policy/robot_skill.yaml
```

Run the contract suite:

```bash
npm test
```

The suite requires every manifest under `examples/` to pass and every fixture under `test/fixtures/invalid/` to fail for its intended reason.

The validator checks metadata structure and schema-level evidence requirements. It does not execute robot code, install dependencies, run Docker, launch ROS, reproduce linked evidence, or verify hardware safety.
