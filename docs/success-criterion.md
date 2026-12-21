# Measure task success

A 0.3 manifest may specify a `success_criterion`. The controller can signal completion while an inspection still fails. Define acceptance before collecting the results. Keep the original observations and trial identifiers separate from the manifest. The field contains data only. It grants no permission to operate hardware.

The [folding example](../examples/laundry-folding-research-policy/robot_skill.yaml) accepts a folded edge within 10 mm of its reference.

```yaml
success_criterion:
  task: inspect-fold
  controller: folding.done
  lineage:
    edge_distance: [inspection_camera]
  rules:
    - signal: edge_error
      unit: mm
      sources: [edge_distance]
      op: le
      threshold: 10
      absolute_error: 0.5
      from_ms: 200
      through_ms: 500
      max_gap_ms: 100
```

The measurement is an unsigned distance. Agree on the reference event for time zero, coordinate frame, reference edge and clock mapping in the trial protocol. At 200, 300, 400 and 500 ms, a reading of 9.5 mm with a verified error bound of 0.5 mm stays within tolerance. A reading of 9.8 mm overlaps the decision boundary. A reading of 10.6 mm lies entirely outside tolerance.

## Interpreting the rule

- Match the named task, signal, unit and sources exactly. No implicit unit conversions. `lt`, `le`, `eq`, `ge` and `gt` compare each observation with the threshold. The optional nonnegative `absolute_error` covers the closed interval around the reading in the same unit. Omission compares reported values directly. It provides no calibration guarantee.
- Require every named source to cover both endpoints of the closed window in integer milliseconds. Consecutive observations must be at most `max_gap_ms` apart. Equal endpoints describe an instant. Ignore samples outside the window. Never interpolate missing boundaries or infer continuous coverage from discrete observations.
- `lineage` maps a channel to the input channels it uses. Unlisted channels are declared raw. Reject cycles, duplicate rule signals, reversed windows and sources sharing an origin with the controller or another source in the same rule. A single device may measure several distinct quantities. Confirm the actual wiring, independence and time mapping separately.
- For each rule, opposite definitive verdicts at the same aligned instant are a conflict. Unverified timing, inadequate coverage, invalid witnesses or an error interval spanning both possible verdicts leave evidence unresolved. With sufficient evidence, a single definite violation fails the rule. All required samples must satisfy it to pass.
- A trial passes only when every rule passes. Report conflicts first, then definite failures, then unresolved trials. Retain all reasons. A controller success paired with a definite task failure is a false positive. Keep missing observations visible separately.

## Extract the contract

```sh
npm ci
npm run build
node dist/cli.js criterion examples/laundry-folding-research-policy/robot_skill.yaml > criterion.json
```

The command validates the whole manifest and checks the relationships above that JSON Schema alone cannot enforce. It writes only the criterion to standard output and exits unsuccessfully for an invalid file or absent criterion. Version 0.2 manifests still validate with their original vocabulary. For migration, change `schema_version` to `"0.3"` before adding the optional field.

Use the contract with a compatible evaluator such as [BIRCH Robot Task Verification](https://github.com/Exokern/birch/tree/main/skills/robot-task-verification). Confirm that the evaluator supports every field, including error bounds. A successful extraction establishes the declaration only. Retain the criterion, evaluator revision, input hashes and independent measurements alongside each decision.
