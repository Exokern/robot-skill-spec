# Roadmap

The Robot Skill Spec is pre-1.0. The next step is to test the vocabulary against public robot software.

## 0.3 release

Install the validator from the GitHub release tarball or build it from a checkout. Use its `criterion` output to exchange measurement plans without duplicating them across downstream tools. Version 0.2 remains readable.

## Adoption tests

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
