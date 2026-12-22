import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { parse } from "yaml";
import { Ajv2020 } from "ajv/dist/2020.js";
import { formatProblems, patterns, plainErrors } from "../dist/messages.js";

const schema = JSON.parse(readFileSync("schemas/robot_skill.schema.json", "utf8"));
const check = new Ajv2020({ allErrors: true, strict: true, verbose: true }).compile(schema);
const raw = readFileSync("examples/laundry-folding-research-policy/robot_skill.yaml", "utf8");

// Change a valid file and return what the validator says about it.
function review(change) {
  const manifest = parse(raw);
  const changed = change(manifest) === null ? null : manifest;
  check(changed);
  const errors = check.errors ?? [];
  return { keywords: errors.map(({ keyword }) => keyword), text: formatProblems(plainErrors(errors, changed)) };
}

function cli(text) {
  const directory = mkdtempSync(join(tmpdir(), "messages-test-"));
  try {
    const file = join(directory, "robot_skill.yaml");
    writeFileSync(file, text);
    return spawnSync(process.execPath, ["dist/cli.js", "validate", file], { encoding: "utf8" });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

function contactRich(manifest, change) {
  manifest.task.contact_rich = true;
  Object.assign(manifest.safety, { risk_grade: "contact_rich", requires_operator_confirmation: true, dry_run_required: true });
  change(manifest);
}

const log = [{ type: "log", url: "https://example.org/log" }];
const rule = (manifest) => manifest.success_criterion.rules[0];
const names = (count) => Array.from({ length: count }, (_, index) => `source_${index}`);

// The mistake, the sentence and the path. One mistake gives one message.
const mistakes = [
  // A claim without evidence
  [(m) => { m.hardware_tested = { status: "lab_tested", notes: "", evidence: [] }; },
    "hardware_tested says lab_tested, but no evidence is linked", "/hardware_tested/evidence"],
  [(m) => { m.hardware_tested = { status: "field_tested", notes: "" }; },
    "hardware_tested says field_tested, but no evidence is linked", "/hardware_tested/evidence"],
  [(m) => { m.hardware_tested = { status: "owner_reported", notes: "", evidence: null }; },
    "hardware_tested says owner_reported, but no evidence is linked", "/hardware_tested/evidence"],
  [(m) => { m.simulation_support = { supported: true, status: "reproduced", notes: "", evidence: [] }; },
    "simulation_support says reproduced, but no evidence is linked", "/simulation_support/evidence"],
  [(m) => { m.metadata_review = { level: "owner_confirmed", notes: "" }; },
    "metadata_review says owner_confirmed, but no evidence is linked", "/metadata_review/evidence"],
  // Two fields that contradict each other
  [(m) => { m.simulation_support = { supported: false, status: "reproduced", notes: "", evidence: log }; },
    "simulation_support says reproduced, but supported is false", "/simulation_support/supported"],
  [(m) => { m.simulation_support = { supported: true, status: "not_tested", notes: "" }; },
    "simulation_support says not_tested, but supported is true", "/simulation_support/status"],
  [(m) => contactRich(m, () => { delete m.quickstart; }),
    "task.contact_rich is true, but quickstart is missing", "/quickstart"],
  [(m) => contactRich(m, () => { m.known_limitations = []; }),
    "task.contact_rich is true, but known_limitations is empty", "/known_limitations"],
  [(m) => contactRich(m, () => { m.safety.risk_grade = "low"; }),
    "task.contact_rich is true, so safety.risk_grade must be contact_rich", "/safety/risk_grade"],
  [(m) => { m.schema_version = "0.2"; },
    "success_criterion needs schema_version 0.3", "/success_criterion"],
  [(m) => { m.schema_version = "0.2"; delete m.success_criterion; m.compatibility.robots = [{ vendor: "fairino", models: ["fr5"] }]; },
    "robot vendor fairino needs schema_version 0.3", "/compatibility/robots/0/vendor"],
  // A missing or unknown field
  [(m) => { delete m.package.license; }, "package.license is missing", "/package/license"],
  [(m) => { delete m.name; }, "name is missing", "/name"],
  [(m) => { m.hardware_tested.evidences = []; }, "hardware_tested.evidences is not a known field", "/hardware_tested/evidences"],
  [() => null, "the file needs fields such as schema_version and id", "/"],
  // The wrong kind of value
  [(m) => { m.schema_version = 0.3; }, "schema_version must be text in quotes", "/schema_version"],
  [(m) => { m.name = ["Fold"]; }, "name must be text", "/name"],
  [(m) => { m.task.contact_rich = "yes"; }, "task.contact_rich must be true or false", "/task/contact_rich"],
  [(m) => { m.compatibility.grippers = null; }, "compatibility.grippers must be a list ([] if there is nothing to list)", "/compatibility/grippers"],
  [(m) => { m.required_hardware = "gripper"; }, "required_hardware must be a list", "/required_hardware"],
  [(m) => { m.compatibility.robots = ["ur5e"]; }, "an entry in compatibility.robots must be a group of fields", "/compatibility/robots/0"],
  [(m) => { rule(m).from_ms = 0.5; }, "success_criterion.rules.from_ms must be a whole number", "/success_criterion/rules/0/from_ms"],
  [(m) => { rule(m).threshold = "10 mm"; }, "success_criterion.rules.threshold must be a number", "/success_criterion/rules/0/threshold"],
  [(m) => { m.hardware_tested.status = "tested"; },
    "hardware_tested.status does not allow tested (allowed: not_tested, owner_reported, lab_tested, field_tested)", "/hardware_tested/status"],
  [(m) => { m.hardware_tested.status = null; },
    "hardware_tested.status is empty (allowed: not_tested, owner_reported, lab_tested, field_tested)", "/hardware_tested/status"],
  // The wrong format
  [(m) => { m.id = "My Skill"; }, "id must look like org.example.my-skill (lowercase letters, digits, dots, hyphens, underscores)", "/id"],
  [(m) => { m.version = "1.0"; }, "version must look like 1.2.3", "/version"],
  [(m) => { m.source.url = "http://example.org"; }, "source.url must be a full https:// link", "/source/url"],
  [(m) => { m.source.commit = "main"; }, "source.commit must be a Git commit hash (7 to 40 characters)", "/source/commit"],
  [(m) => { m.artifacts = [{ type: "model", path: "fold.onnx", optional: false, sha256: "12ab" }]; },
    "artifacts.sha256 must be a SHA-256 hash (64 characters)", "/artifacts/0/sha256"],
  [(m) => { m.success_criterion.controller = " folding.done"; },
    "success_criterion.controller must be one line without spaces at the start or end", "/success_criterion/controller"],
  [(m) => { m.success_criterion.lineage = { " edge": ["camera"] }; },
    "success_criterion.lineage has a name that is empty, too long or not on one line", "/success_criterion/lineage"],
  // Too short, too long, too many
  [(m) => { m.summary = "Folds"; }, "summary is too short (at least 10 characters)", "/summary"],
  [(m) => { m.name = "x".repeat(121); }, "name is too long (at most 120 characters)", "/name"],
  [(m) => { m.required_hardware = [""]; }, "an entry in required_hardware is empty", "/required_hardware/0"],
  [(m) => { m.task.categories = []; }, "task.categories is empty (at least 1 entry)", "/task/categories"],
  [(m) => { rule(m).sources = names(65); }, "success_criterion.rules.sources has too many entries (at most 64)", "/success_criterion/rules/0/sources"],
  [(m) => { m.success_criterion.lineage = Object.fromEntries(names(257).map((name) => [name, ["raw"]])); },
    "success_criterion.lineage has too many entries (at most 256)", "/success_criterion/lineage"],
  [(m) => { m.compatibility.runtimes = ["ros2", "ros2"]; }, "compatibility.runtimes lists the same entry twice", "/compatibility/runtimes"],
  [(m) => { rule(m).max_gap_ms = 0; }, "success_criterion.rules.max_gap_ms must be at least 1", "/success_criterion/rules/0/max_gap_ms"],
  [(m) => { m.safety.max_speed_scale = 1.5; }, "safety.max_speed_scale must be at most 1", "/safety/max_speed_scale"],
  [(m) => { m.safety.max_speed_scale = 0; }, "safety.max_speed_scale must be greater than 0", "/safety/max_speed_scale"],
];

test("one mistake gives one plain sentence with the technical path below", () => {
  for (const [change, sentence, path] of mistakes) {
    assert.equal(review(change).text, `- ${sentence}\n  ${path}\n`);
  }
});

test("every kind of rule and every pattern in the schema has a sentence", () => {
  const structure = new Set(["$ref", "$defs", "properties", "additionalProperties", "items", "allOf", "then"]);
  const annotations = new Set(["$schema", "$id", "title", "description", "default"]);
  const keywords = new Set();
  const found = [];
  (function walk(node, path) {
    if (node === false) keywords.add("false schema");
    if (node === null || typeof node !== "object") return;
    for (const [key, value] of Object.entries(node)) {
      const next = `${path}/${key}`;
      if (key === "properties" || key === "$defs") {
        for (const [name, child] of Object.entries(value)) walk(child, `${next}/${name}`);
      } else if (key === "allOf") {
        value.forEach((child, index) => walk(child, `${next}/${index}`));
      } else {
        if (key === "additionalProperties" && value === false) keywords.add(key);
        else if (["items", "then", "additionalProperties"].includes(key)) walk(value, next);
        else if (!structure.has(key) && !annotations.has(key)) keywords.add(key);
        if (key === "pattern") found.push(next);
      }
    }
  })(schema, "#");
  assert.deepEqual(Object.keys(patterns).sort(), found.sort());
  const covered = new Set(mistakes.flatMap(([change]) => review(change).keywords));
  assert.deepEqual([...keywords].filter((keyword) => !covered.has(keyword)), []);
});

test("several mistakes are all listed, without the wording of the schema library", () => {
  const { text } = review((m) => {
    m.simulation_support = { supported: false, status: "reproduced", notes: "" };
    m.task.contact_rich = true;
    m.compatibility.runtimes = ["ros1"];
    delete m.version;
  });
  for (const part of ["but no evidence is linked", "but supported is false", "so safety.risk_grade must be", "does not allow ros1", "version is missing"]) {
    assert.ok(text.includes(part), part);
  }
  assert.doesNotMatch(text, /must NOT|must match|must have|allowed values|"then"/);
});

test("links, free text and control characters stay out of the output", () => {
  for (const change of [
    (m) => { m.source.url = "http://user:private-marker@example.org"; },
    (m) => { m.hardware_tested.status = "https://example.org/private-marker"; },
    (m) => { m.summary = ["private-marker"]; },
    (m) => { m["private-marker\u001b[31m\n::error::"] = 1; },
    (m) => { m.success_criterion.lineage = { "a\u001b[31m\nb": [] }; },
  ]) {
    const { text } = review(change);
    assert.match(text, /^- .+\n {2}\/.*\n/);
    assert.doesNotMatch(text, /private-marker|\u001b|\n::/);
  }
});

test("a YAML mistake names the line and an unreadable file says so", () => {
  const line = raw.split("\n").findIndex((text) => text.startsWith("name:")) + 1;
  for (const [text, sentence] of [
    [raw.replace("\nname:", "\nid: again\nname:"), "the same key appears twice"],
    [raw.replace("\nname:", "\n\tname:"), "a tab is used for indentation, YAML needs spaces"],
    [raw.replace(/\nname: .*/, "\nname: \"Fold"), "the YAML cannot be read, check indentation, quotes and brackets"],
  ]) {
    const { status, stderr } = cli(text);
    assert.equal(status, 1);
    assert.ok(stderr.startsWith(`Invalid robot_skill.yaml\n- ${sentence}\n  line `), stderr);
    if (!sentence.startsWith("the YAML")) assert.ok(stderr.endsWith(`  line ${line}\n`), stderr);
  }
  const missing = spawnSync(process.execPath, ["dist/cli.js", "validate", "missing.yaml"], { encoding: "utf8" });
  assert.equal(missing.status, 1);
  assert.equal(missing.stderr, "Could not open the file. Check the path.\n");
});
