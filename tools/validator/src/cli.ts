#!/usr/bin/env node
import { Ajv2020 } from "ajv/dist/2020.js";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml, YAMLParseError } from "yaml";
import { fieldName, formatProblems, patterns, plainErrors, type Problem } from "./messages.js";

interface Link {
  url: string;
}

interface Criterion {
  task: string;
  controller: string;
  lineage?: Record<string, string[]>;
  rules: Array<{
    signal: string;
    sources: string[];
    from_ms: number;
    through_ms: number;
  }>;
}

interface RobotSkillManifest {
  schema_version: string;
  success_criterion?: Criterion;
  source?: Link;
  what_it_does?: string;
  package?: {
    type?: string;
  };
  task?: {
    categories?: string[];
  };
  compatibility?: {
    robots?: Array<{
      vendor?: string;
      models?: string[];
    }>;
    sensors?: Array<{
      type?: string;
      models?: string[];
    }>;
    runtimes?: string[];
  };
  required_hardware?: string[];
  simulation_support?: {
    supported?: boolean;
    status?: string;
    notes?: string;
    evidence?: Link[];
  };
  hardware_tested?: {
    status?: string;
    notes?: string;
    evidence?: Link[];
  };
  ros_interfaces?: {
    topics?: unknown[];
    services?: unknown[];
    actions?: unknown[];
  };
  safety?: {
    risk_grade?: string;
    assumptions?: string[];
  };
  metadata_review?: {
    level?: string;
    evidence?: Link[];
  };
  known_limitations?: string[];
  out_of_scope_use?: string[];
  quickstart?: {
    mode?: string;
    path?: string;
  };
}

function usage(exitCode = 1): never {
  const stream = exitCode === 0 ? process.stdout : process.stderr;
  stream.write(`Usage:
  robot-skill validate path/to/robot_skill.yaml
  robot-skill criterion path/to/robot_skill.yaml

Commands:
  validate    Validate a manifest and its declared evidence sources offline
  criterion   Emit a validated success criterion as JSON, without evaluating a trial
`);
  process.exit(exitCode);
}

function schemaPath(): string {
  const currentDir = dirname(fileURLToPath(import.meta.url));
  return resolve(currentDir, "../schemas/robot_skill.schema.json");
}

function reject(problems: Problem[]): number {
  process.stderr.write(`Invalid robot_skill.yaml\n${formatProblems(problems)}`);
  return 1;
}

// Name the line, not its content. The content can be private and end up in CI logs.
function yamlProblem(error: unknown, text: string): Problem {
  if (!(error instanceof YAMLParseError)) return { text: "the YAML cannot be read", path: "/" };
  const problem =
    error.code === "DUPLICATE_KEY" ? "the same key appears twice"
    : error.code === "TAB_AS_INDENT" ? "a tab is used for indentation, YAML needs spaces"
    : "the YAML cannot be read, check indentation, quotes and brackets";
  return { text: problem, path: `line ${text.slice(0, error.pos[0]).split("\n").length}` };
}

function robotModels(manifest: RobotSkillManifest): string {
  const robots = manifest.compatibility?.robots ?? [];
  if (!robots.length) return "none declared";
  return robots
    .map((robot) => {
      const vendor = robot.vendor ?? "unknown";
      const models = robot.models?.length ? robot.models.join(", ") : "unknown";
      return `${vendor} / ${models}`;
    })
    .join("; ");
}

function requiredHardware(manifest: RobotSkillManifest): string {
  return manifest.required_hardware?.length ? manifest.required_hardware.join(", ") : "none declared";
}

function rosInterfaceCount(manifest: RobotSkillManifest): number {
  return (
    (manifest.ros_interfaces?.topics?.length ?? 0) +
    (manifest.ros_interfaces?.services?.length ?? 0) +
    (manifest.ros_interfaces?.actions?.length ?? 0)
  );
}

