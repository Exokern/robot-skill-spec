# Roadmap

The Robot Skill Spec is pre-1.0. The near-term goal is not to add every possible field; it is to prove that the current vocabulary works across real public robot software.

## First Tagged Release

The first release is ready when:

- the schema, examples, validator, and documentation pass CI
- at least three upstream-reference manifests cover different package types
- every positive simulation, hardware, or owner-confirmation claim has durable evidence on the correct axis
- invalid fixtures protect the core compatibility and evidence rules
- schema changes are recorded in the changelog
- the CLI package can be installed and invoked from a clean environment

Until those gates are met, use the CLI from a repository checkout.

## Next: Adoption Proof

- Test the manifest against ROS 2 drivers, perception configs, simulation tasks, model packs, and datasets.
- Add a small conformance corpus maintained by package owners or upstream contributors.
- Test the initial frame and QoS fields against real ROS 2 integration cases.
- Define compatibility semantics for control modes, action spaces, and ROS distribution support.
- Publish a versioning policy before the first breaking schema change.
- Provide a stable npm installation path after a tagged release.

## Later: Interoperability

- Export normalized skill cards for public registries.
- Add machine-readable deprecation and migration guidance.
- Explore shared conformance tests with downstream tools.
- Consider signed evidence metadata only after the basic evidence model is used in practice.

## Non-Goals

- Executing robot code
- Installing packages on a workcell
- Certifying safety
- Treating AI-generated compatibility guesses as proof
- Expanding taxonomy without a concrete public use case
