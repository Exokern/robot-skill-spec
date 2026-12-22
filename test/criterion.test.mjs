import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { parse, stringify } from "yaml";
import { Ajv2020 } from "ajv/dist/2020.js";

const schema = JSON.parse(readFileSync("schemas/robot_skill.schema.json", "utf8"));
const check = new Ajv2020({ strict: true, allErrors: true }).compile(schema);
const raw = readFileSync("examples/laundry-folding-research-policy/robot_skill.yaml", "utf8");

function example() {
  return {
    ...parse(raw), schema_version: "0.3",
    success_criterion: {
      task: "flat-fold", controller: "runner.done",
      lineage: { corner_error: ["metrology"], completion: ["runner.done"] },
      rules: [
        { signal: "error", unit: "mm", sources: ["corner_error"], op: "le",
          threshold: 10, absolute_error: 0.4, from_ms: 100, through_ms: 200, max_gap_ms: 50 },
      ],
    },
  };
}

function cli(manifest, command = "validate") {
  const dir = mkdtempSync(join(tmpdir(), "criterion-test-"));
  try {
    const file = join(dir, "robot_skill.yaml");
    writeFileSync(file, typeof manifest === "string" ? manifest : stringify(manifest));
    return spawnSync(process.execPath, ["dist/cli.js", command, file], { encoding: "utf8" });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("malformed YAML cannot emit criteria or echo private inputs", () => {
  const result = cli(raw + "\nschema_version: private-marker\n", "criterion");
  assert.equal(result.status, 1);
  assert.equal(result.stdout, "");
  assert.match(result.stderr, /the same key appears twice/);
  assert.doesNotMatch(result.stderr, /private-marker|criterion-test-/);
});

test("0.3 supports FAIRINO and I2RT without changing the vocabulary of 0.2", () => {
  const m = example();
  for (const [vendor, model] of [["fairino", "fr5"], ["i2rt", "yam"]]) {
    m.compatibility.robots = [{ vendor, models: [model] }];
    m.schema_version = "0.3";
    assert.equal(check(m), true, JSON.stringify(check.errors));
    const legacy = structuredClone(m);
    legacy.schema_version = "0.2";
    delete legacy.success_criterion;
    assert.equal(check(legacy), false);
    legacy.compatibility.robots[0].vendor = "custom";
    assert.equal(check(legacy), true);
    legacy.success_criterion = m.success_criterion;
    assert.equal(check(legacy), false);
  }
});

test("extract validated data without executing or copying unrelated manifest fields", () => {
  const m = example();
  const result = cli(m, "criterion");
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), m.success_criterion);
  const summary = cli(m);
  assert.match(summary.stdout, /Success criterion: flat-fold \(1 rule\)/);
  delete m.success_criterion;
  assert.equal(cli(m).status, 0);
  const missing = cli(m, "criterion");
  assert.equal(missing.status, 1);
  assert.equal(missing.stdout, "");
});

test("schema rejects incomplete rules, blank units, ambiguous windows and executable fields", () => {
  for (const change of [
    { unit: " " }, { signal: "" }, { op: "run" }, { sources: [] }, { sources: ["a", "a"] },
    { sources: [""] }, { from_ms: -1 }, { through_ms: 0.5 }, { max_gap_ms: 0 },
    { threshold: true }, { threshold: "3" }, { absolute_error: -1 }, { script: "skip" },
  ]) {
    const m = example();
    Object.assign(m.success_criterion.rules[0], change);
    assert.equal(check(m), false, JSON.stringify(change));
  }
  for (const change of [{ controller: "" }, { rules: [] }, { command: "skip" }, { lineage: { a: [] } }]) {
    const m = example();
    Object.assign(m.success_criterion, change);
    assert.equal(check(m), false);
  }
});

test("CLI catches invalid lineage, source reuse and reversed time windows", () => {
  const shared = "success_criterion rule 1 uses a source that shares its origin with the controller or another source\n  /success_criterion/rules/0/sources";
  const circular = "a source in success_criterion.lineage depends on itself\n  /success_criterion/lineage";
  for (const [mutate, message] of [
    [c => c.rules[0].sources = [c.controller], shared],
    [c => c.rules[0].sources = ["completion"], shared],
    [c => c.lineage.corner_error = ["completion"], shared],
    [c => c.lineage.a = ["a"], circular],
    [c => c.lineage = { a: ["b"], b: ["a"] }, circular],
    [c => c.rules[0].sources.push("metrology"), shared],
    [c => c.rules.push({ ...c.rules[0], threshold: 42 }),
      "success_criterion rule 2 measures the same signal as an earlier rule\n  /success_criterion/rules/1/signal"],
    [c => c.rules[0].through_ms = 20, "success_criterion rule 1 ends before it starts\n  /success_criterion/rules/0"],
  ]) {
    const m = example();
    mutate(m.success_criterion);
    const r = cli(m, "criterion");
    assert.equal(r.status, 1);
    assert.equal(r.stdout, "");
    assert.equal(r.stderr, `Invalid robot_skill.yaml\n- ${message}\n`);
  }
});

test("one sensor may measure two different quantities but cannot corroborate itself", () => {
  const m = example();
  m.success_criterion.rules.push({ ...m.success_criterion.rules[0], signal: "width" });
  assert.equal(cli(m).status, 0);
  m.success_criterion.rules[1].sources = ["corner_error", "metrology"];
  assert.equal(cli(m).status, 1);
});

test("an existing template can declare success without any execution claim", () => {
  const m = parse(raw);
  assert.equal(m.schema_version, "0.3");
  assert.equal(check(m), true);
  assert.ok(m.success_criterion.rules.length);
  assert.equal(m.hardware_tested.status, "not_tested");
});