function hasText(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

function hasItems(value: unknown[] | undefined): boolean {
  return Array.isArray(value) && value.length > 0;
}

function skillCardCompleteness(manifest: RobotSkillManifest): { percent: number; missing: string[] } {
  const simulationStatus = manifest.simulation_support?.status;
  const hardwareStatus = manifest.hardware_tested?.status;
  const checks: Array<[string, boolean]> = [
    ["what_it_does", hasText(manifest.what_it_does)],
    ["required_hardware", hasItems(manifest.required_hardware)],
    ["simulation_support", typeof manifest.simulation_support?.supported === "boolean" && hasText(simulationStatus) && hasText(manifest.simulation_support?.notes)],
    ["simulation evidence", simulationStatus === "not_tested" || hasItems(manifest.simulation_support?.evidence)],
    ["hardware_tested", hasText(hardwareStatus) && hasText(manifest.hardware_tested?.notes)],
    ["hardware evidence", hardwareStatus === "not_tested" || hasItems(manifest.hardware_tested?.evidence)],
    ["safety.assumptions", hasItems(manifest.safety?.assumptions)],
    ["known_limitations", hasItems(manifest.known_limitations)],
    ["out_of_scope_use", hasItems(manifest.out_of_scope_use)],
    ["quickstart.mode", hasText(manifest.quickstart?.mode)],
    ["quickstart.path", hasText(manifest.quickstart?.path)],
    ["metadata_review", hasText(manifest.metadata_review?.level)],
    ["metadata review evidence", manifest.metadata_review?.level !== "owner_confirmed" || hasItems(manifest.metadata_review?.evidence)],
  ];
  if (manifest.ros_interfaces || manifest.compatibility?.runtimes?.some(
    (runtime) => ["ros2", "isaac_ros", "moveit"].includes(runtime),
  )) {
    checks.push(["ros_interfaces", rosInterfaceCount(manifest) > 0]);
  }
  const passed = checks.filter(([, ok]) => ok).length;
  return {
    percent: Math.round((passed / checks.length) * 100),
    missing: checks.filter(([, ok]) => !ok).map(([label]) => label),
  };
}

// Parse the full authority as well as checking the portable schema pattern.
// Validation is offline. A parsable URL says nothing about the linked claim.
function invalidLinks(manifest: RobotSkillManifest): Problem[] {
  const invalid: Problem[] = [];
  function inspect(link: Link, path: string): void {
    try {
      const url = new URL(link.url);
      if (url.protocol === "https:" && url.hostname && !url.username && !url.password) return;
    } catch {
      // Report paths only. Avoid echoing private link contents in CI logs.
    }
    invalid.push({ text: `${fieldName(path)} ${patterns["#/$defs/https_url/pattern"]}`, path });
  }
  if (manifest.source) inspect(manifest.source, "/source/url");
  for (const axis of ["metadata_review", "simulation_support", "hardware_tested"] as const) {
    manifest[axis]?.evidence?.forEach((link, index) => inspect(link, `/${axis}/evidence/${index}/url`));
  }
  return invalid;
}

// Channel independence depends on the whole graph, not just distinct strings.
// The schema limits depth and fan-out. Memoize the raw origins of each channel.
function criterionError(plan: Criterion): Problem | undefined {
  const parents = new Map(Object.entries(plan.lineage ?? {}));
  const memo = new Map<string, Set<string>>();
  const active = new Set<string>();
  function origins(name: string): Set<string> | undefined {
    if (active.has(name)) return undefined;
    if (memo.has(name)) return memo.get(name);
    const direct = parents.get(name);
    if (!direct) return new Set([name]);
    active.add(name);
    const roots = new Set<string>();
    for (const parent of direct) {
      const ancestors = origins(parent);
      if (!ancestors) return undefined;
      for (const ancestor of ancestors) roots.add(ancestor);
    }
    active.delete(name);
    memo.set(name, roots);
    return roots;
  }
  for (const name of parents.keys()) {
    if (!origins(name)) return { text: "a source in success_criterion.lineage depends on itself", path: "/success_criterion/lineage" };
  }
  const controller = origins(plan.controller);
  const signals = new Set<string>();
  for (const [i, rule] of plan.rules.entries()) {
    const path = `/success_criterion/rules/${i}`;
    const name = `success_criterion rule ${i + 1}`;
    if (rule.from_ms > rule.through_ms) return { text: `${name} ends before it starts`, path };
    if (signals.has(rule.signal)) return { text: `${name} measures the same signal as an earlier rule`, path: `${path}/signal` };
    signals.add(rule.signal);
    const used = new Set(controller);
    for (const source of rule.sources) {
      for (const origin of origins(source) ?? []) {
        if (used.has(origin)) {
          return { text: `${name} uses a source that shares its origin with the controller or another source`, path: `${path}/sources` };
        }
        used.add(origin);
      }
    }
  }
}

function printSummary(manifest: RobotSkillManifest): void {
  const plan = manifest.success_criterion;
  const summary = plan
    ? plan.task + " (" + plan.rules.length + (plan.rules.length === 1 ? " rule)" : " rules)")
    : "not declared";
  const simulation = manifest.simulation_support?.supported;
  const completeness = skillCardCompleteness(manifest);
  process.stdout.write(`Schema version: ${manifest.schema_version}
Success criterion: ${summary}
Package type: ${manifest.package?.type ?? "unknown"}
Task categories: ${manifest.task?.categories?.join(", ") || "none declared"}
Robot models: ${robotModels(manifest)}
Required hardware: ${requiredHardware(manifest)}
Simulation support: ${simulation === undefined ? "unknown" : simulation ? "yes" : "no"}
Simulation evidence: ${manifest.simulation_support?.status ?? "unknown"}
Hardware evidence: ${manifest.hardware_tested?.status ?? "unknown"}
ROS interfaces: ${rosInterfaceCount(manifest)}
Risk: ${manifest.safety?.risk_grade ?? "unknown"}
Metadata review: ${manifest.metadata_review?.level ?? "unknown"}
Review-field coverage: ${completeness.percent}%
Missing review fields: ${completeness.missing.length ? completeness.missing.join(", ") : "none"}
Scope: metadata and URL syntax only. Review the linked evidence separately.
`);
}

function validate(filePath: string, criterionOnly: boolean): number {
  const schema = JSON.parse(readFileSync(schemaPath(), "utf8")) as object;
  const ajv = new Ajv2020({ allErrors: true, strict: true, verbose: true });
  const validateManifest = ajv.compile(schema);

  let text: string;
  try {
    text = readFileSync(filePath, "utf8");
  } catch {
    process.stderr.write("Could not open the file. Check the path.\n");
    return 1;
  }

  let manifest: unknown;
  try {
    manifest = parseYaml(text, { maxAliasCount: 100, prettyErrors: false });
  } catch (error) {
    return reject([yamlProblem(error, text)]);
  }

  if (!validateManifest(manifest)) return reject(plainErrors(validateManifest.errors ?? [], manifest));

  const links = invalidLinks(manifest as RobotSkillManifest);
  if (links.length) return reject(links);

  const plan = (manifest as RobotSkillManifest).success_criterion;
  const problem = plan && criterionError(plan);
  if (problem) return reject([problem]);
  if (criterionOnly) {
    if (!plan) {
      process.stderr.write("No success_criterion declared.\n");
      return 1;
    }
    process.stdout.write(JSON.stringify(plan, null, 2) + "\n");
    return 0;
  }
  process.stdout.write("Valid robot_skill.yaml\n");
  printSummary(manifest as RobotSkillManifest);
  return 0;
}

function main(): never {
  const [, , command, target] = process.argv;
  if (!command || command === "--help" || command === "-h") usage(command ? 0 : 1);
  if (command !== "validate" && command !== "criterion") usage(1);
  if (!target) usage(1);
  process.exit(validate(resolve(process.cwd(), target), command === "criterion"));
}

main();
