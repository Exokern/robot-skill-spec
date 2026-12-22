import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { parse, stringify } from "yaml";
import { Ajv2020 } from "ajv/dist/2020.js";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const check = new Ajv2020({ strict: true }).compile(JSON.parse(read("schemas/robot_skill.schema.json")));
const example = (name) => parse(read("examples/" + name + "/robot_skill.yaml"));

function validate(manifest) {
  const directory = mkdtempSync(join(tmpdir(), "skill-review-"));
  try {
    const file = join(directory, "robot_skill.yaml");
    writeFileSync(file, stringify(manifest));
    return spawnSync(process.execPath, ["dist/cli.js", "validate", file], { encoding: "utf8" });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

for (const [axis, claim] of [
  ["hardware_tested", "field_tested"],
  ["simulation_support", "reproduced"],
  ["metadata_review", "owner_confirmed"],
]) {
  test(claim + " requires an HTTPS host", () => {
    const manifest = example("universal-robots-ros2-driver");
    const field = axis === "metadata_review" ? "level" : "status";
    manifest[axis][field] = claim;
    manifest[axis].evidence = [{ type: "report", url: "https://" }];
    assert.equal(check(manifest), false);
    assert.equal(validate(manifest).status, 1);
  });
}

test("source links require an HTTPS authority without credentials", () => {
  const manifest = example("universal-robots-ros2-driver");
  for (const url of ["https://", "https:///repo", "https://?x", "https://#top", "https://a b", "https://user@host/path"]) {
    manifest.source.url = url;
    assert.equal(check(manifest), false, url);
  }
  manifest.source.url = "https://host:99999/path";
  assert.equal(validate(manifest).status, 1);
  manifest.source.url = "https://docs.ros.org:443/path?x=2#details";
  assert.equal(validate(manifest).status, 0);
});

test("missing, negative and positive simulation declarations stay distinct", () => {
  const minimal = parse(read("README.md").split("```yaml\n")[1].split("\n```")[0]);
  for (const [manifest, expected] of [
    [minimal, "unknown"],
    [example("realsense-ros2-camera"), "no"],
    [example("universal-robots-ros2-driver"), "yes"],
  ]) {
    const result = validate(manifest);
    assert.equal(result.status, 0, result.stderr);
    assert.ok(result.stdout.includes("Simulation support: " + expected + "\n"), expected);
  }
});

test("every example starts with the schema line that editors read", () => {
  const { homepage } = JSON.parse(read("package.json"));
  const line = `# yaml-language-server: $schema=${homepage}schema/robot_skill.schema.json\n`;
  const names = readdirSync(new URL("../examples/", import.meta.url));
  assert.ok(names.length);
  for (const name of names) assert.ok(read(`examples/${name}/robot_skill.yaml`).startsWith(line), name);
  assert.ok(read("README.md").split("```yaml\n")[1].startsWith(line), "README.md");
});

test("the README shows what the validator prints for a claim without evidence", () => {
  const [command, ...output] = read("README.md").split("```text\n")[1].split("```")[0].split("\n");
  assert.equal(command, "$ node dist/cli.js validate robot_skill.yaml");
  const result = spawnSync(process.execPath, ["dist/cli.js", "validate", "test/fixtures/invalid/hardware-tested-without-evidence.yaml"], { encoding: "utf8" });
  assert.equal(result.stderr, output.join("\n"));
});

test("examples distinguish essential hardware and optional planning software", () => {
  assert.deepEqual(example("universal-robots-ros2-driver").compatibility.runtimes, ["ros2"]);
  assert.equal(example("laundry-folding-research-policy").compatibility.grippers[0].required, true);
});

test("documented reference projects cover multiple package types at pinned revisions", () => {
  const references = [
    "universal-robots-ros2-driver", "realsense-ros2-camera",
    "franka-panda-example", "isaac-lab-franka-lift", "ur5e-pick-place",
  ];
  const types = new Set();
  for (const name of references) {
    assert.ok(read("README.md").includes("examples/" + name + "/robot_skill.yaml"), name);
    const manifest = example(name);
    assert.match(manifest.source.commit, /^[a-f0-9]{40}$/);
    assert.ok(manifest.metadata_review.evidence.some((item) => item.url.includes(manifest.source.commit)));
    assert.equal(manifest.hardware_tested.status, "not_tested");
    types.add(manifest.package.type);
  }
  assert.ok(types.size > 1);
});

test("a simulation with no ROS runtime is not marked as missing ROS interfaces", () => {
  const result = validate(example("isaac-lab-franka-lift"));
  assert.equal(result.status, 0, result.stderr);
  assert.doesNotMatch(result.stdout, /Missing review fields: .*ros_interfaces/);
});

test("the UR5e pick-and-place reference describes a simulated task without claiming a result", () => {
  const manifest = example("ur5e-pick-place");
  assert.deepEqual(manifest.task.categories, ["pick_place"]);
  assert.equal(manifest.task.contact_rich, true);
  assert.equal(manifest.compatibility.robots[0].vendor, "universal_robots");
  assert.deepEqual(manifest.compatibility.robots[0].models, ["ur5e"]);
  assert.equal(manifest.compatibility.grippers[0].required, true);
  assert.deepEqual(manifest.compatibility.grippers[0].models, ["2f_85"]);
  assert.deepEqual(manifest.compatibility.runtimes, ["mujoco"]);
  assert.equal(manifest.simulation_support.status, "source_reported");
  assert.equal(manifest.safety.real_robot_motion, false);
  assert.equal(manifest.quickstart.mode, "documentation_only");
  assert.ok(manifest.simulation_support.evidence.every(({ url }) => url.includes(manifest.source.commit)));
});
