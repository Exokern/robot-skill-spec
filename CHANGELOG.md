# Changelog

All notable semantic changes to the Robot Skill Spec will be documented here.

The project has not published a tagged release yet.

## Unreleased

### Breaking

- Schema version is now `0.2`.
- `verification` is replaced by `metadata_review` so metadata review cannot be mistaken for execution proof.
- Simulation evidence now uses `simulation_support.status`: `not_tested`, `source_reported`, or `reproduced`.

### Added

- Pinned references for the MoveIt 2 Panda tutorial and the Isaac Lab Franka lift environment.
- A UR5e pick-and-place example that documents the robosuite 1.5.2 task and its simulated gripper.
- Manifest anatomy guide organized around Task, Conditions, Action, Check, and Stop.
- Upstream-reference manifests pinned to public source commits.
- Invalid fixtures for evidence, taxonomy, and URL constraints.
- GitHub Actions checks and GitHub Pages documentation build.
- First-release and adoption roadmap.
- Optional ROS 2 `frame` and structured `qos` metadata.
- Conservative sensor naming and same-vendor robot adaptation guidance.
- Schema guardrails for contact-rich manifests.

### Changed

- Source and evidence URLs require an HTTPS host. The offline CLI also checks URL parsing.
- An omitted simulation declaration now prints `unknown`. Explicit true and false retain their previous meanings.
- Review coverage only scores ROS interfaces when a ROS runtime or an interface list is declared.
- The UR5e reference lists MoveIt as optional for standalone use. The folding template requires the gripper described in its checklist.
- README positioning now leads with the review outcome instead of a broad package inventory.
- Example manifests distinguish upstream references from illustrative templates.
- Metadata review, simulation evidence, and hardware evidence are independent axes.
- Positive evidence statuses require linked evidence on the corresponding axis.
- Contact-rich manifests require explicit safety, limitation, out-of-scope, and quickstart boundaries.
- Source and evidence links must use HTTPS.
- Source objects require both `type` and `url` when present.

### Removed

- Placeholder `example.com` and `github.com/example` evidence claims.
