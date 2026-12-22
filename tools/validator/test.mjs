import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { parse } from "yaml";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const cli = join(root, "dist/cli.js");

function manifestFiles(directory) {
  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(directory, entry.name, "robot_skill.yaml"))
    .filter((file) => existsSync(file));
}

function runValidator(file) {
  return spawnSync(process.execPath, [cli, "validate", file], {
    cwd: root,
    encoding: "utf8",
  });
}

const validFiles = manifestFiles(join(root, "examples"));
const invalidCases = [
  ["sim-tested-without-evidence.yaml", "simulation_support says reproduced, but no evidence is linked"],
  ["hardware-tested-without-evidence.yaml", "hardware_tested says lab_tested, but no evidence is linked"],
  ["unsupported-runtime.yaml", "compatibility.runtimes does not allow ros1"],
  ["insecure-source-url.yaml", "source.url must be a full https:// link"],
  ["contact-rich-without-safety.yaml", "task.contact_rich is true, but safety is missing"],
];

let failures = 0;

for (const file of validFiles) {
  const result = runValidator(file);
  if (result.status !== 0) {
    failures += 1;
    process.stderr.write(`Expected valid: ${file}\n${result.stdout}${result.stderr}\n`);
  }
}

for (const [name, expectedText] of invalidCases) {
  const file = join(root, "test/fixtures/invalid", name);
  parse(readFileSync(file, "utf8")); // Negative schema fixtures must be valid YAML.
  const result = runValidator(file);
  const output = `${result.stdout}${result.stderr}`;
  if (result.status === 0 || !output.includes(expectedText)) {
    failures += 1;
    process.stderr.write(`Expected invalid with ${JSON.stringify(expectedText)}: ${file}\n${output}\n`);
  }
}

if (failures) {
  process.stderr.write(`${failures} validator contract test(s) failed.\n`);
  process.exit(1);
}

process.stdout.write(`Validator contract tests passed: ${validFiles.length} valid examples, ${invalidCases.length} invalid fixtures.\n`);
